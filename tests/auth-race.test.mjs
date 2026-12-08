import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import axios from 'axios';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

function createHarness() {
  const values = new Map();
  const tabs = [];
  const lockQueues = new Map();
  const browser = { access: 'access-0', refresh: 'refresh-0', csrf: 'csrf-0' };
  const server = {
    user: 'original', access: 'access-0', refresh: 'refresh-0', active: true,
    consumed: new Set(), refreshCalls: 0, refreshSuccesses: 0,
    refreshReuse: 0, csrfCalls: 0, writes: 0, logins: 0
  };
  let onLogin = async () => {};
  let onLogout = async () => {};
  let onCsrf = async () => {};
  let onRefreshFailure = async () => {};

  function lock(name, callback) {
    const previous = lockQueues.get(name) ?? Promise.resolve();
    const gate = deferred();
    lockQueues.set(name, previous.then(() => gate.promise));
    return previous.then(async () => {
      try { return await callback(); }
      finally { gate.resolve(); }
    });
  }

  function response(config, status, data = {}) {
    return { config, status, statusText: String(status), data, headers: {}, request: {} };
  }

  function unauthorized(config) {
    const result = response(config, 401);
    throw new axios.AxiosError('Unauthorized', 'ERR_BAD_RESPONSE', config, {}, result);
  }

  async function transport(config) {
    const method = config.method?.toLowerCase();
    const url = config.url;

    if (method === 'get' && url === '/auth/csrf') {
      const csrfCall = ++server.csrfCalls;
      await onCsrf();
      browser.csrf = `csrf-${csrfCall}`;
      return response(config, 200);
    }
    if (method === 'get' && url === '/auth/me') {
      if (!server.active || browser.access !== server.access) unauthorized(config);
      return response(config, 200, { username: server.user, roles: ['ROLE_CATECHIST'] });
    }
    if (method === 'post' && url === '/auth/refresh') {
      server.refreshCalls++;
      if (!server.active || !browser.refresh || browser.refresh !== server.refresh) {
        if (server.consumed.has(browser.refresh)) {
          server.refreshReuse++;
          server.active = false;
        }
        await onRefreshFailure();
        unauthorized(config);
      }
      server.consumed.add(server.refresh);
      server.refreshSuccesses++;
      server.access = browser.access = `access-${server.refreshSuccesses}`;
      server.refresh = browser.refresh = `refresh-${server.refreshSuccesses}`;
      browser.csrf = `csrf-refresh-${server.refreshSuccesses}`;
      return response(config, 200);
    }
    if (method === 'post' && url === '/auth/sign') {
      server.logins++;
      await onLogin();
      server.user = config.data ? JSON.parse(config.data).username : 'new';
      server.active = true;
      server.access = browser.access = `login-access-${server.logins}`;
      server.refresh = browser.refresh = `login-refresh-${server.logins}`;
      browser.csrf = `csrf-login-${server.logins}`;
      return response(config, 200);
    }
    if (method === 'post' && url === '/auth/logout') {
      await onLogout();
      server.active = false;
      browser.access = null;
      browser.refresh = null;
      browser.csrf = null;
      return response(config, 204);
    }
    if (method === 'post' && url === '/api/write') {
      if (!server.active || browser.access !== server.access) unauthorized(config);
      assert.ok(browser.csrf, 'CSRF cookie must be prepared before a write');
      server.writes++;
      return response(config, 200);
    }
    throw new Error(`Unexpected transport call: ${method} ${url}`);
  }

  function createTab({ initialAuth = null } = {}) {
    const moduleCache = new Map();
    const listeners = new Map();
    const effects = [];
    const slots = [];
    const state = { cacheClears: 0, navigations: [] };
    let hookIndex = 0;
    const tab = { state };

    tab.window = {
      addEventListener(type, listener) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(listener);
      },
      removeEventListener(type, listener) { listeners.get(type)?.delete(listener); },
      dispatchEvent(event) {
        for (const listener of listeners.get(event.type) ?? []) listener(event);
        return true;
      },
      setTimeout() { return 1; },
      clearTimeout() {},
      location: { replace() {} }
    };
    tab.localStorage = {
      getItem(key) { return values.get(key) ?? null; },
      setItem(key, value) {
        const oldValue = values.get(key) ?? null;
        values.set(key, String(value));
        for (const other of tabs) {
          if (other !== tab) {
            queueMicrotask(() => other.window.dispatchEvent({
              type: 'storage', key, oldValue, newValue: String(value)
            }));
          }
        }
      }
    };
    tab.sessionStorage = { removeItem() {} };
    tab.document = { get cookie() {
      return browser.csrf ? `XSRF-TOKEN=${browser.csrf}` : '';
    } };
    tab.navigator = { locks: { request(name, _options, callback) {
      return lock(name, callback);
    } } };

    const testAxios = Object.assign(function (config) { return axios(config); }, axios);
    testAxios.create = config => axios.create({ ...config, adapter: transport });

    const react = {
      createContext: () => ({}),
      useContext: () => null,
      useMemo: factory => factory(),
      useState(initial) {
        const index = hookIndex++;
        if (!(index in slots)) slots[index] = index === 0 ? initialAuth : initial;
        return [slots[index], value => {
          slots[index] = typeof value === 'function' ? value(slots[index]) : value;
        }];
      },
      useEffect: effect => { effects.push(effect); }
    };

    function load(modulePath) {
      if (moduleCache.has(modulePath)) return moduleCache.get(modulePath);
      const exports = {};
      moduleCache.set(modulePath, exports);
      const source = readFileSync(path.join(root, modulePath), 'utf8')
        .replaceAll('import.meta.env.DEV', 'true')
        .replaceAll('import.meta.env.VITE_API_URL_DEV', '"http://api.test"')
        .replaceAll('import.meta.env.VITE_API_URL_PROD', '"http://api.test"');
      const code = ts.transpileModule(source, {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true
        }
      }).outputText;
      vm.runInNewContext(code, {
        exports,
        require(name) {
          if (name === 'axios') return testAxios;
          if (name === 'react') return react;
          if (name === 'react/jsx-runtime') {
            return { jsx: (type, props) => ({ type, props }) };
          }
          if (name === 'react-router-dom') {
            return { useNavigate: () => (...args) => state.navigations.push(args) };
          }
          if (name === '@tanstack/react-query') {
            return { useQueryClient: () => ({ clear: () => state.cacheClears++ }) };
          }
          if (name === '../services/AuthService') {
            return { __esModule: true, default: class {
              me() { return tab.api.get('/auth/me').then(result => result.data); }
              signIn(credentials) {
                return tab.api.post('/auth/sign', credentials, { _authCookiesLockHeld: true });
              }
              logout() {
                return tab.api.post('/auth/logout', undefined, { _authCookiesLockHeld: true });
              }
            } };
          }
          if (name.startsWith('.')) {
            const resolved = path.posix.normalize(path.posix.join(
              path.posix.dirname(modulePath), `${name}.ts`
            ));
            return load(resolved);
          }
          throw new Error(`Unexpected import: ${name}`);
        },
        localStorage: tab.localStorage,
        sessionStorage: tab.sessionStorage,
        navigator: tab.navigator,
        document: tab.document,
        window: tab.window,
        crypto: { randomUUID },
        Event: class { constructor(type) { this.type = type; } },
        console
      }, { filename: modulePath });
      return exports;
    }

    tabs.push(tab);
    tab.api = load('src/services/api.ts').default;
    tab.cookies = load('src/services/authCookieLock.ts');
    tab.version = load('src/services/authVersion.ts');
    tab.mountProvider = () => {
      const { AuthProvider } = load('src/context/AuthContext.tsx');
      hookIndex = 0;
      const element = AuthProvider({ children: null });
      const cleanups = effects.map(effect => effect());
      tab.provider = {
        value: element.props.value,
        get auth() { return slots[0]; },
        dispose() { for (const cleanup of cleanups) cleanup?.(); }
      };
      return tab.provider;
    };
    return tab;
  }

  return {
    server, browser, values, createTab,
    expireAccess() { browser.access = null; },
    invalidateRefresh() { browser.refresh = null; },
    set onLogin(callback) { onLogin = callback; },
    set onLogout(callback) { onLogout = callback; },
    set onCsrf(callback) { onCsrf = callback; },
    set onRefreshFailure(callback) { onRefreshFailure = callback; }
  };
}

test('concurrent 401s in two tabs rotate one refresh token without reuse', async () => {
  const harness = createHarness();
  const first = harness.createTab();
  const second = harness.createTab();
  harness.expireAccess();

  const responses = await Promise.all([
    ...Array.from({ length: 3 }, () => first.api.get('/auth/me')),
    ...Array.from({ length: 3 }, () => second.api.get('/auth/me'))
  ]);

  assert.ok(responses.every(result => result.status === 200));
  assert.equal(harness.server.refreshSuccesses, 1);
  assert.equal(harness.server.refreshReuse, 0);
  assert.equal(harness.server.active, true);
});

test('terminal refresh failure clears both tabs once, without an /auth/me loop', async () => {
  const harness = createHarness();
  const user = { username: 'original', roles: ['ROLE_CATECHIST'] };
  const first = harness.createTab({ initialAuth: user });
  const second = harness.createTab({ initialAuth: user });
  first.mountProvider();
  second.mountProvider();
  harness.expireAccess();
  harness.invalidateRefresh();

  await assert.rejects(first.api.get('/auth/me'), error => error.response?.status === 401);
  await setImmediate();

  assert.equal(first.provider.auth, null);
  assert.equal(second.provider.auth, null);
  assert.equal(first.state.cacheClears, 1);
  assert.equal(second.state.cacheClears, 1);
  assert.equal(harness.server.refreshCalls, 1);
  assert.ok(harness.values.has('spc-auth-session-expired'));
  first.provider.dispose();
  second.provider.dispose();
});

test('an expiration notice for old cookies cannot clear a newer session', async () => {
  const harness = createHarness();
  const user = { username: 'original', roles: ['ROLE_CATECHIST'] };
  const first = harness.createTab();
  const second = harness.createTab({ initialAuth: user });
  second.mountProvider();
  harness.values.set('spc-auth-cookie-revision', 'new-cookie-revision');
  first.cookies.publishSessionExpired('initial', 'initial');
  await setImmediate();

  assert.equal(second.provider.auth, user);
  assert.equal(second.state.cacheClears, 0);
  second.provider.dispose();
});

test('a write queued behind another tabs login cannot run under the new identity', async () => {
  const harness = createHarness();
  const first = harness.createTab({ initialAuth: {
    username: 'original', roles: ['ROLE_CATECHIST']
  } });
  const second = harness.createTab();
  const provider = first.mountProvider();
  const loginStarted = deferred();
  const releaseLogin = deferred();
  harness.onLogin = async () => {
    loginStarted.resolve();
    await releaseLogin.promise;
  };

  const login = provider.value.signIn({ username: 'new', password: 'unused' });
  await loginStarted.promise;
  const oldWrite = second.api.post('/api/write');
  releaseLogin.resolve();
  await login;
  await assert.rejects(oldWrite, error => axios.isCancel(error));

  assert.equal(harness.server.writes, 0);
  assert.equal(harness.server.user, 'new');
  provider.dispose();
});

test('a delayed CSRF response cannot replace the cookie set by a later login', async () => {
  const harness = createHarness();
  const first = harness.createTab({ initialAuth: {
    username: 'original', roles: ['ROLE_CATECHIST']
  } });
  const second = harness.createTab();
  const provider = first.mountProvider();
  harness.browser.csrf = null;
  const csrfStarted = deferred();
  const releaseCsrf = deferred();
  harness.onCsrf = async () => {
    csrfStarted.resolve();
    await releaseCsrf.promise;
  };

  const write = second.api.post('/api/write');
  await csrfStarted.promise;
  const login = provider.value.signIn({ username: 'new', password: 'unused' });
  releaseCsrf.resolve();
  await write;
  await login;

  assert.equal(harness.server.writes, 1);
  assert.equal(harness.browser.csrf, 'csrf-login-1');
  provider.dispose();
});

test('a write queued behind logout is canceled before it reaches the server', async () => {
  const harness = createHarness();
  const first = harness.createTab({ initialAuth: {
    username: 'original', roles: ['ROLE_CATECHIST']
  } });
  const second = harness.createTab();
  const provider = first.mountProvider();
  const logoutStarted = deferred();
  const releaseLogout = deferred();
  harness.onLogout = async () => {
    logoutStarted.resolve();
    await releaseLogout.promise;
  };

  const logout = provider.value.logout();
  await logoutStarted.promise;
  const staleWrite = second.api.post('/api/write');
  releaseLogout.resolve();
  await logout;
  await assert.rejects(staleWrite, error => axios.isCancel(error));

  assert.equal(harness.server.writes, 0);
  assert.equal(harness.server.active, false);
  provider.dispose();
});

test('an old refresh failure cannot expire a session created by another tab', async () => {
  const harness = createHarness();
  const first = harness.createTab();
  const second = harness.createTab({ initialAuth: {
    username: 'original', roles: ['ROLE_CATECHIST']
  } });
  const provider = second.mountProvider();
  const refreshStarted = deferred();
  const releaseFailure = deferred();
  harness.onRefreshFailure = async () => {
    refreshStarted.resolve();
    await releaseFailure.promise;
  };
  harness.expireAccess();
  harness.invalidateRefresh();

  const oldRequest = assert.rejects(first.api.get('/auth/me'), error => axios.isCancel(error));
  await refreshStarted.promise;
  const newLogin = provider.value.signIn({ username: 'new', password: 'unused' });
  releaseFailure.resolve();
  await Promise.all([oldRequest, newLogin]);
  await setImmediate();

  assert.equal(harness.server.user, 'new');
  assert.equal(harness.server.active, true);
  assert.equal(harness.values.has('spc-auth-session-expired'), false);
  provider.dispose();
});

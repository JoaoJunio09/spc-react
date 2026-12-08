import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

function loadHook(path, mocks) {
  const source = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require(name) {
      assert.ok(name in mocks, `Unexpected dependency: ${name}`);
      return mocks[name];
    },
    // Identity must never be restored from browser storage in these hooks.
    get sessionStorage() { throw new Error('Unexpected sessionStorage access'); }
  });
  return exports.default;
}

function profileHook(auth, queryResult = {}, profiles = []) {
  let options;
  let requestedUsername;
  const hook = loadHook('src/hooks/useAuthenticatedCatechist.ts', {
    '@tanstack/react-query': { useQuery(config) { options = config; return queryResult; } },
    '../context/authContextValue': { useAuthContext: () => auth },
    './useCatechistService': () => ({ getAll: async ({ username }) => {
      requestedUsername = username;
      return profiles;
    } })
  });
  return {
    result: hook(),
    get options() { return options; },
    get requestedUsername() { return requestedUsername; }
  };
}

test('profile remains unavailable before /auth/me confirms a catechist', () => {
  const before = profileHook({ auth: null, loadingAuth: true }, { data: { id: 99 } });
  assert.equal(before.options.enabled, false);
  assert.equal(before.result.catechist, null);
  assert.equal(before.result.loading, true);

  const administrator = profileHook({
    auth: { username: 'admin', roles: ['ROLE_ADMIN'] }, loadingAuth: false
  }, { data: { id: 99 } });
  assert.equal(administrator.options.enabled, false);
  assert.equal(administrator.result.catechist, null);
  assert.equal(administrator.result.loading, false);
});

test('profile lookup uses confirmed username and rejects another users profile', async () => {
  const current = { id: 7, userName: 'current' };
  const fixture = profileHook({
    auth: { username: 'current', roles: ['ROLE_CATECHIST'] }, loadingAuth: false
  }, {}, [{ id: 8, userName: 'other' }, current]);
  assert.equal(await fixture.options.queryFn(), current);
  assert.equal(fixture.requestedUsername, 'current');
  assert.deepEqual(Array.from(fixture.options.queryKey), ['authenticatedCatechist', 'current']);

  const missing = profileHook({
    auth: { username: 'missing', roles: ['ROLE_CATECHIST'] }, loadingAuth: false
  }, {}, [current]);
  await assert.rejects(missing.options.queryFn(), /vinculado ao usuário/);
});

test('failed profile lookup does not expose a stale cached profile', () => {
  const fixture = profileHook({
    auth: { username: 'current', roles: ['ROLE_CATECHIST'] }, loadingAuth: false
  }, { data: { id: 7 }, isError: true, isPending: false });
  assert.equal(fixture.result.catechist, null);
  assert.match(fixture.result.error, /Não foi possível/);
});

test('my catechumens wait for the confirmed profile and do not request the unfiltered list', async () => {
  const queries = [];
  const profile = { catechist: null, loading: true, error: null };
  let filter;
  const hook = loadHook('src/features/catechumens/hooks/useCatechumens.ts', {
    '@tanstack/react-query': { useQuery(config) {
      queries.push(config);
      return { data: undefined, isLoading: false };
    } },
    react: { useState: value => [value, () => {}], useMemo: callback => callback() },
    '../../../data/pageable/Pageable': { emptyPageable: () => ({}) },
    '../../../hooks/useCatechumenService': () => ({ filter: async params => { filter = params; } }),
    '../../../hooks/useDebounce': value => value,
    '../../../hooks/useMassService': () => ({}),
    '../../../hooks/useStepService': () => ({}),
    '../../../hooks/useCatechistService': () => ({}),
    '../../../hooks/useAuthenticatedCatechist': () => profile
  });
  assert.equal(hook('mine').isLoadingMineCatechumens, true);
  assert.equal(queries.find(query => query.queryKey[0] === 'mineCatechumens').enabled, false);
  assert.equal(queries.find(query => query.queryKey[0] === 'allCatechumens').enabled, false);
  profile.catechist = { id: 7 };
  profile.loading = false;
  queries.length = 0;
  assert.equal(hook('mine').catechistId, 7);
  const mine = queries.find(query => query.queryKey[0] === 'mineCatechumens');
  assert.equal(mine.enabled, true);
  await mine.queryFn({ signal: undefined });
  assert.equal(filter.catechistId, 7);
});

function pendingHarness() {
  const profile = { catechist: null, loading: true, error: null };
  const slots = [];
  const vaultReads = [];
  let cursor = 0;
  let deps;
  let effect;
  let cleanup;
  let presences = [];
  let readPending = async () => [{ id: 123 }];
  const setPendingPresences = value => { presences = value; };
  const hook = loadHook('src/features/offline/hooks/usePendingPresences.ts', {
    react: {
      useState(initial) {
        const slot = cursor++;
        if (!(slot in slots)) slots[slot] = initial;
        return [slots[slot], value => {
          slots[slot] = typeof value === 'function' ? value(slots[slot]) : value;
        }];
      },
      useRef(initial) {
        const slot = cursor++;
        if (!(slot in slots)) slots[slot] = { current: initial };
        return slots[slot];
      },
      useEffect(callback, nextDeps) {
        if (!deps || nextDeps.some((value, index) => !Object.is(value, deps[index]))) {
          deps = nextDeps;
          effect = callback;
        }
      }
    },
    '../../../context/PresenceContext': {
      usePresenceContext: () => ({ pendingPresences: presences, setPendingPresences })
    },
    '../../../hooks/useAuthenticatedCatechist': () => profile,
    '../../../services/CatechistService': class { async getAll() { return []; } },
    '../../../services/IndexedDb': {
      removeOtherVaultsWithoutPendingAttendances: async () => [],
      findVaultByCatechistId: async id => {
        vaultReads.push(id);
        return { ownerUserId: id, vaultId: `vault-${id}` };
      },
      hasPendingAttendances: async () => true,
      findAllPendingAttendances: (...args) => readPending(...args)
    }
  });
  return {
    profile,
    vaultReads,
    set readPending(callback) { readPending = callback; },
    get presences() { return presences; },
    render() {
      cursor = 0;
      const result = hook();
      if (effect) {
        const callback = effect;
        effect = undefined;
        cleanup?.();
        cleanup = callback();
      }
      return result;
    },
    dispose() { cleanup?.(); }
  };
}

test('offline synchronization waits for the profile and reads its vault without storage', async () => {
  const harness = pendingHarness();
  assert.equal(harness.render().loading, true);
  assert.equal(harness.vaultReads.length, 0);
  harness.profile.loading = false;
  harness.profile.catechist = { id: 7 };
  assert.equal(harness.render().loading, true);
  await setImmediate();
  const ready = harness.render();
  assert.equal(ready.loading, false);
  assert.equal(ready.contains, true);
  assert.deepEqual(harness.vaultReads, [7]);
  assert.equal(await ready.unlock('123456'), true);
  assert.equal(harness.render().unlocked, true);
  harness.dispose();
});

test('switching accounts hides old pending data and ignores an old PIN response', async () => {
  const harness = pendingHarness();
  harness.profile.loading = false;
  harness.profile.catechist = { id: 7 };
  harness.render();
  await setImmediate();
  let resolvePending;
  harness.readPending = () => new Promise(resolve => { resolvePending = resolve; });
  const unlock = harness.render().unlock('123456');
  await setImmediate();
  harness.profile.catechist = { id: 8 };
  const switched = harness.render();
  assert.equal(switched.contains, false);
  assert.equal(switched.unlocked, false);
  assert.equal(switched.loading, true);
  resolvePending([{ id: 123 }]);
  assert.equal(await unlock, false);
  await setImmediate();
  assert.equal(harness.presences.length, 0);
  assert.equal(harness.render().unlocked, false);
  harness.dispose();
});

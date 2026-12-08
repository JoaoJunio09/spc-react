import { Client } from '@stomp/stompjs';
import SockJs from 'sockjs-client';
import { useEffect } from 'react';
import { useAuthContext } from '../context/authContextValue';
import { apiBaseUrl } from '../services/apiBaseUrl';
import api from '../services/api';
import { ensureCsrfCookie, readCsrfCookie } from '../services/auth/authCsrf';
import { getIdentifyRevision, withAuthCookiesLock } from '../services/auth/authCookieLock';
import { getAuthVersion } from '../services/auth/authVersion';

type MessageHandler = (body: string) => void;

export default function useWebSocket(onMessage: MessageHandler): void {
  const { auth } = useAuthContext();

  useEffect(() => {
    if (!auth) return;

    const client = new Client({
      webSocketFactory: () => new SockJs(`${apiBaseUrl}/ws`),

      beforeConnect: async () => {
        const version = getAuthVersion();
        const identity = getIdentifyRevision();
        // Um reconnect pode ocorrer depois da expiração do access cookie.
        // O interceptor HTTP renova a sessão antes do handshake, se necessário.
        await api.get('/auth/me');
        if (version !== getAuthVersion() || identity !== getIdentifyRevision()) {
          throw new Error('A autenticação mudou durante a conexão do WebSocket.');
        }
        const csrfToken = await withAuthCookiesLock(version, async () => {
          await ensureCsrfCookie(version, api);

          if (identity !== getIdentifyRevision()) {
            throw new Error('A autenticação mudou durante a conexão do WebSocket.');
          }

          const token = readCsrfCookie();

          if (!token) throw new Error('Não foi possível preparar a proteção CSRF do WebSocket.');

          return token;
        });

        if (version !== getAuthVersion() || identity !== getIdentifyRevision()) {
          throw new Error('A autenticação mudou durante a conexão do WebSocket.');
        }
        // O JWT continua apenas no cookie HttpOnly enviado pelo navegador.
        client.connectHeaders = { 'X-XSRF-TOKEN': csrfToken };
      },

      reconnectDelay: 5000,

      onConnect: () => {
        client.subscribe('/user/queue/notifications', message => onMessage(message.body));

        if (auth.roles.includes('ROLE_COORDINATOR')) {
          client.subscribe('/topic/coordinator', message => onMessage(message.body));
        }

        if (auth.roles.includes('ROLE_ADMIN')) {
          client.subscribe('/topic/admin', message => onMessage(message.body));
        }
      },
      onStompError: frame => {
        console.error('Erro STOMP:', frame.headers.message);
      }
    });

    client.activate();

    return () => { void client.deactivate(); };
  }, [auth, onMessage]);
}

import { Client } from '@stomp/stompjs';
import SockJs from 'sockjs-client';
import { useEffect } from 'react';
import { useAuthContext } from '../context/authContextValue';
import { apiBaseUrl } from '../services/apiBaseUrl';

type MessageHandler = (body: string) => void;

export default function useWebSocket(onMessage: MessageHandler): void {
  const { auth } = useAuthContext();

  useEffect(() => {
    if (!auth) return;

    const client = new Client({
      webSocketFactory: () => new SockJs(`${apiBaseUrl}/ws`),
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

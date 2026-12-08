import { useCallback, useEffect, useState } from 'react';
import { useAuthContext } from '../../../context/authContextValue';
import type { NotificationDTO } from '../../../data/notification/NotificationDTO';
import useNotificationService from '../../../hooks/useNotificationService';
import useWebSocket from '../../../hooks/useWebSocket';

type NotificationState = { username: string; items: NotificationDTO[] };

export default function useNotifications() {
  const { auth } = useAuthContext();
  const notificationService = useNotificationService();
  const [history, setHistory] = useState<NotificationState | null>(null);
  const username = auth?.username;

  // A lista de uma conta anterior nunca aparece durante a troca de usuário.
  const notifications = username && history?.username === username ? history.items : [];
  const unreadCount = notifications.filter(item => !item.isRead).length;

  useEffect(() => {
    if (!username) return;
    let active = true;

    void notificationService.getHistory()
      .then(items => {
        if (active) setHistory({ username, items });
      })
      .catch(error => {
        if (active) console.error('Erro ao buscar notificações:', error);
      });

    return () => { active = false; };
  }, [username, notificationService]);

  const handleNewMessage = useCallback((body: string) => {
    if (!username) return;
    try {
      const notification: NotificationDTO = JSON.parse(body);
      setHistory(previous => {
        const items = previous?.username === username ? previous.items : [];
        if (items.some(item => item.id === notification.id)) return previous;
        return { username, items: [notification, ...items] };
      });
    } catch {
      console.error('Erro ao interpretar notificação');
    }
  }, [username]);

  useWebSocket(handleNewMessage);

  const markAsRead = useCallback(async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      setHistory(previous => previous && previous.username === username
        ? { username, items: previous.items.map(item => item.id === id ? { ...item, isRead: true } : item) }
        : previous);
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  }, [notificationService, username]);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setHistory(previous => previous && previous.username === username
        ? { username, items: previous.items.map(item => ({ ...item, isRead: true })) }
        : previous);
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
    }
  }, [notificationService, username]);

  return { notifications, unreadCount, markAsRead, markAllAsRead };
}

import { useEffect, useState } from 'react';
import { getNotificationCounters, listNotifications, markAllNotificationsRead, markNotificationRead } from '../api/content';
import { ApiError } from '../api/http';
import { formatDateTime } from '../lib/format';
import type { NotificationCounters, NotificationRead } from '../types/api';

export function NotificationBell({ authenticated }: { authenticated: boolean }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationRead[]>([]);
  const [counters, setCounters] = useState<NotificationCounters>({ total: 0, unread: 0 });
  const [error, setError] = useState<string | null>(null);

  async function loadPanel() {
    if (!authenticated) return;
    try {
      const [notifications, countData] = await Promise.all([listNotifications(), getNotificationCounters()]);
      setItems(notifications);
      setCounters(countData);
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить уведомления');
    }
  }

  useEffect(() => {
    if (!authenticated) return;
    void loadPanel();
  }, [authenticated]);

  async function handleMarkRead(id: number) {
    await markNotificationRead(id);
    await loadPanel();
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    await loadPanel();
  }

  if (!authenticated) return null;

  return (
    <div className="notification-bell">
      <button className="notification-bell__button" type="button" onClick={() => { setOpen((prev) => !prev); if (!open) void loadPanel(); }}>
        <span>Уведомления</span>
        {counters.unread > 0 ? <span className="notification-bell__counter">{counters.unread}</span> : null}
      </button>
      {open ? (
        <div className="notification-panel">
          <div className="notification-panel__header">
            <div>
              <strong>Уведомления</strong>
              <div className="muted">Непрочитанные: {counters.unread}</div>
            </div>
            <button className="button button--ghost button--small" type="button" onClick={() => void handleMarkAllRead()}>
              Прочитать все
            </button>
          </div>
          {error ? <div className="alert alert--error">{error}</div> : null}
          {!items.length ? <div className="muted">Пока уведомлений нет.</div> : null}
          <div className="notification-panel__list">
            {items.map((item) => (
              <div key={item.id} className={item.is_read ? 'notification-item' : 'notification-item notification-item--unread'}>
                <div className="notification-item__top">
                  <strong>{item.title}</strong>
                  {!item.is_read ? (
                    <button className="button button--ghost button--small" type="button" onClick={() => void handleMarkRead(item.id)}>
                      Прочитано
                    </button>
                  ) : null}
                </div>
                <div>{item.message}</div>
                <div className="muted">{formatDateTime(item.created)}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

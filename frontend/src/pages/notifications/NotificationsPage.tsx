import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationsAPI } from '../../api/endpoints';
import type { Notification } from '../../types';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const r = await notificationsAPI.list(); setNotifications(r.data.results || []); }
    catch { setNotifications([]); }
    finally { setLoading(false); }
  };

  const markRead = async (id: string) => {
    try { await notificationsAPI.markRead(id); setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n)); } catch {}
  };
  const markAllRead = async () => {
    try { await notificationsAPI.markAllRead(); setNotifications(prev => prev.map(n => ({ ...n, is_read: true }))); } catch {}
  };

  const typeColor = (type: string) => ({
    payment: 'bg-emerald-500/10 text-emerald-400', maintenance: 'bg-amber-500/10 text-amber-400',
    lease: 'bg-primary-500/10 text-primary-400', warning: 'bg-red-500/10 text-red-400',
    info: 'bg-sky-500/10 text-sky-400', success: 'bg-emerald-500/10 text-emerald-400',
  }[type] || 'bg-sky-500/10 text-sky-400');

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Notifications</h1><p className="text-dark-400 text-sm mt-1">{unread} unread</p></div>
        {unread > 0 && <button onClick={markAllRead} className="btn-secondary btn-md"><CheckCheck className="w-4 h-4" /> Mark All Read</button>}
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
      ) : notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell className="w-12 h-12 text-dark-600 mx-auto mb-4" />
          <h3 className="text-base font-semibold text-white mb-1">All caught up</h3>
          <p className="text-dark-500 text-sm">No notifications right now</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markRead(n.id)}
              className={`card p-4 flex items-start gap-3.5 cursor-pointer animate-slide-up ${!n.is_read ? 'border-primary-500/15' : ''}`}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${typeColor(n.notification_type)}`}>
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className={`text-sm font-medium ${n.is_read ? 'text-dark-400' : 'text-white'}`}>{n.title}</h3>
                    <p className="text-xs text-dark-500 mt-0.5">{n.message}</p>
                  </div>
                  {!n.is_read && <div className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0 mt-1.5" />}
                </div>
                <p className="text-[10px] text-dark-600 mt-1.5">{new Date(n.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

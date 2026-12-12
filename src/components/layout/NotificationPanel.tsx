import { LuBellOff, LuCheck, LuTrash2 } from 'react-icons/lu';
import { go } from '../../hooks/useRoute';
import { useApp } from '../../state/AppState';
import { StatusBadge } from '../ui/StatusBadge';
import { formatTime, timeAgo } from '../../utils/format';

export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { notifications, unread, markAllRead, markRead, clearNotifications, settings } = useApp();
  return (
    <div className="notif-panel" role="dialog" aria-label="Notifications">
      <div className="notif-head">
        <div>
          <h3>THREAT ALERTS</h3>
          <p>{unread} unread · active SOC alerts</p>
        </div>
        <div className="notif-actions">
          <button className="mini-btn" onClick={markAllRead} disabled={unread === 0}><LuCheck /> Mark all read</button>
          <button className="mini-btn" onClick={clearNotifications} disabled={notifications.length === 0}><LuTrash2 /> Clear</button>
        </div>
      </div>
      <div className="notif-list">
        {notifications.length === 0 && (
          <div className="empty">
            <LuBellOff />
            <p>{settings.notifications ? 'No alerts right now.' : 'Notifications are turned off in Settings.'}</p>
          </div>
        )}
        {notifications.map((n) => (
          <button key={n.id} className={`notif-item ${n.read ? 'read' : ''}`} onClick={() => { markRead(n.id); go('threats'); onClose(); }}>
            <StatusBadge severity={n.severity} />
            <span className="n-main">
              <b>{n.title}</b>
              <small>{n.detail}</small>
            </span>
            <span className="n-time">{formatTime(n.time)}<small>{timeAgo(n.time)}</small></span>
          </button>
        ))}
      </div>
    </div>
  );
}

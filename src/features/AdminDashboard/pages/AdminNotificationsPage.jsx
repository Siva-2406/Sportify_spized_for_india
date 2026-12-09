import { Link } from "react-router-dom";
import { Bell, CheckCheck, Palette, ShoppingBag } from "lucide-react";
import { formatDateIN } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";

export function AdminNotificationsPage() {
  const { notifications, unreadNotifications, markNotificationRead, markAllNotificationsRead } =
    useAdminData();

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Operations Feed</span>
          <h1>Notifications ({unreadNotifications} Unread)</h1>
          <p>Live event feed generated from placed orders and 3D kit submissions.</p>
        </div>
        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={markAllNotificationsRead}
          disabled={unreadNotifications === 0}
        >
          <CheckCheck size={15} />
          Mark All Read
        </button>
      </div>

      <section className="si-card si-admin-panel">
        {notifications.length === 0 ? (
          <div className="si-chart-empty" style={{ padding: 36 }}>
            <Bell size={28} style={{ margin: "0 auto 8px", color: "var(--tricolour-saffron)" }} />
            No active notifications yet.
          </div>
        ) : (
          <div className="si-admin-mini-list">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`si-admin-notif-row ${n.read ? "read" : "unread"}`}
              >
                <div className="si-admin-notif-icon">
                  {n.type === "order" ? <ShoppingBag size={16} /> : <Palette size={16} />}
                </div>
                <div style={{ flex: 1 }}>
                  <strong>{n.title}</strong>
                  <small>{n.body}</small>
                  <small>{n.timestamp ? formatDateIN(n.timestamp) : ""}</small>
                </div>
                <div className="si-admin-row-actions">
                  <Link
                    to={n.link}
                    className="si-btn si-btn-outline si-btn-sm"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Inspect
                  </Link>
                  {!n.read && (
                    <button
                      type="button"
                      className="si-btn si-btn-ghost si-btn-sm"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

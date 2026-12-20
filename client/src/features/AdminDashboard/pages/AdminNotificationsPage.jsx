import { Link } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Palette,
  ShoppingBag,
  Star,
  RefreshCw
} from "lucide-react";
import { formatDateIN } from "../../../utils/formatters";
import { useAdminData } from "../context/AdminDataContext";

export function AdminNotificationsPage() {
  const {
    notifications,
    unreadNotifications,
    notificationLoading,
    notificationError,
    notificationSaving,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead
  } = useAdminData();

  const icons = {
    order: ShoppingBag,
    review: Star,
    design: Palette
  };

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Operations Feed</span>
          <h1>Notifications ({unreadNotifications} Unread)</h1>
          <p>
            Recent orders, pending reviews and design submissions.
            Automatically refreshed every 15 seconds.
          </p>
        </div>

        <div className="si-admin-row-actions">
          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            disabled={notificationSaving || notificationLoading}
            onClick={() => refreshNotifications()}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={markAllNotificationsRead}
            disabled={
              notificationSaving ||
              notificationLoading ||
              Boolean(notificationError) ||
              unreadNotifications === 0
            }
          >
            <CheckCheck size={15} />
            Mark All Read
          </button>
        </div>
      </div>

      <section className="si-card si-admin-panel">
        {notificationError && (
          <p role="alert" style={{ color: "#dc2626" }}>
            {notificationError}
          </p>
        )}

        {notificationLoading ? (
          <p>Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="si-chart-empty" style={{ padding: 36 }}>
            <Bell size={28} />
            {notificationError
              ? "Notifications unavailable."
              : "No active notifications."}
          </div>
        ) : (
          <div className="si-admin-mini-list">
            {notifications.map((n) => {
              const Icon = icons[n.type] || Bell;

              return (
                <div
                  key={n.id}
                  className={`si-admin-notif-row ${
                    n.read ? "read" : "unread"
                  }`}
                >
                  <div className="si-admin-notif-icon">
                    <Icon size={16} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <strong>{n.title}</strong>
                    <small>{n.body}</small>
                    <small>
                      {n.timestamp
                        ? formatDateIN(n.timestamp)
                        : ""}
                    </small>
                  </div>

                  <div className="si-admin-row-actions">
                    <Link
                      to={n.link}
                      className="si-btn si-btn-outline si-btn-sm"
                    >
                      Inspect
                    </Link>

                    {!n.read && (
                      <button
                        type="button"
                        className="si-btn si-btn-ghost si-btn-sm"
                        disabled={
                          notificationSaving ||
                          Boolean(notificationError)
                        }
                        onClick={() => markNotificationRead(n.id)}
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
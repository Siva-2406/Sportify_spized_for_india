import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Sliders,
  Bell,
  Bot
} from "lucide-react";
import { BRAND } from "../../../constants/brand";
import { useAuth } from "../../../hooks";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { useAdminData } from "../context/AdminDataContext";

export function AdminSettingsPage() {
  const { user } = useAuth();

  const {
    notificationPreferences,
    notificationSaving,
    notificationLoading,
    notificationError,
    updateNotificationPreferences
  } = useAdminData();

  const preferences = [
    {
      key: "orderAlerts",
      title: "Order notifications",
      description: "Receive alerts for recent customer orders."
    },
    {
      key: "reviewAlerts",
      title: "Product review notifications",
      description: "Receive alerts for reviews awaiting moderation."
    },
    {
      key: "designAlerts",
      title: "Design submission notifications",
      description: "Receive alerts for designs awaiting review."
    }
  ];

  function handlePreferenceChange(key, value) {
    if (!notificationPreferences || notificationSaving) return;

    updateNotificationPreferences({
      ...notificationPreferences,
      [key]: value
    });
  }

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Configuration</span>
          <h1>Admin Settings</h1>
          <p>
            Manage appearance, notification preferences
            and service configuration.
          </p>
        </div>
      </div>

      <div className="si-admin-two-col">
        <section className="si-card si-admin-panel">
          <h2>
            <Sliders size={18} /> Appearance
          </h2>

          <div className="si-admin-setting-row">
            <div>
              <strong>Portal Theme</strong>
              <small>Choose your preferred appearance.</small>
            </div>

            <ThemeToggle variant="segmented" />
          </div>

          <dl className="si-admin-dl" style={{ marginTop: 16 }}>
            <div>
              <dt>Brand Name</dt>
              <dd>{BRAND.name}</dd>
            </div>

            <div>
              <dt>Currency</dt>
              <dd>INR (Rs.)</dd>
            </div>

            <div>
              <dt>Support Email</dt>
              <dd>{BRAND.supportEmail}</dd>
            </div>
          </dl>
        </section>

        <section className="si-card si-admin-panel">
          <h2>
            <ShieldCheck size={18} /> Account & Security
          </h2>

          <dl className="si-admin-dl">
            <div>
              <dt>Account Name</dt>
              <dd>{user?.name || "-"}</dd>
            </div>

            <div>
              <dt>Email</dt>
              <dd>{user?.email || "-"}</dd>
            </div>

            <div>
              <dt>Account Role</dt>
              <dd>{user?.role || "-"}</dd>
            </div>
          </dl>

          <p>
            Admin operations require authenticated
            backend access.
          </p>
        </section>
      </div>

      <section className="si-card si-admin-panel">
        <h2>
          <Bell size={18} /> Notification Preferences
        </h2>

        <p>
          Preferences are saved to your admin account.
        </p>

        {notificationError && (
          <p role="alert" style={{ color: "#dc2626" }}>
            {notificationError}
          </p>
        )}

        {notificationLoading ? (
          <p>Loading preferences...</p>
        ) : !notificationPreferences ? (
          <p>Notification preferences unavailable.</p>
        ) : (
          preferences.map((preference) => (
            <label
              key={preference.key}
              className="si-admin-setting-row"
            >
              <div>
                <strong>{preference.title}</strong>
                <small>{preference.description}</small>
              </div>

              <input
                type="checkbox"
                checked={
                  notificationPreferences[preference.key] === true
                }
                disabled={
                  notificationSaving ||
                  Boolean(notificationError)
                }
                onChange={(event) =>
                  handlePreferenceChange(
                    preference.key,
                    event.target.checked
                  )
                }
                style={{
                  width: 20,
                  height: 20,
                  cursor: "pointer"
                }}
              />
            </label>
          ))
        )}

        {notificationSaving && (
          <small>Saving changes...</small>
        )}
      </section>

      <section className="si-card si-admin-panel">
        <h2>
          <Bot size={18} /> Disek AI Configuration
        </h2>

        <p>
          Manage chatbot availability, knowledge sources,
          FAQs and AI service configuration.
        </p>

        <Link
          to="/admin/chatbot"
          className="si-btn si-btn-outline si-btn-sm"
        >
          Manage Disek AI
        </Link>
      </section>
    </div>
  );
}
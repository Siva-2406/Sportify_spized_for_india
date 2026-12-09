import { ShieldCheck, Sliders } from "lucide-react";
import { BRAND } from "../../../constants/brand";
import { useAuth } from "../../../hooks";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { BACKEND_API_CONTRACTS, isSuperAdminRole } from "../utils/adminLogic";

export function AdminSettingsPage() {
  const { user } = useAuth();
  const isSuperAdmin = isSuperAdminRole(user?.role);

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">System &amp; Security Configuration</span>
          <h1>Admin Settings &amp; API Contract Status</h1>
          <p>
            Manage appearance preferences, inspect active Express/MySQL API coverage, and review
            RBAC boundaries.
          </p>
        </div>
      </div>

      <div className="si-admin-two-col">
        <section className="si-card si-admin-panel">
          <h2 style={{ margin: "0 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <Sliders size={18} />
            Appearance &amp; Storefront Config
          </h2>
          <div className="si-admin-setting-row">
            <div>
              <strong>Portal Theme Mode</strong>
              <small>Switches cleanly between Light, Dark, and System Default with zero reload.</small>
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
              <dd>INR (₹)</dd>
            </div>
            <div>
              <dt>Support Email</dt>
              <dd>{BRAND.supportEmail}</dd>
            </div>
            <div>
              <dt>Signed-In Role</dt>
              <dd>
                <code>{user?.role || "admin"}</code>
              </dd>
            </div>
          </dl>
        </section>

        <section className="si-card si-admin-panel">
          <h2 style={{ margin: "0 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={18} />
            Super Admin &amp; RBAC Policy
          </h2>
          {isSuperAdmin ? (
            <div className="si-admin-info-box">
              <strong>Super Admin Verified:</strong> Your session carries <code>super_admin</code>{" "}
              authority. Connect <code>POST /api/admin/auth/register</code> and{" "}
              <code>GET /api/admin/audit-logs</code> in Express/MySQL to provision new admins
              from this console.
            </div>
          ) : (
            <div className="si-admin-info-box">
              <strong>Standard Admin Session ({user?.role}):</strong> Provisioning new admin
              accounts or altering RBAC policies requires <code>role: "super_admin"</code>{" "}
              verified on the Express backend.
            </div>
          )}
          <ul className="si-admin-policy-list">
            <li>HttpOnly JWT cookie authentication (`sportify_token`) enforced via backend.</li>
            <li>Never exposes password hashes, JWT secrets, or database credentials in UI.</li>
            <li>CSV exports neutralize Excel formula injection prefixes automatically.</li>
            <li>Uploaded SVG crests are sanitized against script &amp; event-handler payloads.</li>
          </ul>
        </section>
      </div>

      <section className="si-card si-admin-panel">
        <h2 style={{ margin: "0 0 14px" }}>Backend API Contract Matrix (Express + MySQL)</h2>
        <div className="si-table-wrap">
          <table className="si-admin-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Endpoint</th>
                <th>Auth</th>
                <th>Status</th>
                <th>Purpose &amp; Integration Notes</th>
              </tr>
            </thead>
            <tbody>
              {BACKEND_API_CONTRACTS.map((c) => (
                <tr key={c.id}>
                  <td className="si-mono">
                    <strong>{c.method}</strong>
                  </td>
                  <td className="si-mono">{c.endpoint}</td>
                  <td>{c.auth}</td>
                  <td>
                    <span
                      className={`si-admin-status-text ${
                        c.status === "required" ? "warning" : ""
                      }`}
                    >
                      {c.status === "live" ? "Live" : "Required"}
                    </span>
                  </td>
                  <td>
                    <strong>{c.purpose}</strong>
                    <small>{c.notes}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

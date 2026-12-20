import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth } from "../../../hooks";
import { isAdminRole, isSuperAdminRole } from "../utils/adminLogic";

export function AdminRouteGuard({ children, requireSuperAdmin = false }) {
  const { user, authLoading, logout } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="si-admin-auth-page">
        <div className="si-card si-admin-auth-card" style={{ textAlign: "center" }}>
          <ShieldCheck size={32} style={{ color: "var(--tricolour-saffron)", margin: "0 auto 12px" }} />
          <h1 style={{ fontSize: 24 }}>Verifying Admin Session...</h1>
          <p>Validating server-issued JWT session via /api/auth/me.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirectTarget = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;return <Navigate to={`/admin/login?redirect=${redirectTarget}`} replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="si-admin-auth-page">
        <div className="si-card si-admin-auth-card" style={{ textAlign: "center" }}>
          <ShieldAlert size={40} style={{ color: "var(--status-error)", margin: "0 auto 12px" }} />
          <h1>Administration Access Restricted</h1>
          <p>
            Signed in as customer <strong>{user.email}</strong> (role: <code>{user.role}</code>).
            Customer accounts cannot enter the Sportify India Administration Portal.
          </p>
          <div className="si-admin-auth-actions">
            <Link to="/dashboard" className="si-btn si-btn-primary">
              Go to Customer Dashboard
            </Link>
            <button
              type="button"
              className="si-btn si-btn-outline"
              onClick={async () => {
                await logout();
              }}
            >
              Sign Out & Switch to Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (requireSuperAdmin && !isSuperAdminRole(user.role)) {
    return (
      <div className="si-card" style={{ padding: 28 }}>
        <ShieldAlert size={30} style={{ color: "var(--status-warning)", marginBottom: 10 }} />
        <h2 style={{ margin: "0 0 8px" }}>Super Admin Permission Required</h2>
        <p style={{ margin: "0 0 16px", color: "var(--ink-secondary)", fontSize: 14 }}>
          Your current role (<code>{user.role}</code>) can manage store operations, while Super
          Admin privileges (<code>super_admin</code>) are required for privileged administrator
          provisioning.
        </p>
        <Link to="/admin/dashboard" className="si-btn si-btn-primary si-btn-sm">
          Back to Admin Overview
        </Link>
      </div>
    );
  }

  return children;
}

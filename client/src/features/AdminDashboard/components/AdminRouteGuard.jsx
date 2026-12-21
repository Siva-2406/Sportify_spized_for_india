import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth } from "../../../hooks";

export function AdminRouteGuard({ children }) {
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
    return <Navigate to={`/admin/login?redirect=${redirectTarget}`} replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="si-admin-auth-page">
        <div className="si-card si-admin-auth-card" style={{ textAlign: "center" }}>
          <ShieldAlert size={40} style={{ color: "var(--status-error)", margin: "0 auto 12px" }} />
          <h1>Access Denied</h1>
          <p>
            Signed in as <strong>{user.email}</strong> (role: <code>{user.role}</code>).
            Only authorized administrators can access the Sportify Admin Portal.
          </p>
          <div className="si-admin-auth-actions">
            <Link to="/dashboard" className="si-btn si-btn-primary">
              Go to Dashboard
            </Link>
            <button
              type="button"
              className="si-btn si-btn-outline"
              onClick={async () => {
                await logout();
              }}
            >
              Sign Out & Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks";

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, authLoading, logout } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="si-auth-page">
        <div className="si-card si-auth-card" style={{ textAlign: "center" }}>
          <ShieldCheck size={32} style={{ color: "var(--tricolour-saffron)", margin: "0 auto 12px" }} />
          <h1 style={{ fontSize: 22 }}>Checking Session...</h1>
          <p>Verifying your account access with the server.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="si-auth-page">
        <div className="si-card si-auth-card" style={{ textAlign: "center" }}>
          <ShieldAlert size={40} style={{ color: "var(--status-error)", margin: "0 auto 12px" }} />
          <h1>Access Denied</h1>
          <p>
            Signed in as <strong>{user.email}</strong> (role: <code>{user.role}</code>).
            You do not have permission to open this portal.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/" className="si-btn si-btn-primary">
              Return Home
            </Link>
            <button type="button" className="si-btn si-btn-outline" onClick={() => logout()}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

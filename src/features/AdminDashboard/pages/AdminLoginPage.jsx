import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, LogIn, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth, useToast } from "../../../hooks";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { isAdminRole } from "../utils/adminLogic";
import { adminPortalService } from "../services/adminService";
import "../styles/admin.css";

export function AdminLoginPage() {
  const { user, login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetNote, setResetNote] = useState("");

  const redirectTo = searchParams.get("redirect") || "/admin/dashboard";
  const userIsAdmin = isAdminRole(user?.role);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const signedInUser = await login({ email: email.trim(), password });
      if (!isAdminRole(signedInUser?.role)) {
        await logout();
        setError(
          `Access denied: "${signedInUser?.email}" has role "${signedInUser?.role}". Only authorized Admin or Super Admin accounts may sign into the Administration Portal.`
        );
        return;
      }
      showToast("Authenticated to Sportify India Administration Portal.", "success");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid administrator credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event) => {
    event.preventDefault();
    setResetNote("");
    try {
      const res = await adminPortalService.requestPasswordReset({
        email: resetEmail.trim(),
        portal: "admin"
      });
      setResetNote(
        res.supported
          ? "If an admin account matches this email, recovery instructions have been dispatched."
          : "Backend endpoint POST /api/auth/forgot-password is not implemented yet. Contact your Super Admin to reset credentials on MySQL."
      );
    } catch (err) {
      setResetNote(err.message || "Could not submit recovery request.");
    }
  };

  return (
    <div className="si-admin-auth-page">
      <div className="si-admin-auth-topbar">
        <Link to="/" className="si-btn si-btn-ghost si-btn-sm">
          ← Storefront
        </Link>
        <ThemeToggle />
      </div>

      <div className="si-card si-admin-auth-card">
        <div className="tricolour-bar" style={{ borderRadius: 4, marginBottom: 18 }} />

        <div className="si-admin-portal-badge">
          <ShieldCheck size={15} />
          <span>SPORTIFY INDIA — ADMINISTRATION PORTAL</span>
        </div>

        <h1>Administrator Sign In</h1>
        <p>
          Protected management console for operations, order fulfilment, 3D design approvals, and
          role-based catalog administration.
        </p>

        {user && userIsAdmin && (
          <div className="si-admin-info-box" style={{ marginBottom: 16 }}>
            <strong>Active Admin Session:</strong> {user.name} ({user.role})
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <Link to="/admin/dashboard" className="si-btn si-btn-primary si-btn-sm">
                Enter Admin Dashboard
              </Link>
              <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={logout}>
                Sign Out
              </button>
            </div>
          </div>
        )}

        {user && !userIsAdmin && (
          <div className="si-form-error" style={{ marginBottom: 16 }}>
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <div>
              Signed in as customer <strong>{user.email}</strong>. Sign out below before signing in
              with an administrator account.
              <div style={{ marginTop: 8 }}>
                <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={logout}>
                  Sign Out Customer Session
                </button>
              </div>
            </div>
          </div>
        )}

        {error && <div className="si-form-error">{error}</div>}

        <form className="si-admin-auth-form" onSubmit={handleSubmit}>
          <label>
            Work Email Address
            <div className="si-input-icon">
              <Mail size={15} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sportify.in"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label>
            Password
            <div className="si-input-icon">
              <Lock size={15} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                autoComplete="current-password"
                minLength={8}
                required
              />
              <button
                type="button"
                className="si-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </label>

          <button type="submit" className="si-btn si-btn-primary" disabled={submitting}>
            <LogIn size={16} />
            {submitting ? "Verifying Session..." : "Sign In to Admin Portal"}
          </button>
        </form>

        <div className="si-admin-auth-links">
          <button
            type="button"
            className="si-link-btn"
            onClick={() => setForgotOpen((prev) => !prev)}
          >
            Forgot Admin Password?
          </button>
          <Link to="/admin/register">Request Admin Access / Register</Link>
        </div>

        {forgotOpen && (
          <form className="si-admin-forgot-box" onSubmit={handleForgotSubmit}>
            <strong>Administrator Password Recovery</strong>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="admin@sportify.in"
                required
              />
              <button type="submit" className="si-btn si-btn-navy si-btn-sm">
                Send Request
              </button>
            </div>
            {resetNote && <p className="si-admin-note-sm">{resetNote}</p>}
          </form>
        )}

        <div className="si-admin-auth-foot">
          <span>Looking for player kits or orders?</span>
          <Link to="/login">Customer Sign In →</Link>
        </div>
      </div>
    </div>
  );
}

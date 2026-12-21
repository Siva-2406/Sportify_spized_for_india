import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth, useToast } from "../../../hooks";
import { GoogleSignInButton, isGoogleAuthEnabled } from "../../Authentication/components/GoogleSignInButton";
import "../../Authentication/styles/auth.css";

export function AdminLoginPage() {
  const { user, login, loginAdminWithGoogle, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = searchParams.get("redirect") || "/admin/dashboard";
  const safeRedirect = redirectTo.startsWith("/admin") ? redirectTo : "/admin/dashboard";

  if (user && user.role === "admin") {
    return (
      <div className="si-auth-page">
        <div className="si-card si-auth-card" style={{ textAlign: "center" }}>
          <ShieldCheck size={36} style={{ color: "var(--tricolour-green)", margin: "0 auto 12px" }} />
          <h1>Admin Session Active</h1>
          <p>Signed in as <strong>{user.email}</strong>.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to={safeRedirect} className="si-btn si-btn-primary">
              Open Admin Portal
            </Link>
            <button type="button" className="si-btn si-btn-outline" onClick={() => logout()}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAdminGoogleCredential = async (credential) => {
    setError("");
    setSubmitting(true);
    try {
      await loginAdminWithGoogle(credential);
      showToast("Admin sign-in successful.", "success");
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err?.message || "This Google account is not authorized for admin access.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const signedIn = await login({ email: email.trim(), password });
      if (signedIn.role !== "admin") {
        await logout();
        setError("This account does not have administrator privileges.");
        return;
      }
      showToast("Admin sign-in successful.", "success");
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err?.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="si-auth-page">
      <div className="si-card si-auth-card">
        <div className="tricolour-bar" style={{ borderRadius: 4, marginBottom: 20 }} />
        <span className="si-kicker" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ShieldCheck size={14} />
          Sportify – Admin Portal
        </span>
        <h1>Administrator Sign In</h1>
        <p>Restricted access. Authorized administrators only.</p>

        {error && (
          <div className="si-form-error" role="alert">
            {error}
          </div>
        )}

        {isGoogleAuthEnabled && (
          <>
            <GoogleSignInButton
              mode="login"
              onCredential={handleAdminGoogleCredential}
              disabled={submitting}
            />
            <div className="si-auth-divider">
              <span>or use admin email & password</span>
            </div>
          </>
        )}

        <form className="si-auth-form" onSubmit={handleSubmit}>
          <label>
            Admin Email
            <div className="si-input-icon">
              <Mail size={15} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domain.com"
                autoComplete="username"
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
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{ background: "transparent", border: "none", padding: 4, cursor: "pointer", color: "var(--ink-secondary)", display: "inline-flex" }}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </label>

          <button type="submit" className="si-btn si-btn-primary si-btn-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In to Admin Portal"}
          </button>
        </form>

        <p style={{ marginTop: 18, textAlign: "center", fontSize: 13 }}>
          <Link to="/login">Customer Sign In →</Link>
        </p>
      </div>
    </div>
  );
}

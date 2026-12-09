import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Lock, LogIn, Mail, User, UserPlus } from "lucide-react";
import { useAuth, useToast } from "../../../hooks";
import { adminPortalService } from "../../AdminDashboard/services/adminService";
import { isAdminRole } from "../../AdminDashboard/utils/adminLogic";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import "../styles/auth.css";

export function AuthPage({ defaultMode = "login" }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, loginWithGoogle, register } = useAuth();
  const { showToast } = useToast();

  const initialMode = location.pathname === "/register" ? "register" : defaultMode;
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetNote, setResetNote] = useState("");

  const redirectTo = searchParams.get("redirect") || "/dashboard";

  if (user) {
    return (
      <div className="si-auth-page">
        <div className="si-card si-auth-card">
          <span className="si-kicker">Signed In</span>
          <h1>Welcome, {user.name}</h1>
          <p>You are signed in as {user.email}.</p>
          <div className="si-hero-actions">
            <Link to="/dashboard" className="si-btn si-btn-primary">
              Go to My Dashboard
            </Link>
            <Link to="/orders" className="si-btn si-btn-outline">
              View My Orders
            </Link>
            {isAdminRole(user.role) && (
              <Link to="/admin/dashboard" className="si-btn si-btn-green">
                Open Admin Console
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "register") {
        await register({ name: name.trim(), email: email.trim(), password });
        showToast("Account created! Welcome to Sportify India.", "success");
      } else {
        await login({ email: email.trim(), password });
        showToast("Signed in successfully.", "success");
      }
      navigate(redirectTo);
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError("");
    setSubmitting(true);
    try {
      await loginWithGoogle(credential);
      showToast("Signed in with Google!", "success");
      navigate(redirectTo);
    } catch (err) {
      setError(err.message || "Google authentication failed.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setResetNote("");
    try {
      const res = await adminPortalService.requestPasswordReset({
        email: resetEmail.trim(),
        portal: "customer"
      });
      setResetNote(
        res.supported
          ? "If an account exists for that email, a reset link has been sent."
          : "Password reset endpoint POST /api/auth/forgot-password is not yet configured on the Express backend."
      );
    } catch (err) {
      setResetNote(err.message || "Unable to send reset request.");
    }
  };

  return (
    <div className="si-auth-page">
      <div className="si-card si-auth-card">
        <div className="tricolour-bar" style={{ borderRadius: 4, marginBottom: 20 }} />
        <span className="si-kicker">{t("auth.kicker")}</span>
        <h1>{mode === "login" ? t("auth.signInTitle") : t("auth.registerTitle")}</h1>
        <p>{t("auth.subtitle")}</p>

        <div className="si-auth-tabs" role="tablist">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            <LogIn size={15} />
            {t("auth.signInTab")}
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            <UserPlus size={15} />
            {t("auth.registerTab")}
          </button>
        </div>

        {error && <div className="si-form-error">{error}</div>}

        <GoogleSignInButton
          mode={mode}
          onCredential={handleGoogleCredential}
          disabled={submitting}
        />

        <div className="si-auth-divider" aria-hidden="true">
          <span>{t("auth.googleOr")}</span>
        </div>

        <form className="si-auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              {t("auth.fullName")}
              <div className="si-input-icon">
                <User size={15} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </label>
          )}

          <label>
            {t("auth.email")}
            <div className="si-input-icon">
              <Mail size={15} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                required
              />
            </div>
          </label>

          <label>
            {t("auth.password")}
            <div className="si-input-icon">
              <Lock size={15} />
              <input
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
              />
            </div>
          </label>

          <button type="submit" className="si-btn si-btn-primary si-btn-full" disabled={submitting}>
            {submitting
              ? t("common.submitting")
              : mode === "login"
                ? t("auth.submitLogin")
                : t("auth.submitRegister")}
          </button>
        </form>

        <div className="si-auth-extra">
          <button
            type="button"
            className="si-link-reset"
            onClick={() => setForgotOpen((prev) => !prev)}
          >
            {t("auth.forgotPassword")}
          </button>
          <Link to="/admin/login" style={{ fontSize: 12, fontWeight: 600, color: "var(--ink-muted)" }}>
            {t("auth.adminPortalLink")}
          </Link>
        </div>

        {forgotOpen && (
          <form className="si-auth-forgot" onSubmit={handleReset}>
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="Enter registered email"
              required
            />
            <button type="submit" className="si-btn si-btn-outline si-btn-sm">
              Reset
            </button>
            {resetNote && <p>{resetNote}</p>}
          </form>
        )}
      </div>
    </div>
  );
}

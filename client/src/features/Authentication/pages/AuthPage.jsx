import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  User,
  UserPlus
} from "lucide-react";
import { useAuth, useToast } from "../../../hooks";
import "../styles/auth.css";
import { GoogleSignInButton, isGoogleAuthEnabled } from "../components/GoogleSignInButton";
import { useTranslation } from "react-i18next";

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
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = searchParams.get("redirect") || "/dashboard";

  if (user) {
    return (
      <div className="si-auth-page">
        <div className="si-card si-auth-signed-in">
          <div className="si-auth-top-accent" aria-hidden="true" />
          <div className="si-auth-brand">
            <span className="si-auth-emblem" aria-hidden="true">D</span>
            <strong>DISEK</strong>
          </div>
          <span className="si-kicker">Signed In</span>
          <h1>Welcome, {user.name}</h1>
          <p>You are signed in as {user.email}.</p>
          <div className="si-hero-actions">
            <Link to="/dashboard" className="si-btn si-btn-primary">
              Go to My Dashboard
            </Link>
            {user.role === "admin" && (
              <Link to="/admin" className="si-btn si-btn-green">
                Open Admin Console
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "register") {
        await register({ name: name.trim(), email: email.trim(), password });
        showToast("Account created! Welcome to DISEK.", "success");
        navigate(redirectTo);
      } else {
        const loggedIn = await login({ email: email.trim(), password });
        showToast("Signed in successfully.", "success");
        const roleHome = {
          admin: "/admin/dashboard",
          production: "/production",
          team: "/team",
          support: "/support"
        }[loggedIn?.role];
        navigate(roleHome || redirectTo);
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="si-auth-page">
      <div className="si-card si-auth-split">
        <div className="si-auth-top-accent" aria-hidden="true" />

        {/* Left Column — DISEK Form Credentials */}
        <section className="si-auth-left" aria-label={mode === "login" ? "Sign in form" : "Registration form"}>
          <div className="si-auth-brand">
            <span className="si-auth-emblem" aria-hidden="true">D</span>
            <div>
              <strong>DISEK</strong>
              <small>Custom 3D Sportswear</small>
            </div>
          </div>

          <span className="si-kicker">{t("auth.kicker")}</span>
          <h1>{mode === "login" ? t("auth.signInTitle") : t("auth.registerTitle")}</h1>
          <p className="si-auth-lead">{t("auth.subtitle")}</p>

          <div className="si-auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              <LogIn size={15} />
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              <UserPlus size={15} />
              Register
            </button>
          </div>

          {error && <div className="si-form-error" role="alert">{error}</div>}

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
                  placeholder="you@example.com"
                  required
                />
              </div>
            </label>

            <label>
              {t("auth.password")}
              <div className="si-input-icon">
                <Lock size={15} />
                <input
                  type={showPassword ? "text" : "password"}
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                />
                <button
                  type="button"
                  className="si-auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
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
        </section>

        {/* Right Column — Continue with Google & DISEK Branding */}
        <aside className="si-auth-right" aria-label="Quick Google Sign-In">
          <div className="si-auth-right-glow" aria-hidden="true" />
          <div className="si-auth-right-inner">
            <span className="si-auth-right-badge">INSTANT ACCESS</span>
            <h2>
              {mode === "login" ? "Continue with Google" : "Join DISEK in one click"}
            </h2>
            <p>
              Sign in securely with your Google account to save 3D designs, manage team rosters, and check out faster.
            </p>

            {isGoogleAuthEnabled ? (
              <div className="si-auth-google-box">
                <GoogleSignInButton
                  mode={mode}
                  onCredential={handleGoogleCredential}
                  disabled={submitting}
                />
                <span className="si-auth-google-note">
                  Verified server-side with Google OAuth. No passwords shared.
                </span>
              </div>
            ) : (
              <div className="si-auth-google-box is-fallback">
                <Box size={20} style={{ color: "#FFD629" }} aria-hidden="true" />
                <span>Explore our live 3D Kit Studio while using email sign-in on the left.</span>
                <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
                  Open 3D Studio
                </Link>
              </div>
            )}

            <ul className="si-auth-perks">
              <li><CheckCircle2 size={15} aria-hidden="true" /> Save & reopen custom 3D jersey designs</li>
              <li><CheckCircle2 size={15} aria-hidden="true" /> Build squads & bulk quotes across 15 sports</li>
              <li><CheckCircle2 size={15} aria-hidden="true" /> Real-time order tracking & receipt downloads</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

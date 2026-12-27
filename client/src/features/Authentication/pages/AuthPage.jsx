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
import {
  INDIA_STATES_LIST,
  SearchableSelect,
  getDistrictsForState
} from "../../../components/location";
import { isValidEmail, isValidIndianMobile } from "../../../utils/validators";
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
  const [mobileNumber, setMobileNumber] = useState("");
  const [stateName, setStateName] = useState("");
  const [district, setDistrict] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const districts = getDistrictsForState(stateName);

  const destinationLabel = (() => {
    const clean = redirectTo.split("?")[0];
    if (clean === "/checkout") return "Checkout & Payment";
    if (clean === "/orders") return "My Orders & Tracking";
    if (clean === "/cart") return "Shopping Cart";
    if (clean.startsWith("/customize")) return "3D Customization Studio";
    if (clean === "/team") return "Team & Club Portal";
    if (clean === "/support") return "Customer Support";
    if (clean === "/production") return "Production Portal";
    return "Customer Account Dashboard";
  })();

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

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (mode === "register") {
      if (!cleanName) {
        setError("Please enter your full name.");
        return;
      }
      if (!isValidEmail(cleanEmail)) {
        setError("Please enter a valid email address.");
        return;
      }
      if (!isValidIndianMobile(mobileNumber)) {
        setError("Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
        return;
      }
      if (!stateName) {
        setError("Please select your State or Union Territory.");
        return;
      }
      if (!district) {
        setError("Please select your District.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (!termsAccepted) {
        setError("Please accept the Terms & Conditions and Privacy Policy to continue.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({
          name: cleanName,
          email: cleanEmail,
          mobileNumber,
          state: stateName,
          district,
          termsAccepted: true,
          password
        });
        showToast("Account created! Welcome to DISEK.", "success");
        navigate(redirectTo);
      } else {
        const loggedIn = await login({ email: cleanEmail, password });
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
      <div className={`si-card si-auth-split ${mode === "register" ? "is-register" : ""}`}>
        <div className="si-auth-top-accent" aria-hidden="true" />

        {/* Left Column — DISEK Form Credentials */}
        <section
          className="si-auth-left"
          aria-label={mode === "login" ? "Sign in form" : "Registration form"}
        >
          <div className="si-auth-brand">
            <span className="si-auth-emblem" aria-hidden="true">D</span>
            <div>
              <strong>DISEK</strong>
              <small>Custom 3D Sportswear</small>
            </div>
          </div>

          <span className="si-kicker">
            {mode === "login" ? "Customer Sign-In" : "Customer Registration"}
          </span>
          <h1>{mode === "login" ? t("auth.signInTitle") : t("auth.registerTitle")}</h1>
          <p className="si-auth-lead">{t("auth.subtitle")}</p>

          <div className="si-auth-destination" role="status">
            <span>
              {mode === "login" ? "Signing in to continue to: " : "After registering, you will continue to: "}
              <strong>{destinationLabel}</strong>
            </span>
            <Link to="/admin/login" className="si-auth-staff-link">
              Staff / Admin login →
            </Link>
          </div>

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

          <form className="si-auth-form" onSubmit={handleSubmit} noValidate>
            {mode === "register" && (
              <>
                <label htmlFor="auth-full-name">
                  Full Name *
                  <div className="si-input-icon">
                    <User size={15} />
                    <input
                      id="auth-full-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                    />
                  </div>
                </label>

                <div className="si-auth-two-col">
                  <label htmlFor="auth-email">
                    Email Address *
                    <div className="si-input-icon">
                      <Mail size={15} />
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </label>

                  <label htmlFor="auth-mobile">
                    Mobile Number (+91) *
                    <div className="dk-phone-input">
                      <span className="dk-phone-code">+91</span>
                      <input
                        id="auth-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobileNumber}
                        onChange={(e) =>
                          setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                        }
                        placeholder="10-digit mobile"
                        autoComplete="tel-national"
                        required
                      />
                    </div>
                  </label>
                </div>

                <div className="si-auth-two-col">
                  <SearchableSelect
                    id="auth-state"
                    label="State / Union Territory"
                    value={stateName}
                    options={INDIA_STATES_LIST}
                    placeholder="Select State / UT"
                    searchPlaceholder="Search state or UT..."
                    onChange={(nextState) => {
                      setStateName(nextState);
                      setDistrict("");
                    }}
                    required
                  />

                  <SearchableSelect
                    id="auth-district"
                    label="District"
                    value={district}
                    options={districts}
                    placeholder={stateName ? "Select District" : "Select State first"}
                    searchPlaceholder="Search district..."
                    disabled={!stateName}
                    onChange={(d) => setDistrict(d)}
                    required
                  />
                </div>
              </>
            )}

            {mode === "login" && (
              <label htmlFor="auth-login-email">
                {t("auth.email")}
                <div className="si-input-icon">
                  <Mail size={15} />
                  <input
                    id="auth-login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </label>
            )}

            <label htmlFor="auth-password">
              {t("auth.password")} {mode === "register" ? "*" : ""}
              <div className="si-input-icon">
                <Lock size={15} />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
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

            {mode === "register" && (
              <label className="si-auth-consent">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <span>
                  I agree to the{" "}
                  <Link to="/terms" target="_blank">Terms &amp; Conditions</Link> and{" "}
                  <Link to="/privacy" target="_blank">Privacy Policy</Link>.
                </span>
              </label>
            )}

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
              Sign in securely with your Google account to save 3D designs, manage delivery addresses, and check out faster.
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
              <li><CheckCircle2 size={15} aria-hidden="true" /> Save &amp; reopen custom 3D jersey designs</li>
              <li><CheckCircle2 size={15} aria-hidden="true" /> Smart address book with map pin delivery</li>
              <li><CheckCircle2 size={15} aria-hidden="true" /> Real-time order tracking &amp; receipt downloads</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

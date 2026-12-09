import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, LogIn, Mail, User, UserPlus } from "lucide-react";
import { useAuth, useToast } from "../../../hooks";
import "../styles/auth.css";

export function AuthPage({ defaultMode = "login" }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const { showToast } = useToast();

  const initialMode = location.pathname === "/register" ? "register" : defaultMode;
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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

  return (
    <div className="si-auth-page">
      <div className="si-card si-auth-card">
        <div className="tricolour-bar" style={{ borderRadius: 4, marginBottom: 20 }} />
        <span className="si-kicker">Sportify India Account</span>
        <h1>{mode === "login" ? "Sign In to Your Account" : "Create Customer Account"}</h1>
        <p>
          Track your custom jersey orders, manage team rosters, and access your saved 3D kit
          designs.
        </p>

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
            Sign In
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
            Register
          </button>
        </div>

        {error && <div className="si-form-error">{error}</div>}

        <form className="si-auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              Full Name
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
            Email Address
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
            Password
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
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

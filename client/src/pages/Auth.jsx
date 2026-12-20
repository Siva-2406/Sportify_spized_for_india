
import { useState } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shirt
} from "lucide-react";

export default function Auth({ onBack, onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [details, setDetails] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  function handleChange(e) {
    setDetails((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));

    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (details.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      !isLogin &&
      details.password !== details.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await onAuth({
        mode: isLogin ? "login" : "register",
        name: details.name.trim(),
        email: details.email.trim().toLowerCase(),
        password: details.password
      });

    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin(!isLogin);
    setError("");

    setDetails({
      name: "",
      email: "",
      password: "",
      confirmPassword: ""
    });
  }

  return (
    <section className="auth-page">

      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="auth-card">

        <div className="auth-logo">
          <Shirt size={35} />
        </div>

        <span className="section-label">
          SPORTIFY STUDIO
        </span>

        <h1>
          {isLogin ? "WELCOME BACK" : "JOIN THE TEAM"}
        </h1>

        <p className="auth-subtitle">
          {isLogin
            ? "Login to access your account."
            : "Create your Sportify Studio account."}
        </p>

        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <label className="auth-field">
              Full Name

              <div className="auth-input">
                <User size={20} />

                <input
                  name="name"
                  placeholder="Enter your name"
                  value={details.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>
          )}

          <label className="auth-field">
            Email Address

            <div className="auth-input">
              <Mail size={20} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={details.email}
                onChange={handleChange}
                required
              />
            </div>
          </label>

          <label className="auth-field">
            Password

            <div className="auth-input">
              <Lock size={20} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={details.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword
                  ? <EyeOff size={20} />
                  : <Eye size={20} />}
              </button>
            </div>
          </label>

          {!isLogin && (
            <label className="auth-field">
              Confirm Password

              <div className="auth-input">
                <Lock size={20} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={details.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>
          )}

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button
            type="submit"
            className="add-cart-btn auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "LOGIN"
                : "CREATE ACCOUNT"}
          </button>

        </form>

        <div className="auth-switch">

          <span>
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}
          </span>

          <button onClick={switchMode}>
            {isLogin ? "Register" : "Login"}
          </button>

        </div>

      </div>

    </section>
  );
}

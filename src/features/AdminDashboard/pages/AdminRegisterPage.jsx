import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Lock, Mail, ShieldCheck, User, UserPlus } from "lucide-react";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { adminPortalService } from "../services/adminService";
import "../styles/admin.css";

export function AdminRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [requestedRole, setRequestedRole] = useState("admin");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (password.length < 8) {
      setError("Administrator password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!inviteCode.trim()) {
      setError("An organization invite or authorization code is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminPortalService.registerAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
        inviteCode: inviteCode.trim(),
        requestedRole
      });

      if (res.supported) {
        setNotice(
          "Administrator onboarding request processed by backend. You may now sign in at /admin/login."
        );
      } else {
        setNotice(
          "Security Notice: Public self-registration cannot assign admin privileges client-side. Backend endpoint POST /api/admin/auth/register (with server-side invite code verification & bcrypt hashing) is required in Express/MySQL before onboarding new admins."
        );
      }
    } catch (err) {
      setError(err.message || "Admin onboarding request failed.");
    } finally {
      setSubmitting(false);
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

        <h1>Admin Registration & Invite Onboarding</h1>
        <p>
          New administrator accounts require a Super Admin invitation code and server-side role
          verification. Standard customers must register on the storefront portal.
        </p>

        {error && <div className="si-form-error">{error}</div>}
        {notice && <div className="si-admin-info-box">{notice}</div>}

        <form className="si-admin-auth-form" onSubmit={handleSubmit}>
          <label>
            Full Name
            <div className="si-input-icon">
              <User size={15} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Operations Manager Name"
                required
              />
            </div>
          </label>

          <label>
            Official Email Address
            <div className="si-input-icon">
              <Mail size={15} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@sportify.in"
                required
              />
            </div>
          </label>

          <div className="si-admin-form-grid-2">
            <label>
              Requested Role
              <select
                value={requestedRole}
                onChange={(e) => setRequestedRole(e.target.value)}
              >
                <option value="admin">Admin (Operations)</option>
                <option value="super_admin">Super Admin (Privileged)</option>
              </select>
            </label>

            <label>
              Admin Invite Code
              <div className="si-input-icon">
                <KeyRound size={15} />
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Provided by Super Admin"
                  required
                />
              </div>
            </label>
          </div>

          <label>
            Password (min 8 chars)
            <div className="si-input-icon">
              <Lock size={15} />
              <input
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Strong password"
                required
              />
            </div>
          </label>

          <label>
            Confirm Password
            <div className="si-input-icon">
              <Lock size={15} />
              <input
                type="password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                required
              />
            </div>
          </label>

          <button type="submit" className="si-btn si-btn-primary" disabled={submitting}>
            <UserPlus size={16} />
            {submitting ? "Submitting Request..." : "Submit Admin Onboarding"}
          </button>
        </form>

        <div className="si-admin-auth-foot">
          <span>Already verified?</span>
          <Link to="/admin/login">Sign In to Admin Portal →</Link>
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { ALL_SPORTS } from "../../Sports";
import { ThemeToggle } from "../../../components/ThemeToggle";
import "../styles/navigation.css";

export function MobileMenu({ open, onClose, user }) {
  if (!open) return null;
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  return (
    <div className="si-mobile-drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="si-mobile-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="si-mobile-drawer-head">
          <strong className="font-display">SPORTIFY INDIA</strong>
          <button type="button" onClick={onClose} aria-label="Close navigation menu">
            <X size={20} />
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)" }}>Theme</span>
          <ThemeToggle variant="segmented" />
        </div>

        <nav className="si-mobile-links">
          <Link to="/" onClick={onClose}>Home</Link>
          <Link to="/sports" onClick={onClose}>All 15 Sports</Link>
          <Link to="/products" onClick={onClose}>Shop Catalog</Link>
          <Link to="/customize/cricket" onClick={onClose}>3D Customizer Studio</Link>
          <Link to="/how-it-works" onClick={onClose}>How It Works</Link>
          <Link to="/about" onClick={onClose}>About Us</Link>
          <Link to="/contact" onClick={onClose}>Team & Bulk Orders</Link>
          <Link to="/size-guide" onClick={onClose}>Size Guide (cm)</Link>
          <hr />
          {user ? (
            <>
              <Link to="/dashboard" onClick={onClose}>My Account ({user.name})</Link>
              <Link to="/orders" onClick={onClose}>My Orders</Link>
              {isAdmin && (
                <Link to="/admin/dashboard" onClick={onClose}>Admin Dashboard</Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" onClick={onClose}>Customer Sign In / Register</Link>
              <Link to="/admin/login" onClick={onClose}>Admin Portal Login</Link>
            </>
          )}
        </nav>

        <div className="si-mobile-sports">
          <span>Quick Sport Links</span>
          <div className="si-mobile-sport-grid">
            {ALL_SPORTS.map((sport) => (
              <Link key={sport.id} to={`/sports/${sport.slug}`} onClick={onClose}>
                {sport.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

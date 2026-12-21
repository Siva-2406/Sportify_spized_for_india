import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { useAuth, useToast } from "../../hooks";
import { SignOutConfirmModal } from "../../components/SignOutConfirmModal";

export function PortalFrame({ portalName, roleLabel, navItems = [], activeTab, onTabChange, children }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleConfirmLogout = async () => {
    setSigningOut(true);
    await logout();
    setSigningOut(false);
    setConfirmOpen(false);
    showToast("Signed out.", "info");
    navigate("/");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 240px) 1fr", minHeight: "100vh", background: "var(--bg-page)" }}>
      <aside
        style={{
          padding: 20,
          background: "var(--bg-surface)",
          borderRight: "1px solid var(--border-hairline)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 16
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
            <ShieldCheck size={20} style={{ color: "var(--tricolour-saffron)" }} aria-hidden="true" />
            <div>
              <strong style={{ display: "block", fontSize: 14 }}>Sportify – INDIA</strong>
              <small style={{ color: "var(--ink-muted)", fontSize: 11 }}>{roleLabel}</small>
            </div>
          </div>

          <nav aria-label={`${portalName} navigation`} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange?.(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "9px 12px",
                    borderRadius: 8,
                    border: "1px solid transparent",
                    background: isActive ? "var(--bg-subtle)" : "transparent",
                    color: isActive ? "var(--ink-primary)" : "var(--ink-secondary)",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: 14,
                    textAlign: "left",
                    cursor: "pointer"
                  }}
                >
                  {Icon && <Icon size={15} aria-hidden="true" />}
                  {item.label}
                </button>
              );
            })}
            <hr style={{ border: 0, borderTop: "1px solid var(--border-hairline)", margin: "8px 0" }} />
            <Link to="/" className="si-btn si-btn-outline si-btn-sm" style={{ justifyContent: "flex-start" }}>
              <ExternalLink size={14} aria-hidden="true" /> Storefront
            </Link>
            {user?.role === "admin" && (
              <Link to="/admin/dashboard" className="si-btn si-btn-outline si-btn-sm" style={{ justifyContent: "flex-start" }}>
                Admin Portal
              </Link>
            )}
          </nav>
        </div>

        <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={() => setConfirmOpen(true)}>
          <LogOut size={14} aria-hidden="true" /> Sign Out
        </button>
      </aside>

      <main id="main-content" style={{ padding: "28px clamp(16px, 3vw, 36px)", overflowX: "auto" }}>
        <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 26 }}>{portalName}</h1>
          <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
            <strong>{user?.name}</strong> <span className="si-badge">{user?.role}</span>
          </div>
        </header>
        {children}
      </main>
      <SignOutConfirmModal
        open={confirmOpen}
        busy={signingOut}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

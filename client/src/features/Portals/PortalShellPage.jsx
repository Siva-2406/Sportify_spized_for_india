import { Link, useNavigate } from "react-router-dom";
import { Construction, ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { useAuth, useToast } from "../../hooks";

export function PortalShellPage({ portalName, description, roleLabel }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast("Signed out.", "info");
    navigate("/login");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: "100vh", background: "var(--bg-page)" }}>
      <aside style={{ padding: 20, background: "var(--bg-surface)", borderRight: "1px solid var(--border-hairline)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
            <ShieldCheck size={20} style={{ color: "var(--tricolour-saffron)" }} />
            <div>
              <strong style={{ display: "block", fontSize: 14 }}>Sportify – INDIA</strong>
              <small style={{ color: "var(--ink-muted)", fontSize: 11 }}>{roleLabel}</small>
            </div>
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ padding: "8px 12px", borderRadius: 8, background: "var(--bg-subtle)", fontWeight: 600, fontSize: 14 }}>
              {portalName}
            </span>
            <Link to="/" className="si-btn si-btn-outline si-btn-sm" style={{ justifyContent: "flex-start" }}>
              <ExternalLink size={14} /> Storefront
            </Link>
          </nav>
        </div>

        <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={handleLogout}>
          <LogOut size={14} /> Sign Out
        </button>
      </aside>

      <main style={{ padding: 32 }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 28 }}>{portalName}</h1>
          <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
            <strong>{user?.name}</strong> ({user?.role})
          </div>
        </header>

        <div className="si-card" style={{ padding: 32, maxWidth: 640 }}>
          <Construction size={32} style={{ color: "var(--tricolour-saffron)", marginBottom: 12 }} />
          <h2 style={{ margin: "0 0 8px" }}>Under Development</h2>
          <p style={{ margin: 0, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
            {description}
          </p>
        </div>
      </main>
    </div>
  );
}

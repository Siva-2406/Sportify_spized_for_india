import { Link } from "react-router-dom";
import {
  ArrowRight,
  Database,
  Factory,
  Headphones,
  ShieldCheck,
  ShoppingBag,
  Users
} from "lucide-react";

const PORTALS = [
  {
    id: "customer",
    title: "Customer Portal",
    description: "Browse 15 sports, customize kits in 3D, manage saved designs, addresses, orders, and tracking.",
    to: "/dashboard",
    cta: "Open Customer Portal",
    accent: "#06038D",
    icon: ShoppingBag
  },
  {
    id: "admin",
    title: "Admin Portal",
    description: "Manage products, sports, inventory, orders, payments, staff roles, reports, and audit logs.",
    to: "/admin/login",
    cta: "Admin Sign In",
    accent: "#D94D0C",
    icon: ShieldCheck
  },
  {
    id: "production",
    title: "Production Portal",
    description: "Review submitted designs, track manufacturing stages, log QC checks, and prepare dispatches.",
    to: "/production",
    cta: "Open Production Queue",
    accent: "#046A38",
    icon: Factory
  },
  {
    id: "team",
    title: "Team / Club Portal",
    description: "Manage player rosters, prevent duplicate jersey numbers, and submit bulk kit quotations.",
    to: "/team",
    cta: "Open Team Portal",
    accent: "#0E7490",
    icon: Users
  },
  {
    id: "support",
    title: "Customer Support Portal",
    description: "Handle customer tickets, order enquiries, priority escalations, and internal staff notes.",
    to: "/support",
    cta: "Open Support Desk",
    accent: "#4338CA",
    icon: Headphones
  }
];

export function PortalsHubPage() {
  return (
    <div className="si-container si-section">
      <div style={{ maxWidth: 680, marginBottom: 28 }}>
        <span className="si-kicker">SPORTIFY PLATFORM</span>
        <h1 className="si-section-title" style={{ marginTop: 6 }}>Five Connected Portals</h1>
        <p className="si-section-subtitle">
          Choose the workspace that matches your role across custom sportswear shopping, manufacturing, team management, support, and administration.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 18
        }}
      >
        {PORTALS.map((portal) => {
          const Icon = portal.icon;
          return (
            <article
              key={portal.id}
              className="si-card"
              style={{
                padding: 22,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 16,
                borderTop: `3px solid ${portal.accent}`
              }}
            >
              <div>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    display: "grid",
                    placeItems: "center",
                    background: `${portal.accent}18`,
                    color: portal.accent,
                    marginBottom: 14
                  }}
                >
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h2 style={{ margin: "0 0 8px", fontSize: 19 }}>{portal.title}</h2>
                <p style={{ margin: 0, fontSize: 14, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                  {portal.description}
                </p>
              </div>
              <Link to={portal.to} className="si-btn si-btn-outline si-btn-sm" style={{ alignSelf: "flex-start" }}>
                {portal.cta} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>

      <div
        className="si-card"
        style={{
          marginTop: 24,
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          color: "var(--ink-secondary)",
          fontSize: 14,
          fontWeight: 600
        }}
      >
        <Database size={18} style={{ color: "var(--tricolour-saffron)" }} aria-hidden="true" />
        <span>Shared Backend, Database and Storage.</span>
      </div>
    </div>
  );
}

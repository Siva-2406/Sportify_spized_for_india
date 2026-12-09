import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Box,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  Users,
  X
} from "lucide-react";
import { useAuth, useToast } from "../../../hooks";
import { ThemeToggle } from "../../../components/ThemeToggle";
import "../styles/admin.css";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/users", label: "Customers", icon: Users },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/sports", label: "15 Sports", icon: Trophy },
  { to: "/admin/designs", label: "3D Designs", icon: Palette },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/settings", label: "Settings", icon: Settings }
];

export function AdminLayout({ unreadNotifications = 0 }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentSection =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    )?.label || "Operations";

  const handleLogout = async () => {
    await logout();
    showToast("Signed out of Administration Portal.", "info");
    navigate("/admin/login");
  };

  return (
    <div className={`si-admin-shell ${collapsed ? "collapsed" : ""}`}>
      <div className="tricolour-bar" aria-hidden="true" style={{ gridColumn: "1 / -1" }} />

      {mobileOpen && (
        <div
          className="si-admin-drawer-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`si-admin-sidebar ${mobileOpen ? "open" : ""}`} aria-label="Admin Navigation">
        <div className="si-admin-brand-row">
          <Link to="/admin/dashboard" className="si-admin-brand" onClick={() => setMobileOpen(false)}>
            <ShieldCheck size={20} style={{ color: "var(--tricolour-saffron)", flexShrink: 0 }} />
            {!collapsed && (
              <div>
                <strong>SPORTIFY INDIA</strong>
                <small>ADMIN PORTAL</small>
              </div>
            )}
          </Link>
          <button
            type="button"
            className="si-admin-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button
            type="button"
            className="si-admin-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close admin sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="si-admin-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `si-admin-nav-link ${isActive ? "active" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={17} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="si-admin-sidebar-foot">
          <Link to="/" className="si-admin-nav-link" title="Open Customer Storefront">
            <ExternalLink size={16} />
            {!collapsed && <span>Storefront</span>}
          </Link>
          <Link to="/customize/cricket" className="si-admin-nav-link" title="Open 3D Studio">
            <Box size={16} />
            {!collapsed && <span>3D Studio</span>}
          </Link>
          <button type="button" className="si-admin-nav-link si-admin-logout" onClick={handleLogout}>
            <LogOut size={16} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="si-admin-main">
        <header className="si-admin-topbar">
          <div className="si-admin-topbar-left">
            <button
              type="button"
              className="si-icon-btn si-admin-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={18} />
            </button>
            <div className="si-admin-crumb">
              <span>Admin</span>
              <span>/</span>
              <strong>{currentSection}</strong>
            </div>
          </div>

          <div className="si-admin-topbar-right">
            <ThemeToggle />
            <Link
              to="/admin/notifications"
              className="si-icon-btn"
              aria-label="Admin notifications"
            >
              <Bell size={17} />
              {unreadNotifications > 0 && (
                <span className="si-count-dot tabular-nums">{unreadNotifications}</span>
              )}
            </Link>
            <div className="si-admin-user-pill">
              <ShieldCheck size={14} style={{ color: "var(--tricolour-green)" }} />
              <span>{user?.name || "Admin"}</span>
              <small>{user?.role || "admin"}</small>
            </div>
          </div>
        </header>

        <main className="si-admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

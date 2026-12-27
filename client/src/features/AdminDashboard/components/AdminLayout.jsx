import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Bot,
  Box,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Palette,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  UserCog,
  Users,
  Warehouse,
  X
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth, useToast } from "../../../hooks";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { SignOutConfirmModal } from "../../../components/SignOutConfirmModal";
import { useAdminData } from "../context/AdminDataContext";
import "../styles/admin-portal.css";
const NAV_ITEMS = [
  {
    to: "/admin/dashboard",
    labelKey: "admin.overview",
    label: "Overview",
    icon: LayoutDashboard,
    end: true
  },
  {
    to: "/admin/orders",
    labelKey: "admin.orders",
    label: "Orders",
    icon: ShoppingBag
  },
  {
    to: "/admin/users",
    labelKey: "admin.customers",
    label: "Customers",
    icon: Users
  },
  {
    to: "/admin/products",
    labelKey: "admin.products",
    label: "Products",
    icon: Package
  },
  {
    to: "/admin/inventory",
    labelKey: "admin.inventory",
    label: "Inventory",
    icon: Warehouse
  },
  {
    to: "/admin/payments",
    labelKey: "admin.payments",
    label: "Payments",
    icon: CreditCard
  },
  {
    to: "/admin/staff",
    labelKey: "admin.staff",
    label: "Staff",
    icon: UserCog
  },
  {
    to: "/admin/reports",
    labelKey: "admin.reports",
    label: "Reports",
    icon: BarChart3
  },
  {
    to: "/admin/audit-logs",
    labelKey: "admin.auditLogs",
    label: "Audit Log",
    icon: History
  },
  {
    to: "/admin/sports",
    labelKey: "admin.sports",
    label: "Sports",
    icon: Trophy
  },
  {
    to: "/admin/reviews",
    labelKey: "admin.reviews",
    label: "Reviews & Ratings",
    icon: MessageSquare
  },
  {
    to: "/admin/designs",
    labelKey: "admin.designManagement",
    label: "Design Management",
    icon: Palette
  },
  {
    to: "/admin/chatbot",
    labelKey: "admin.chatbot",
    label: "Disek AI",
    icon: Bot
  },
  {
    to: "/admin/notifications",
    labelKey: "admin.notifications",
    label: "Notifications",
    icon: Bell
  },
  {
    to: "/admin/settings",
    labelKey: "admin.settings",
    label: "Settings",
    icon: Settings
  }
];

export function AdminLayout() {
  const {
    unreadNotifications,
    notificationLoading,
    notificationError
  } = useAdminData();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );
  const currentSection = activeNav ? t(activeNav.labelKey, { defaultValue: activeNav.label }) : "Operations";

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleConfirmLogout = async () => {
    setSigningOut(true);
    await logout();
    setSigningOut(false);
    setConfirmOpen(false);
    showToast("Signed out of Administration Portal.", "info");
    navigate("/");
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
                <strong>DISEK INDIA</strong>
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
            const itemLabel = t(item.labelKey, { defaultValue: item.label });
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `si-admin-nav-link ${isActive ? "active" : ""}`}
                title={collapsed ? itemLabel : undefined}
              >
                <Icon size={17} />
                {!collapsed && <span>{itemLabel}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="si-admin-sidebar-foot">
          <Link to="/" className="si-admin-nav-link" title={t("admin.storefront")}>
            <ExternalLink size={16} />
            {!collapsed && <span>{t("admin.storefront")}</span>}
          </Link>
          <Link to="/customize/cricket" className="si-admin-nav-link" title={t("admin.studio3d")}>
            <Box size={16} />
            {!collapsed && <span>{t("admin.studio3d")}</span>}
          </Link>
          <button type="button" className="si-admin-nav-link si-admin-logout" onClick={() => setConfirmOpen(true)}>
            <LogOut size={16} />
            {!collapsed && <span>{t("admin.signOut")}</span>}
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
              style={{ position: "relative" }}
              aria-label={
                notificationError
                  ? "Notifications unavailable"
                  : notificationLoading
                    ? "Loading notifications"
                    : `Notifications: ${unreadNotifications} unread`
              }
              title={
                notificationError
                  ? "Notifications unavailable"
                  : "Notifications"
              }
            >
              <Bell size={19} />

              {!notificationError &&
                !notificationLoading &&
                unreadNotifications > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -5,
                      right: -5,
                      minWidth: 18,
                      height: 18,
                      padding: "0 4px",
                      borderRadius: 20,
                      background: "#dc2626",
                      color: "#fff",
                      fontSize: 10,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {unreadNotifications > 99
                      ? "99+"
                      : unreadNotifications}
                  </span>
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
      <SignOutConfirmModal
        open={confirmOpen}
        busy={signingOut}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

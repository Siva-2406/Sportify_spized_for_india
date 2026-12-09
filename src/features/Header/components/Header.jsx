import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Box,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User
} from "lucide-react";
import { useAuth, useCart, useUserLibrary } from "../../../hooks";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { MobileMenu } from "../../Navigation";
import { LanguageSelector } from "./LanguageSelector";
import "../styles/header.css";

export function Header() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { count: cartCount } = useCart();
  const { wishlist } = useUserLibrary();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const handleSearch = (event) => {
    event.preventDefault();
    const cleaned = query.trim();
    setSearchOpen(false);
    navigate(cleaned ? `/products?q=${encodeURIComponent(cleaned)}` : "/products");
  };

  return (
    <header className="si-header">
      <div className="tricolour-bar" aria-hidden="true" />

      <div className="si-utility-strip">
        <div className="si-container si-utility-inner">
          <span>{t("nav.utilityBanner")}</span>
          <div className="si-utility-links">
            <Link to="/size-guide">{t("nav.sizeGuide")}</Link>
            <span>·</span>
            <Link to="/contact">{t("nav.bulkEnquiry")}</Link>
            <span>·</span>
            <Link to="/admin/login">{t("nav.adminPortal")}</Link>
          </div>
        </div>
      </div>

      <div className="si-header-main">
        <div className="si-container si-header-inner">
          <Link to="/" className="si-brand" aria-label="Sportify India Home">
            <span className="si-brand-emblem" aria-hidden="true">
              <span className="si-emblem-saffron" />
              <span className="si-emblem-white" />
              <span className="si-emblem-green" />
            </span>
            <span className="si-brand-text">
              <strong>SPORTIFY</strong>
              <small>INDIA</small>
            </span>
          </Link>

          <nav className="si-nav" aria-label="Primary">
            <NavLink to="/" end>{t("nav.home")}</NavLink>
            <NavLink to="/sports">{t("nav.sports")}</NavLink>
            <NavLink to="/products">{t("nav.shop")}</NavLink>
            <NavLink to="/customize/cricket" className="si-nav-studio">
              <Box size={14} />
              {t("nav.studio3d")}
            </NavLink>
            <NavLink to="/reviews">{t("nav.reviews")}</NavLink>
            <NavLink to="/how-it-works">{t("nav.howItWorks")}</NavLink>
            <NavLink to="/about">{t("nav.about")}</NavLink>
          </nav>

          <div className="si-header-actions">
            <LanguageSelector compact />
            <span className="si-desktop-only-action">
              <ThemeToggle />
            </span>

            <button
              type="button"
              className="si-icon-btn"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={t("nav.searchButton")}
            >
              <Search size={18} />
            </button>

            <Link to="/wishlist" className="si-icon-btn si-desktop-only-action" aria-label={t("nav.wishlist")}>
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="si-count-dot tabular-nums">{wishlist.length}</span>
              )}
            </Link>

            <Link to="/cart" className="si-icon-btn" aria-label={t("nav.cart")}>
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="si-count-dot tabular-nums">{cartCount}</span>
              )}
            </Link>

            {isAdmin && (
              <Link to="/admin/dashboard" className="si-account-link si-admin-link">
                <ShieldCheck size={16} />
                <span>{t("nav.admin")}</span>
              </Link>
            )}

            <Link to={user ? "/dashboard" : "/login"} className="si-account-link">
              <User size={16} />
              <span>{user ? user.name.split(" ")[0] : t("nav.signIn")}</span>
            </Link>

            <button
              type="button"
              className="si-icon-btn si-menu-toggle"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="si-search-bar">
            <form className="si-container si-search-form" onSubmit={handleSearch}>
              <Search size={16} />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("nav.searchPlaceholder")}
              />
              <button type="submit" className="si-btn si-btn-primary si-btn-sm">
                {t("nav.searchButton")}
              </button>
            </form>
          </div>
        )}
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} user={user} />
    </header>
  );
}

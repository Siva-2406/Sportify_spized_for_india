import { useTranslation } from "react-i18next";
import { LanguageSelector } from "../../Header/components/LanguageSelector";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { ALL_SPORTS } from "../../Sports";
import "../styles/navigation.css";
import { ThemeToggle } from "../../../components/ThemeToggle";
export function MobileMenu({ open, onClose, user }) {
  const { t } = useTranslation();
  if (!open) return null;

  return (
    <div className="si-mobile-drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="si-mobile-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="si-mobile-drawer-head">
          <strong className="font-display">SPORTIFY INDIA</strong>
          <button type="button" onClick={onClose} aria-label={t("common.close")}>
            <X size={20} />
          </button>
        </div>
        <ThemeToggle variant="segmented" />
        <LanguageSelector />
        <nav className="si-mobile-links">
          <Link to="/" onClick={onClose}>{t("nav.home")}</Link>
          <Link to="/sports" onClick={onClose}>{t("nav.all15Sports")}</Link>
          <Link to="/products" onClick={onClose}>{t("nav.shopCatalog")}</Link>
          <Link to="/reviews" onClick={onClose}>{t("nav.reviews")}</Link>
          <Link to="/customize/cricket" onClick={onClose}>{t("nav.studio3d")}</Link>
          <Link to="/how-it-works" onClick={onClose}>{t("nav.howItWorks")}</Link>
          <Link to="/about" onClick={onClose}>{t("nav.about")}</Link>
          <Link to="/contact" onClick={onClose}>{t("nav.teamBulkOrders")}</Link>
          <Link to="/size-guide" onClick={onClose}>{t("nav.sizeGuide")}(cm)</Link>
          <hr />
          {user ? (
            <>
              <Link to="/dashboard" onClick={onClose}>{t("nav.myAccount")} ({user.name})</Link>
              <Link to="/orders" onClick={onClose}>{t("nav.myOrders")}</Link>
              {user.role === "admin" && (
                <Link to="/admin" onClick={onClose}>{t("nav.adminDashboard")}</Link>
              )}
            </>
          ) : (
            <Link to="/login" onClick={onClose}>{t("nav.customerAuth")}</Link>
          )}
        </nav>

        <div className="si-mobile-sports">
          <span>{t("nav.quickSportLinks")}</span>
          <div className="si-mobile-sport-grid">
            {ALL_SPORTS.map((sport) => (
              <Link key={sport.id} to={`/sports/${sport.slug}`} onClick={onClose}>
                {t("sports.names." + sport.slug, { defaultValue: sport.name })}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

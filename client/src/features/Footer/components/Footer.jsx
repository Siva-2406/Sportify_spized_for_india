import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BRAND } from "../../../constants/brand";
import { ALL_SPORTS } from "../../Sports";
import { SUPPORTED_LANGUAGES, normalizeLanguageCode } from "../../../i18n";
import { useAuth } from "../../../hooks";
import "../styles/footer.css";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { t, i18n } = useTranslation();
  const { user, updatePreferredLanguage } = useAuth();
  const currentLang = normalizeLanguageCode(i18n.resolvedLanguage || i18n.language);
  const firstColumnSports = ALL_SPORTS.slice(0, 8);
  const secondColumnSports = ALL_SPORTS.slice(8);

  const handleSelectLanguage = (code) => {
    i18n.changeLanguage(code);
    if (user && typeof updatePreferredLanguage === "function") {
      updatePreferredLanguage(code).catch(() => {});
    }
  };

  return (
    <footer className="si-footer">
      <div className="tricolour-bar" aria-hidden="true" />
      <div className="si-container si-footer-grid">
        <div className="si-footer-brand">
          <strong className="font-display">DISEK</strong>
          <p>{t("hero.title")}</p>
          <p className="si-footer-note">{t("footer.taglineNote")}</p>
          <div className="si-footer-lang" role="group" aria-label={t("nav.languageLabel")}>
            <span>{t("footer.languagesHeading")}</span>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={currentLang === lang.code ? "active" : ""}
                onClick={() => handleSelectLanguage(lang.code)}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: currentLang === lang.code ? "#FFFFFF" : "rgba(255,255,255,0.7)",
                  fontWeight: currentLang === lang.code ? 700 : 400,
                  textDecoration: currentLang === lang.code ? "underline" : "none",
                  cursor: "pointer",
                  fontSize: "inherit",
                  fontFamily: "inherit"
                }}
              >
                {lang.code === "en"
                  ? "English"
                  : `${lang.nativeName} (${lang.englishName})`}
              </button>
            ))}
          </div>
        </div>

        <div className="si-footer-col">
          <h3>{t("footer.sportsCol1")}</h3>
          <ul>
            {firstColumnSports.map((sport) => (
              <li key={sport.id}>
                <Link to={`/sports/${sport.slug}`}>
                  {t(`sports.names.${sport.slug}`, { defaultValue: sport.name })}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="si-footer-col">
          <h3>{t("footer.sportsCol2")}</h3>
          <ul>
            {secondColumnSports.map((sport) => (
              <li key={sport.id}>
                <Link to={`/sports/${sport.slug}`}>
                  {t(`sports.names.${sport.slug}`, { defaultValue: sport.name })}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/sports">{t("footer.viewAllSports")}</Link>
            </li>
          </ul>
        </div>

        <div className="si-footer-col">
          <h3>{t("footer.platformHelp")}</h3>
          <ul>
            <li><Link to="/customize/cricket">{t("nav.studio3d")}</Link></li>
            <li><Link to="/products">{t("nav.shopCatalog")}</Link></li>
            <li><Link to="/reviews">{t("nav.reviews", { defaultValue: "Reviews" })}</Link></li>
            <li><Link to="/faq">Frequently Asked Questions</Link></li>
            <li><Link to="/how-it-works">{t("nav.howItWorks")}</Link></li>
            <li><Link to="/size-guide">{t("nav.sizeGuide")}</Link></li>
            <li><Link to="/contact">{t("nav.bulkEnquiry")}</Link></li>
          </ul>
        </div>

        <div className="si-footer-col">
          <h3>{t("footer.companyPolicies")}</h3>
          <ul>
            <li><Link to="/about">{t("nav.about")}</Link></li>
            <li><Link to="/shipping-returns">Shipping & Returns</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms & Conditions</Link></li>
            <li><span>{BRAND.supportEmail}</span></li>
            <li><span>{BRAND.supportCity}</span></li>
          </ul>
        </div>
      </div>

      <div className="si-footer-bottom">
        <div className="si-container si-footer-bottom-inner">
          <span>© {CURRENT_YEAR} {BRAND.name}.</span>
          <span>{t("footer.footerBottomNote")}</span>
        </div>
      </div>
    </footer>
  );
}

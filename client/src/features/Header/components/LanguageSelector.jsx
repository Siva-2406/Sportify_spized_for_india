import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES, normalizeLanguageCode } from "../../../i18n";
import { useAuth } from "../../../hooks";

export function LanguageSelector({ compact = false, className = "" }) {
  const { i18n, t } = useTranslation();
  const { user, updatePreferredLanguage } = useAuth();
  const currentCode = normalizeLanguageCode(i18n.resolvedLanguage || i18n.language);

  const handleChange = (event) => {
    const nextCode = normalizeLanguageCode(event.target.value);
    i18n.changeLanguage(nextCode);
    if (user && typeof updatePreferredLanguage === "function") {
      updatePreferredLanguage(nextCode).catch(() => {});
    }
  };

  return (
    <div className={`si-lang-wrap ${compact ? "is-compact" : ""} ${className}`.trim()}>
      <Globe size={15} className="si-lang-icon" aria-hidden="true" />
      <select
        aria-label={t("nav.languageLabel")}
        className="si-lang-select"
        value={currentCode}
        onChange={handleChange}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.code === "en"
              ? "English"
              : `${lang.nativeName} (${lang.englishName})`}
          </option>
        ))}
      </select>
    </div>
  );
}

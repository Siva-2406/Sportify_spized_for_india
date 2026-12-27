import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES, normalizeLanguageCode } from "../../../i18n";
import { useAuth } from "../../../hooks";

export function LanguageSelector({ compact = false, className = "" }) {
  const { i18n, t } = useTranslation();
  const { user, updatePreferredLanguage } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const currentCode = normalizeLanguageCode(i18n.resolvedLanguage || i18n.language);
  const activeLang =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === currentCode) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleSelect = (code) => {
    const nextCode = normalizeLanguageCode(code);
    i18n.changeLanguage(nextCode);
    setOpen(false);
    if (user && typeof updatePreferredLanguage === "function") {
      updatePreferredLanguage(nextCode).catch(() => {});
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`si-lang-dropdown ${compact ? "is-compact" : ""} ${open ? "is-open" : ""} ${className}`.trim()}
    >
      <button
        type="button"
        className="si-lang-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("nav.languageLabel")}
        title={`Language: ${activeLang.englishName} (${activeLang.nativeName}) — click to change`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Globe size={14} className="si-lang-icon" aria-hidden="true" />
        <span className="si-lang-code">{activeLang.code.toUpperCase()}</span>
        {!compact && <span className="si-lang-label">{activeLang.nativeName}</span>}
        <ChevronDown size={13} className="si-lang-chevron" aria-hidden="true" />
      </button>

      {open && (
        <ul className="si-lang-menu" role="listbox" aria-label={t("nav.languageLabel")}>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const selected = lang.code === currentCode;
            return (
              <li key={lang.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className={`si-lang-option ${selected ? "selected" : ""}`}
                  onClick={() => handleSelect(lang.code)}
                >
                  <span className="si-lang-option-badge">{lang.code.toUpperCase()}</span>
                  <span className="si-lang-option-names">
                    <strong>{lang.nativeName}</strong>
                    {lang.code !== "en" && <small>{lang.englishName}</small>}
                  </span>
                  {selected && <Check size={14} className="si-lang-check" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

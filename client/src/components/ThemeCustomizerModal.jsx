import { useEffect } from "react";
import { Check, Monitor, Moon, Palette, Sun, X } from "lucide-react";
import { WEBSITE_THEMES } from "../context/themeConfig";
import { useTheme, useToast } from "../hooks";
import { soundManager } from "../services/sound/SoundManager";
import "./theme-customizer.css";

function MiniPreviewBox({ palette, modeLabel }) {
  return (
    <div
      className="dk-tp-box"
      style={{
        background: palette.bg,
        borderColor: palette.border
      }}
      aria-label={`${modeLabel} preview`}
    >
      <div className="dk-tp-bar" style={{ background: palette.accent }} />
      <div className="dk-tp-head">
        <span className="dk-tp-dot" style={{ background: palette.primary }} />
        <span className="dk-tp-line" style={{ background: palette.primary, width: "50%" }} />
      </div>
      <div className="dk-tp-card" style={{ background: palette.surface, borderColor: palette.border }}>
        <span className="dk-tp-line" style={{ background: palette.textSecondary, width: "78%" }} />
        <span className="dk-tp-pill" style={{ background: palette.accent, color: palette.accentInk }} />
      </div>
      <span className="dk-tp-mode-tag" style={{ color: palette.textSecondary }}>
        {modeLabel}
      </span>
    </div>
  );
}

export function ThemeCustomizerModal({ open, onClose, isAuthenticated = false }) {
  const { colorTheme, themeMode, saveState, saveAccountTheme } = useTheme();
  const { showToast } = useToast();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSelectTheme = async (themeId) => {
    soundManager.play("buttonClick");
    const result = await saveAccountTheme({
      selectedTheme: themeId,
      appearanceMode: themeMode,
      persistRemote: isAuthenticated
    });
    const meta = WEBSITE_THEMES.find((t) => t.id === themeId);
    if (result.savedToAccount) {
      showToast(`Theme switched to ${meta?.name || themeId} & saved to your account.`, "success");
    } else if (isAuthenticated) {
      showToast(`Theme applied locally (${meta?.name || themeId}). Could not sync to server right now.`, "info");
    } else {
      showToast(`Theme switched to ${meta?.name || themeId}.`, "success");
    }
  };

  const handleSelectMode = async (mode) => {
    soundManager.play("buttonClick");
    const result = await saveAccountTheme({
      selectedTheme: colorTheme,
      appearanceMode: mode,
      persistRemote: isAuthenticated
    });
    if (result.savedToAccount) {
      showToast(`Appearance set to ${mode} mode & saved.`, "success");
    }
  };

  const appearanceOptions = [
    { id: "light", label: "Light Mode", icon: Sun },
    { id: "dark", label: "Dark Mode", icon: Moon },
    { id: "system", label: "System Default", icon: Monitor }
  ];

  return (
    <div
      className="dk-tc-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dk-tc-title"
      onClick={onClose}
    >
      <div className="dk-tc-modal si-card" onClick={(e) => e.stopPropagation()}>
        <div className="dk-tc-top-bar" aria-hidden="true" />
        <header className="dk-tc-head">
          <div>
            <span className="si-kicker" style={{ marginBottom: 4 }}>
              <Palette size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />
              Personalize Your DISEK Experience
            </span>
            <h2 id="dk-tc-title">Customize Website Theme</h2>
            <p>
              Instantly updates the entire website, menus, checkout, and 3D Studio controls.
              Actual 3D garment colours always stay independent.
            </p>
          </div>
          <button type="button" className="si-icon-btn" onClick={onClose} aria-label="Close theme customizer">
            <X size={18} />
          </button>
        </header>

        <div className="dk-tc-mode-bar">
          <span className="dk-tc-mode-label">Appearance Mode</span>
          <div className="dk-tc-segmented" role="group" aria-label="Appearance mode">
            {appearanceOptions.map((opt) => {
              const Icon = opt.icon;
              const active = themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  className={active ? "active" : ""}
                  onClick={() => handleSelectMode(opt.id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dk-tc-grid">
          {WEBSITE_THEMES.map((theme) => {
            const selected = colorTheme === theme.id;
            return (
              <article
                key={theme.id}
                className={`dk-tc-card ${selected ? "is-selected" : ""}`}
                onClick={() => handleSelectTheme(theme.id)}
              >
                <div className="dk-tc-card-head">
                  <div>
                    <h3>{theme.name}</h3>
                    <span className="dk-tc-short">{theme.shortLabel}</span>
                  </div>
                  {selected && (
                    <span className="dk-tc-selected-badge">
                      <Check size={12} aria-hidden="true" /> Selected
                    </span>
                  )}
                </div>

                <div className="dk-tc-previews">
                  <MiniPreviewBox palette={theme.light} modeLabel="Light" />
                  <MiniPreviewBox palette={theme.dark} modeLabel="Dark" />
                </div>

                <p className="dk-tc-desc">{theme.description}</p>

                <div className="dk-tc-meta-row">
                  <div className="dk-tc-swatches" aria-label={`${theme.name} colour swatches`}>
                    {theme.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="dk-tc-swatch"
                        style={{ background: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className={`si-btn si-btn-sm ${selected ? "si-btn-primary" : "si-btn-outline"}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectTheme(theme.id);
                    }}
                  >
                    {selected ? "Active Theme" : "Select Theme"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <footer className="dk-tc-foot">
          <span className="dk-tc-status">
            {saveState === "saving"
              ? "Saving preference to your account..."
              : saveState === "saved"
                ? "✓ Saved to your DISEK account"
                : saveState === "local-only"
                  ? "Applied locally in this browser (syncs once signed in / online)."
                  : "Changes apply immediately — no page reload required."}
          </span>
          <button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={onClose}>
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}

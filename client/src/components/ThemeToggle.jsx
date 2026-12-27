import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks";

export function ThemeToggle({ variant = "cycle", className = "" }) {
  const { themeMode, resolvedTheme, setThemeMode, cycleTheme } = useTheme();

  if (variant === "segmented") {
    const options = [
      { id: "light", label: "Light", icon: Sun },
      { id: "dark", label: "Dark", icon: Moon },
      { id: "system", label: "System", icon: Monitor }
    ];
    return (
      <div
        className={`si-theme-segmented ${className}`}
        role="group"
        aria-label="Appearance theme mode"
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = themeMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setThemeMode(opt.id)}
              className={`si-theme-seg-btn ${active ? "active" : ""}`}
              aria-pressed={active}
            >
              <Icon size={14} />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const nextLabel =
    themeMode === "light"
      ? "Dark"
      : themeMode === "dark"
        ? "System"
        : "Light";

  const label =
    themeMode === "system"
      ? `Appearance: System (${resolvedTheme})`
      : themeMode === "dark"
        ? "Appearance: Dark"
        : "Appearance: Light";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className={`si-icon-btn si-theme-toggle-btn ${className}`}
      aria-label={`${label}. Click to switch to ${nextLabel}`}
      title={`${label} — click to switch to ${nextLabel}`}
      data-testid="theme-toggle-btn"
    >
      {themeMode === "system" ? (
        <Monitor size={17} />
      ) : resolvedTheme === "dark" ? (
        <Moon size={17} />
      ) : (
        <Sun size={17} />
      )}
    </button>
  );
}

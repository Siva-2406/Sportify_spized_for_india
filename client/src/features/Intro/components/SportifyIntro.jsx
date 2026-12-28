import { useCallback, useEffect, useState } from "react";
import { SkipForward } from "lucide-react";
import "../styles/intro.css";

const SESSION_KEY = "disek_intro_seen_v2";
const LETTERS = ["D", "i", "S", "E", "K"];
const STREAK_LINES = [
  { top: "14%", delay: "0s" },
  { top: "28%", delay: "1.3s" },
  { top: "66%", delay: "0.6s" },
  { top: "78%", delay: "1.8s" },
  { top: "90%", delay: "0.9s" }
];

function shouldBypassIntro() {
  if (typeof window === "undefined") return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") return true;
    if (params.get("replayIntro") === "1") return false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      return true;
    }
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function SportifyIntro({ onComplete }) {
  const [visible, setVisible] = useState(() => !shouldBypassIntro());
  const [fadingOut, setFadingOut] = useState(false);

  const finishIntro = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
    setVisible(false);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return undefined;
    }

    // Match the exact supplied HTML intro cadence (5.6s showcase + 0.8s smooth fade out)
    const fadeTimer = window.setTimeout(() => setFadingOut(true), 5600);
    const endTimer = window.setTimeout(() => finishIntro(), 6400);

    const onKeyDown = (event) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        finishIntro();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, finishIntro, onComplete]);

  if (!visible) return null;

  return (
    <div
      id="disek-intro"
      className={`dk-intro-overlay ${fadingOut ? "is-exiting" : ""}`}
      data-testid="sportify-intro"
      role="dialog"
      aria-modal="true"
      aria-label="DiSEK opening animation"
      onClick={finishIntro}
    >
      <div className="dk-intro-logo" role="img" aria-label="DiSEK">
        {LETTERS.map((char, i) => (
          <b key={`${char}-${i}`} style={{ "--i": i }}>
            {char}
          </b>
        ))}
      </div>

      <p className="dk-intro-tagline">Design your sportswear in 3D</p>

      {STREAK_LINES.map((line) => (
        <i
          key={line.top}
          className="dk-intro-streak"
          aria-hidden="true"
          style={{ top: line.top, "--d": line.delay }}
        />
      ))}

      <button
        type="button"
        className="dk-intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          finishIntro();
        }}
        aria-label="Skip opening animation"
      >
        <span>Skip Intro</span>
        <SkipForward size={14} />
      </button>

      <span className="dk-intro-hint" aria-hidden="true">
        Click anywhere to enter
      </span>
    </div>
  );
}

/**
 * DISEK SoundManager — Lightweight Web Audio API synthesizer.
 * - Default: OFF until the user explicitly enables sound.
 * - Zero external audio files required (instant, 0 KB network cost).
 * - Deduplicates rapid double-clicks per sound key.
 * - Safe against browser autoplay restrictions & unavailable AudioContext.
 */

const STORAGE_KEY = "disek-sound-enabled";
const EVENT_NAME = "disek-sound-pref-change";

class SoundManager {
  constructor() {
    this.ctx = null;
    this.lastPlayed = new Map();
    this.enabled = this._readPref();
  }

  _readPref() {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  isEnabled() {
    return this.enabled;
  }

  setEnabled(next) {
    const clean = Boolean(next);
    this.enabled = clean;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(clean));
      } catch {
        // Ignore storage errors
      }
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { enabled: clean } }));
    }
    if (clean) {
      // Unlock audio context on explicit user gesture & play subtle confirmation click
      this._ensureContext();
      this._synthButtonClick();
    }
    return clean;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  onPreferenceChange(handler) {
    if (typeof window === "undefined") return () => {};
    const listener = (e) => handler(Boolean(e?.detail?.enabled));
    window.addEventListener(EVENT_NAME, listener);
    return () => window.removeEventListener(EVENT_NAME, listener);
  }

  _ensureContext() {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(ctx, { freq, endFreq = null, type = "sine", start = 0, duration = 0.2, gain = 0.08 }) {
    const now = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _synthButtonClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    this._tone(ctx, { freq: 680, endFreq: 420, type: "triangle", start: 0, duration: 0.06, gain: 0.045 });
  }

  play(key) {
    if (!this.enabled) return false;
    const now = Date.now();
    const cooldown = key === "orderSuccess" ? 1600 : 220;
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < cooldown) return false;

    const ctx = this._ensureContext();
    if (!ctx) return false;

    this.lastPlayed.set(key, now);

    try {
      switch (key) {
        case "addToCart":
          // Crisp two-note shopping chime (~0.35s)
          this._tone(ctx, { freq: 523.25, type: "sine", start: 0, duration: 0.16, gain: 0.075 });
          this._tone(ctx, { freq: 783.99, type: "triangle", start: 0.08, duration: 0.28, gain: 0.065 });
          break;

        case "orderSuccess":
          // Warm premium confirmation chord + sparkle (~1.3s)
          this._tone(ctx, { freq: 523.25, type: "sine", start: 0, duration: 0.4, gain: 0.07 });
          this._tone(ctx, { freq: 659.25, type: "sine", start: 0.11, duration: 0.48, gain: 0.07 });
          this._tone(ctx, { freq: 783.99, type: "triangle", start: 0.22, duration: 0.56, gain: 0.065 });
          this._tone(ctx, { freq: 1046.5, type: "sine", start: 0.34, duration: 0.85, gain: 0.075 });
          this._tone(ctx, { freq: 1567.98, type: "sine", start: 0.5, duration: 0.6, gain: 0.03 });
          break;

        case "logout":
          // Soft closing exit fade (~0.45s)
          this._tone(ctx, { freq: 392.0, type: "sine", start: 0, duration: 0.22, gain: 0.055 });
          this._tone(ctx, { freq: 261.63, type: "sine", start: 0.14, duration: 0.32, gain: 0.045 });
          break;

        case "removeFromCart":
          // Subtle descending tone (~0.25s)
          this._tone(ctx, { freq: 440, endFreq: 260, type: "triangle", start: 0, duration: 0.24, gain: 0.055 });
          break;

        case "wishlistAdd":
          // Bright heart sparkle (~0.35s)
          this._tone(ctx, { freq: 783.99, type: "sine", start: 0, duration: 0.18, gain: 0.055 });
          this._tone(ctx, { freq: 987.77, type: "sine", start: 0.09, duration: 0.26, gain: 0.05 });
          break;

        case "wishlistRemove":
          // Soft reverse tone (~0.22s)
          this._tone(ctx, { freq: 493.88, endFreq: 349.23, type: "sine", start: 0, duration: 0.22, gain: 0.045 });
          break;

        case "buttonClick":
          this._synthButtonClick();
          break;

        case "error":
          // Gentle muted double alert (~0.34s)
          this._tone(ctx, { freq: 220, type: "triangle", start: 0, duration: 0.14, gain: 0.06 });
          this._tone(ctx, { freq: 185, type: "triangle", start: 0.16, duration: 0.18, gain: 0.055 });
          break;

        case "saveDesign":
          // Short digital confirmation ping (~0.32s)
          this._tone(ctx, { freq: 698.46, type: "sine", start: 0, duration: 0.15, gain: 0.06 });
          this._tone(ctx, { freq: 880.0, type: "triangle", start: 0.08, duration: 0.24, gain: 0.055 });
          break;

        default:
          return false;
      }
      return true;
    } catch {
      return false;
    }
  }
}

export const soundManager = new SoundManager();

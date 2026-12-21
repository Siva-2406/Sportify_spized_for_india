import { useEffect, useState } from "react";
import { Layers, Loader2, RefreshCw } from "lucide-react";

const STUDIO_TIPS = [
  "Drag to rotate 360° and pinch or scroll to zoom in on fabric details.",
  "Use Undo/Redo at the top bar to compare colour and pattern ideas.",
  "Patterns render directly onto the garment UV map for crisp previews."
];

function getLoadStageLabel(progress: number) {
  if (progress < 35) return "Loading garment geometry...";
  if (progress < 80) return "Preparing fabric surfaces...";
  return "Almost ready...";
}

interface GlbLoadingOverlayProps {
  isLoading: boolean;
  progress: number;
  onRetry: () => void;
  onSwitchTo2D?: () => void;
}

/**
 * Anti-flicker 3D garment loader:
 * - Waits 150ms before appearing (avoids flash on cached GLBs)
 * - Stays visible at least 400ms once shown (smooth perceived transition)
 * - Flags slow connections after 12s with Retry & 2D fallback actions
 * - Uses real loader progress (no fake percentages) & respects prefers-reduced-motion
 */
export function GlbLoadingOverlay({
  isLoading,
  progress,
  onRetry,
  onSwitchTo2D
}: GlbLoadingOverlayProps) {
  const [visible, setVisible] = useState(false);
  const [shownAt, setShownAt] = useState(0);
  const [slowWarning, setSlowWarning] = useState(false);
  const [tipIndex] = useState(() => Math.floor(Date.now() / 10000) % STUDIO_TIPS.length);

  useEffect(() => {
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let slowTimer: ReturnType<typeof setTimeout> | undefined;

    if (isLoading) {
      showTimer = setTimeout(() => {
        setVisible(true);
        setShownAt(Date.now());
      }, 150);
      slowTimer = setTimeout(() => {
        setSlowWarning(true);
      }, 12000);
    } else {
      setSlowWarning(false);
      const elapsed = shownAt ? Date.now() - shownAt : 400;
      const remaining = Math.max(0, 400 - elapsed);
      hideTimer = setTimeout(() => {
        setVisible(false);
        setShownAt(0);
      }, remaining);
    }

    return () => {
      if (showTimer) clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (slowTimer) clearTimeout(slowTimer);
    };
  }, [isLoading, shownAt]);

  if (!visible) return null;

  return (
    <div
      className="cust-glb-overlay"
      role="status"
      aria-live="polite"
      style={{ transition: "opacity 200ms ease" }}
    >
      <div className="cust-glb-status-card">
        <Loader2 size={24} className="cust-spin-icon" aria-hidden="true" />
        <strong>{slowWarning ? "Taking longer than usual" : "Loading 3D Garment"}</strong>
        <span>
          {getLoadStageLabel(progress)} ({Math.max(0, Math.min(100, Math.round(progress)))}%)
        </span>
        <div
          className="cust-glb-progress-track"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="cust-glb-progress-fill"
            style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
          />
        </div>
        <p style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
          {STUDIO_TIPS[tipIndex]}
        </p>
        {slowWarning && (
          <div className="cust-glb-error-actions" style={{ marginTop: 8 }}>
            <button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={onRetry}>
              <RefreshCw size={14} aria-hidden="true" /> Retry
            </button>
            {onSwitchTo2D && (
              <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={onSwitchTo2D}>
                <Layers size={14} aria-hidden="true" /> Use 2D Customizer
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

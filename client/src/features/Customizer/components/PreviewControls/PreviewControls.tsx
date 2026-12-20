import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Sun,
  Layers,
  RefreshCw,
  ZoomIn,
  ZoomOut
} from "lucide-react";

const VIEWS = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "angle", label: "3/4 View" }
];

interface PreviewControlsProps {
  cameraView: string;
  onSelectView: (view: string) => void;
  onResetView: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  viewMode: "3d" | "2d";
  onToggleViewMode: (mode: "3d" | "2d") => void;
  lightingPreset: "studio" | "stadium" | "daylight";
  onChangeLighting: (preset: "studio" | "stadium" | "daylight") => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function PreviewControls({
  cameraView,
  onSelectView,
  onResetView,
  onZoomIn,
  onZoomOut,
  viewMode,
  onToggleViewMode,
  lightingPreset,
  onChangeLighting,
  autoRotate,
  onToggleAutoRotate,
  isFullscreen,
  onToggleFullscreen
}: PreviewControlsProps) {
  return (
    <div className="cust-viewport-toolbar">
      <div className="cust-view-group" role="group" aria-label="Camera views">
        {VIEWS.map((view) => (
          <button
            key={view.id}
            type="button"
            className={`cust-vbtn ${cameraView === view.id ? "active" : ""}`}
            onClick={() => onSelectView(view.id)}
          >
            {view.label}
          </button>
        ))}
        <button
          type="button"
          className="cust-vbtn"
          title="Reset camera"
          onClick={onResetView}
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <div className="cust-view-group">
        {onZoomIn && (
          <button
            type="button"
            className="cust-vbtn"
            aria-label="Zoom in"
            title="Zoom in"
            onClick={onZoomIn}
          >
            <ZoomIn size={14} />
          </button>
        )}
        {onZoomOut && (
          <button
            type="button"
            className="cust-vbtn"
            aria-label="Zoom out"
            title="Zoom out"
            onClick={onZoomOut}
          >
            <ZoomOut size={14} />
          </button>
        )}

        <button
          type="button"
          className={`cust-vbtn ${viewMode === "3d" ? "active" : ""}`}
          onClick={() => onToggleViewMode(viewMode === "3d" ? "2d" : "3d")}
        >
          <Layers size={14} />
          {viewMode === "3d" ? "3D View" : "2D Blueprint"}
        </button>

        <button
          type="button"
          className={`cust-vbtn ${autoRotate ? "active" : ""}`}
          onClick={onToggleAutoRotate}
        >
          <RefreshCw size={14} />
          Spin
        </button>

        <button
          type="button"
          className="cust-vbtn"
          title="Switch studio lighting"
          onClick={() => {
            const next =
              lightingPreset === "studio"
                ? "stadium"
                : lightingPreset === "stadium"
                  ? "daylight"
                  : "studio";
            onChangeLighting(next);
          }}
        >
          <Sun size={14} />
          {lightingPreset === "studio"
            ? "Studio"
            : lightingPreset === "stadium"
              ? "Stadium"
              : "Daylight"}
        </button>

        <button
          type="button"
          className="cust-vbtn"
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          onClick={onToggleFullscreen}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </div>
  );
}

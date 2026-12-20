import { useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  Upload,
  Trash2,
  Lock,
  Unlock,
  Copy,
  ArrowUp,
  ArrowDown,
  RotateCcw
} from "lucide-react";
import { validateUploadedArtwork } from "../../engine/ModelValidator";
import type { LogoLayer, LogoPlacementSlot } from "../../types/garment.types";

interface SlotPreset {
  id: string;
  label: string;
  placement: LogoPlacementSlot;
  x: number;
  y: number;
  scale: number;
}

const UPPER_LOGO_SLOTS: SlotPreset[] = [
  { id: "front-chest-left", label: "Left Chest Crest", placement: "front", x: 66, y: 24, scale: 0.8 },
  { id: "front-center", label: "Front Center Sponsor", placement: "front", x: 50, y: 46, scale: 0.95 },
  { id: "back-collar", label: "Back Upper Emblem", placement: "back", x: 50, y: 15, scale: 0.72 },
  { id: "back-lower", label: "Back Lower Sponsor", placement: "back", x: 50, y: 78, scale: 0.9 },
  { id: "left-sleeve", label: "Left Sleeve Patch", placement: "leftSleeve", x: 50, y: 46, scale: 0.85 },
  { id: "right-sleeve", label: "Right Sleeve Patch", placement: "rightSleeve", x: 50, y: 46, scale: 0.85 }
];

const BOTTOMS_LOGO_SLOTS: SlotPreset[] = [
  { id: "thigh-front", label: "Right Thigh Emblem", placement: "front", x: 50, y: 42, scale: 0.85 }
];

interface LogoUploaderProps {
  logos: LogoLayer[];
  isBottomGarment?: boolean;
  isSleeveless?: boolean;
  onAddLogo: (logo: LogoLayer) => void;
  onUpdateLogo: (id: string, patch: Partial<LogoLayer>) => void;
  onRemoveLogo: (id: string) => void;
  onDuplicateLogo: (id: string) => void;
  onMoveLayer: (id: string, dir: "up" | "down") => void;
  onFocusView?: (view: string) => void;
}

export function LogoUploader({
  logos = [],
  isBottomGarment = false,
  isSleeveless = false,
  onAddLogo,
  onUpdateLogo,
  onRemoveLogo,
  onDuplicateLogo,
  onMoveLayer,
  onFocusView
}: LogoUploaderProps) {
  const availableSlots = isBottomGarment
    ? BOTTOMS_LOGO_SLOTS
    : isSleeveless
      ? UPPER_LOGO_SLOTS.filter((s) => s.placement !== "leftSleeve" && s.placement !== "rightSleeve")
      : UPPER_LOGO_SLOTS;

  const [slotId, setSlotId] = useState(availableSlots[0].id);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const focusCameraForPlacement = (placement: LogoPlacementSlot) => {
    if (placement === "leftSleeve") onFocusView?.("left");
    else if (placement === "rightSleeve") onFocusView?.("right");
    else if (placement === "back") onFocusView?.("back");
    else onFocusView?.("front");
  };

  function processFile(file: File | null | undefined) {
    setError("");
    if (!file) return;

    const isSvg =
      file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");

    const slot = availableSlots.find((s) => s.id === slotId) || availableSlots[0];
    const makeId = () =>
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `logo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (isSvg) {
      const textReader = new FileReader();
      textReader.onload = () => {
        const rawSvg = String(textReader.result || "");
        const check = validateUploadedArtwork(file, rawSvg);
        if (!check.valid || !check.sanitizedSvgDataUrl) {
          setError(check.error || "Invalid SVG file.");
          return;
        }
        onAddLogo({
          id: makeId(),
          name: file.name,
          slotId: slot.id,
          slotLabel: slot.label,
          placement: slot.placement,
          x: slot.x,
          y: slot.y,
          scale: slot.scale,
          rotation: 0,
          opacity: 1,
          locked: false,
          mimeType: "image/svg+xml",
          dataUrl: check.sanitizedSvgDataUrl
        });
        focusCameraForPlacement(slot.placement);
      };
      textReader.onerror = () => setError("Unable to read SVG file.");
      textReader.readAsText(file);
      return;
    }

    const check = validateUploadedArtwork(file);
    if (!check.valid) {
      setError(check.error || "Unsupported image format.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onAddLogo({
        id: makeId(),
        name: file.name,
        slotId: slot.id,
        slotLabel: slot.label,
        placement: slot.placement,
        x: slot.x,
        y: slot.y,
        scale: slot.scale,
        rotation: 0,
        opacity: 1,
        locked: false,
        mimeType: file.type,
        dataUrl: String(reader.result || "")
      });
      focusCameraForPlacement(slot.placement);
    };
    reader.onerror = () => setError("Unable to read image file.");
    reader.readAsDataURL(file);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    processFile(file);
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  }

  return (
    <div className="cust-panel-stack">
      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-logo-slot">
          Logo Placement Zone
        </label>
        <select
          id="cust-logo-slot"
          className="cust-select"
          value={slotId}
          onChange={(e) => setSlotId(e.target.value)}
        >
          {availableSlots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.label}
            </option>
          ))}
        </select>
      </div>

      <label
        className={`cust-upload-box ${isDragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <Upload size={20} />
        <span>Drag & drop or click to upload Team / Sponsor Logo</span>
        <small>PNG, JPG, WebP or sanitized SVG · Max 2 MB</small>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
          onChange={handleFileChange}
        />
      </label>

      {error && <p className="cust-error-msg" role="alert">{error}</p>}

      {logos.length > 0 && (
        <div className="cust-logo-list">
          {logos.map((logo, idx) => {
            const locked = Boolean(logo.locked);
            const preset = availableSlots.find((s) => s.id === logo.slotId) || availableSlots[0];
            return (
              <div key={logo.id} className={`cust-logo-card ${locked ? "locked" : ""}`}>
                <div className="cust-logo-head">
                  <img
                    src={logo.dataUrl}
                    alt={logo.name}
                    className="cust-logo-thumb"
                  />
                  <div className="cust-logo-meta">
                    <strong>{logo.slotLabel}</strong>
                    <small>{logo.name}</small>
                  </div>
                  <div className="cust-logo-actions">
                    <button
                      type="button"
                      aria-label={locked ? `Unlock ${logo.name}` : `Lock ${logo.name}`}
                      title={locked ? "Unlock layer" : "Lock layer"}
                      className="cust-icon-btn"
                      onClick={() => onUpdateLogo(logo.id, { locked: !locked })}
                    >
                      {locked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Duplicate ${logo.name}`}
                      title="Duplicate layer"
                      className="cust-icon-btn"
                      onClick={() => onDuplicateLogo(logo.id)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${logo.name}`}
                      title="Delete layer"
                      disabled={locked}
                      className="cust-icon-danger"
                      onClick={() => onRemoveLogo(logo.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cust-layer-order-row">
                  <button
                    type="button"
                    className="cust-mini-btn"
                    disabled={locked || idx === logos.length - 1}
                    onClick={() => onMoveLayer(logo.id, "up")}
                  >
                    <ArrowUp size={12} /> Bring Forward
                  </button>
                  <button
                    type="button"
                    className="cust-mini-btn"
                    disabled={locked || idx === 0}
                    onClick={() => onMoveLayer(logo.id, "down")}
                  >
                    <ArrowDown size={12} /> Send Back
                  </button>
                  <button
                    type="button"
                    className="cust-mini-btn"
                    disabled={locked}
                    onClick={() =>
                      onUpdateLogo(logo.id, {
                        x: preset.x,
                        y: preset.y,
                        scale: preset.scale,
                        rotation: 0,
                        opacity: 1
                      })
                    }
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                </div>

                <div className="cust-slider-group">
                  <label>
                    <span>Size ({Math.round(logo.scale * 100)}%)</span>
                    <input
                      type="range"
                      min="0.3"
                      max="1.8"
                      step="0.05"
                      disabled={locked}
                      value={logo.scale}
                      onChange={(e) => onUpdateLogo(logo.id, { scale: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <span>Horizontal ({logo.x}%)</span>
                    <input
                      type="range"
                      min="14"
                      max="86"
                      step="1"
                      disabled={locked}
                      value={logo.x}
                      onChange={(e) => onUpdateLogo(logo.id, { x: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <span>Vertical ({logo.y}%)</span>
                    <input
                      type="range"
                      min="12"
                      max="88"
                      step="1"
                      disabled={locked}
                      value={logo.y}
                      onChange={(e) => onUpdateLogo(logo.id, { y: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <span>Rotation ({logo.rotation}°)</span>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      step="1"
                      disabled={locked}
                      value={logo.rotation}
                      onChange={(e) => onUpdateLogo(logo.id, { rotation: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <span>Opacity ({Math.round((logo.opacity ?? 1) * 100)}%)</span>
                    <input
                      type="range"
                      min="0.25"
                      max="1"
                      step="0.05"
                      disabled={locked}
                      value={logo.opacity ?? 1}
                      onChange={(e) => onUpdateLogo(logo.id, { opacity: Number(e.target.value) })}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

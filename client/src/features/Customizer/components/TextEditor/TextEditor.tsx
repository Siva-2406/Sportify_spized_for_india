import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { DEFAULT_TEXT_PLACEMENT } from "../../store/customizerStore";
import type { TextConfig, TextPlacementOffset } from "../../types/garment.types";

const FONTS = [
  { label: "Athletic Condensed", value: "Barlow Condensed, sans-serif" },
  { label: "Modern Geometric", value: "Plus Jakarta Sans, sans-serif" },
  { label: "Impact Block", value: "Impact, Arial Black, sans-serif" },
  { label: "Technical Mono", value: "JetBrains Mono, monospace" }
];

interface TextEditorProps {
  text: TextConfig;
  onChangeText: (patch: Partial<TextConfig>) => void;
  onFocusView?: (view: string) => void;
  showNumberField?: boolean;
  sportName?: string;
}

export function TextEditor({
  text,
  onChangeText,
  onFocusView,
  showNumberField = true,
  sportName = ""
}: TextEditorProps) {
  const [placementTarget, setPlacementTarget] = useState<
    "frontPlacement" | "backNamePlacement" | "backNumberPlacement"
  >("frontPlacement");

  const activeOffset: TextPlacementOffset =
    text[placementTarget] || DEFAULT_TEXT_PLACEMENT[placementTarget];

  const updateActivePlacement = (patch: Partial<TextPlacementOffset>) => {
    onChangeText({
      [placementTarget]: {
        ...activeOffset,
        ...patch
      }
    });
  };

  return (
    <div className="cust-panel-stack">
      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-team-name">
          Team / Country / College Name (Front)
        </label>
        <input
          id="cust-team-name"
          type="text"
          className="cust-input"
          maxLength={22}
          placeholder={`e.g. ${sportName.toUpperCase()} INDIA`}
          value={text.teamName || ""}
          onFocus={() => onFocusView?.("front")}
          onChange={(e) => onChangeText({ teamName: e.target.value })}
        />
      </div>

      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-player-name">
          Player Name (Back · +₹100)
        </label>
        <input
          id="cust-player-name"
          type="text"
          className="cust-input"
          maxLength={18}
          placeholder="e.g. ARJUN / KAVYA"
          value={text.playerName || ""}
          onFocus={() => onFocusView?.("back")}
          onChange={(e) => onChangeText({ playerName: e.target.value })}
        />
      </div>

      {showNumberField && (
        <div className="cust-field">
          <label className="cust-field-label" htmlFor="cust-player-number">
            Jersey / Bib Number (+₹50)
          </label>
          <input
            id="cust-player-number"
            type="text"
            inputMode="numeric"
            className="cust-input tabular-nums"
            maxLength={3}
            placeholder="0 - 999"
            value={text.playerNumber || ""}
            onChange={(e) =>
              onChangeText({
                playerNumber: e.target.value.replace(/\D/g, "").slice(0, 3)
              })
            }
          />
          <label className="cust-check-row">
            <input
              type="checkbox"
              checked={text.showFrontNumber !== false}
              onChange={(e) => onChangeText({ showFrontNumber: e.target.checked })}
            />
            <span>Show number on front chest as well</span>
          </label>
        </div>
      )}

      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-club-name">
          Club / Academy / Sponsor Text
        </label>
        <input
          id="cust-club-name"
          type="text"
          className="cust-input"
          maxLength={24}
          placeholder="e.g. CHENNAI SPORTS ACADEMY"
          value={text.clubName || ""}
          onFocus={() => onFocusView?.("front")}
          onChange={(e) => onChangeText({ clubName: e.target.value })}
        />
      </div>

      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-tagline">
          Optional Tagline / Motto
        </label>
        <input
          id="cust-tagline"
          type="text"
          className="cust-input"
          maxLength={28}
          placeholder="e.g. PLAY WITH PRIDE"
          value={text.tagline || ""}
          onChange={(e) => onChangeText({ tagline: e.target.value })}
        />
      </div>

      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-font">
          Typography Style
        </label>
        <select
          id="cust-font"
          className="cust-select"
          value={text.font || FONTS[0].value}
          onChange={(e) => onChangeText({ font: e.target.value })}
        >
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="cust-two-col">
        <div className="cust-field">
          <label className="cust-field-label" htmlFor="cust-text-color">
            Text Colour
          </label>
          <input
            id="cust-text-color"
            type="color"
            value={text.colour || "#FFFFFF"}
            onChange={(e) => onChangeText({ colour: e.target.value })}
          />
        </div>
        <div className="cust-field">
          <label className="cust-field-label" htmlFor="cust-outline-color">
            Outline Colour
          </label>
          <input
            id="cust-outline-color"
            type="color"
            value={text.outlineColour || "#0F172A"}
            onChange={(e) => onChangeText({ outlineColour: e.target.value })}
          />
        </div>
      </div>

      <div className="cust-toggle-bar">
        <button
          type="button"
          className={`cust-chip-btn ${text.bold !== false ? "active" : ""}`}
          onClick={() => onChangeText({ bold: !(text.bold !== false) })}
        >
          Bold
        </button>
        <button
          type="button"
          className={`cust-chip-btn ${text.italic ? "active" : ""}`}
          onClick={() => onChangeText({ italic: !text.italic })}
        >
          Italic
        </button>
        <button
          type="button"
          className={`cust-chip-btn ${text.outline !== false ? "active" : ""}`}
          onClick={() => onChangeText({ outline: !(text.outline !== false) })}
        >
          Outline
        </button>
      </div>

      {/* Fine Position, Scale & Rotation Controls */}
      <div className="cust-logo-card">
        <div className="cust-row-between" style={{ marginBottom: 8 }}>
          <span className="cust-field-label">Fine Position & Rotation</span>
          <button
            type="button"
            className="cust-mini-btn"
            onClick={() =>
              updateActivePlacement({ ...DEFAULT_TEXT_PLACEMENT[placementTarget] })
            }
          >
            <RotateCcw size={12} /> Reset
          </button>
        </div>

        <div className="cust-option-grid" style={{ marginBottom: 10 }}>
          <button
            type="button"
            className={`cust-chip-btn ${placementTarget === "frontPlacement" ? "active" : ""}`}
            onClick={() => {
              setPlacementTarget("frontPlacement");
              onFocusView?.("front");
            }}
          >
            Front Text
          </button>
          <button
            type="button"
            className={`cust-chip-btn ${placementTarget === "backNamePlacement" ? "active" : ""}`}
            onClick={() => {
              setPlacementTarget("backNamePlacement");
              onFocusView?.("back");
            }}
          >
            Back Name
          </button>
          <button
            type="button"
            className={`cust-chip-btn ${placementTarget === "backNumberPlacement" ? "active" : ""}`}
            onClick={() => {
              setPlacementTarget("backNumberPlacement");
              onFocusView?.("back");
            }}
          >
            Back Number
          </button>
        </div>

        <div className="cust-slider-group">
          <label>
            <span>Scale ({Math.round((activeOffset.scale || 1) * 100)}%)</span>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.05"
              value={activeOffset.scale || 1}
              onChange={(e) => updateActivePlacement({ scale: Number(e.target.value) })}
            />
          </label>
          <label>
            <span>Horizontal Offset ({activeOffset.x}%)</span>
            <input
              type="range"
              min="-25"
              max="25"
              step="1"
              value={activeOffset.x || 0}
              onChange={(e) => updateActivePlacement({ x: Number(e.target.value) })}
            />
          </label>
          <label>
            <span>Vertical Offset ({activeOffset.y}%)</span>
            <input
              type="range"
              min="-25"
              max="25"
              step="1"
              value={activeOffset.y || 0}
              onChange={(e) => updateActivePlacement({ y: Number(e.target.value) })}
            />
          </label>
          <label>
            <span>Tilt Rotation ({activeOffset.rotation}°)</span>
            <input
              type="range"
              min="-30"
              max="30"
              step="1"
              value={activeOffset.rotation || 0}
              onChange={(e) => updateActivePlacement({ rotation: Number(e.target.value) })}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

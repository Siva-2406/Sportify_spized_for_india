const TEAM_PALETTE = [
  { name: "DISEK Yellow", hex: "#FFD629" },
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "DISEK Navy", hex: "#101D35" },
  { name: "Deep Slate", hex: "#0C1424" },
  { name: "Royal Blue", hex: "#1D4ED8" },
  { name: "Emerald Green", hex: "#16834A" },
  { name: "Crimson Red", hex: "#DC2626" },
  { name: "Championship Gold", hex: "#EAB900" },
  { name: "Sky Cyan", hex: "#0284C7" },
  { name: "Royal Purple", hex: "#7C3AED" },
  { name: "Steel Charcoal", hex: "#334155" },
  { name: "Electric Orange", hex: "#FF671F" }
];

interface ColourZoneOption {
  id: string;
  label: string;
}

interface ColourPickerProps {
  zones: ColourZoneOption[];
  colours: Record<string, string>;
  activeZone: string;
  onSelectZone: (zoneId: string) => void;
  onChangeColour: (zoneId: string, hex: string) => void;
  onSyncFrontBack?: () => void;
  onSyncSleeves?: () => void;
  showSleeveSync?: boolean;
  recentColours?: string[];
  onResetColours: () => void;
}

export function ColourPicker({
  zones,
  colours,
  activeZone,
  onSelectZone,
  onChangeColour,
  onSyncFrontBack,
  onSyncSleeves,
  showSleeveSync = false,
  recentColours = [],
  onResetColours
}: ColourPickerProps) {
  const currentHex = colours[activeZone] || "#06038D";

  return (
    <div className="cust-panel-stack">
      <div className="cust-row-between">
        <span className="cust-field-label">Select Individual Panel</span>
        <button type="button" className="cust-link-btn" onClick={onResetColours}>
          Reset colours
        </button>
      </div>

      <div className="cust-zone-grid">
        {zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            className={`cust-zone-btn ${activeZone === zone.id ? "active" : ""}`}
            onClick={() => onSelectZone(zone.id)}
          >
            <span
              className="cust-swatch-dot"
              style={{ backgroundColor: colours[zone.id] || "#FFFFFF" }}
            />
            <span>{zone.label}</span>
          </button>
        ))}
      </div>

      {(onSyncFrontBack || (showSleeveSync && onSyncSleeves)) && (
        <div className="cust-layer-order-row">
          {onSyncFrontBack && (
            <button type="button" className="cust-mini-btn" onClick={onSyncFrontBack}>
              Match Back to Front
            </button>
          )}
          {showSleeveSync && onSyncSleeves && (
            <button type="button" className="cust-mini-btn" onClick={onSyncSleeves}>
              Match Right Sleeve to Left
            </button>
          )}
        </div>
      )}

      <div className="cust-field">
        <label className="cust-field-label">Pro Team Palette</label>
        <div className="cust-palette-grid">
          {TEAM_PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={`${c.name} ${c.hex}`}
              className={`cust-palette-swatch ${
                currentHex.toLowerCase() === c.hex.toLowerCase() ? "active" : ""
              }`}
              style={{ backgroundColor: c.hex }}
              onClick={() => onChangeColour(activeZone, c.hex)}
            />
          ))}
        </div>
      </div>

      <div className="cust-field">
        <label className="cust-field-label" htmlFor="cust-hex-input">
          Custom HEX Colour
        </label>
        <div className="cust-hex-row">
          <input
            type="color"
            aria-label="Pick custom colour"
            value={/^#[0-9A-Fa-f]{6}$/.test(currentHex) ? currentHex : "#06038D"}
            onChange={(e) => onChangeColour(activeZone, e.target.value)}
          />
          <input
            id="cust-hex-input"
            type="text"
            className="cust-input tabular-nums"
            value={currentHex}
            maxLength={7}
            onChange={(e) => onChangeColour(activeZone, e.target.value)}
          />
        </div>
      </div>

      {recentColours.length > 0 && (
        <div className="cust-field">
          <label className="cust-field-label">Recently Used</label>
          <div className="cust-recent-row">
            {recentColours.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Recent colour ${hex}`}
                className="cust-recent-swatch"
                style={{ backgroundColor: hex }}
                onClick={() => onChangeColour(activeZone, hex)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { PATTERN_LIBRARY } from "../../engine/UVTextureManager/UVTextureManager";

export function PatternPicker({ allowedPatterns, selectedPattern, onSelectPattern }) {
  const patterns = allowedPatterns?.length
    ? PATTERN_LIBRARY.filter((p) => allowedPatterns.includes(p.id))
    : PATTERN_LIBRARY;

  return (
    <div className="cust-panel-stack">
      <span className="cust-field-label">Sport & Surface Patterns</span>
      <p className="cust-hint">
        Patterns render directly onto the 3D garment UV fabric surface.
      </p>
      <div className="cust-pattern-grid">
        {patterns.map((pat) => (
          <button
            key={pat.id}
            type="button"
            className={`cust-pattern-btn ${selectedPattern === pat.id ? "active" : ""}`}
            onClick={() => onSelectPattern(pat.id)}
          >
            <span className="cust-pattern-name">{pat.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

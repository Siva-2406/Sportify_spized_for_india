import { useId } from "react";

export function Input({ label, hint, error, id, className = "", ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  const errId = `${inputId}-err`;
  const hintId = `${inputId}-hint`;

  return (
    <div className={`si-field ${className}`.trim()}>
      {label && <label className="si-field-label" htmlFor={inputId}>{label}</label>}
      <input
        id={inputId}
        className="si-input"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errId : hint ? hintId : undefined}
        {...props}
      />
      {error && <span id={errId} className="si-field-error" role="alert">{error}</span>}
      {!error && hint && <span id={hintId} className="si-field-hint">{hint}</span>}
    </div>
  );
}

export function Select({ label, hint, error, id, children, className = "", ...props }) {
  const autoId = useId();
  const selectId = id || autoId;
  const errId = `${selectId}-err`;

  return (
    <div className={`si-field ${className}`.trim()}>
      {label && <label className="si-field-label" htmlFor={selectId}>{label}</label>}
      <select
        id={selectId}
        className="si-select"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errId : undefined}
        {...props}
      >
        {children}
      </select>
      {error && <span id={errId} className="si-field-error" role="alert">{error}</span>}
      {!error && hint && <span className="si-field-hint">{hint}</span>}
    </div>
  );
}

export function Textarea({ label, hint, error, id, className = "", ...props }) {
  const autoId = useId();
  const areaId = id || autoId;
  const errId = `${areaId}-err`;

  return (
    <div className={`si-field ${className}`.trim()}>
      {label && <label className="si-field-label" htmlFor={areaId}>{label}</label>}
      <textarea
        id={areaId}
        className="si-textarea"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errId : undefined}
        {...props}
      />
      {error && <span id={errId} className="si-field-error" role="alert">{error}</span>}
      {!error && hint && <span className="si-field-hint">{hint}</span>}
    </div>
  );
}

export function Badge({ variant = "neutral", className = "", children, ...props }) {
  return (
    <span className={`si-badge si-badge-${variant} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}

export function Card({ className = "", padding = 20, children, ...props }) {
  return (
    <div
      className={`si-card ${className}`.trim()}
      style={padding !== undefined ? { padding } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

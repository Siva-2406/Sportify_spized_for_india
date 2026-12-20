import { Loader2 } from "lucide-react";

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  const classes = [
    "si-btn",
    `si-btn-${variant}`,
    size === "sm" ? "si-btn-sm" : size === "lg" ? "si-btn-lg" : "",
    fullWidth ? "si-btn-full" : "",
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 size={15} className="si-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

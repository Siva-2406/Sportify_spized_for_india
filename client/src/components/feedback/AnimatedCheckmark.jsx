import "./feedback.css";

export function AnimatedCheckmark({ size = 82 }) {
  return (
    <div className="dk-check-wrap" style={{ width: size + 8, height: size + 8 }} aria-hidden="true">
      <span className="dk-check-ripple" />
      <svg
        viewBox="0 0 80 80"
        className="dk-check-svg"
        style={{ width: size, height: size }}
      >
        <circle className="dk-check-circle" cx="40" cy="40" r="36" />
        <path className="dk-check-tick" d="M24 41.5 L35 52.5 L56.5 29" />
      </svg>
    </div>
  );
}

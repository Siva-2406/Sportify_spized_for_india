import { Link } from "react-router-dom";
import { ArrowLeft, Box, Trophy } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="si-container" style={{ paddingBlock: "72px" }}>
      <div className="si-state-panel" style={{ maxWidth: 560, margin: "0 auto", padding: 48 }}>
        <span className="si-badge si-badge-accent">Error 404</span>
        <h1 style={{ margin: "4px 0 0", fontSize: "clamp(2rem, 4vw, 3rem)", color: "var(--ink-primary)" }}>
          Page Not Found
        </h1>
        <p style={{ margin: 0, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
          The page you are looking for does not exist or may have been moved.
          Head back to explore all 15 sports or launch the 3D kit studio.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
          <Link to="/" className="si-btn si-btn-primary">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <Link to="/sports" className="si-btn si-btn-outline">
            <Trophy size={16} /> Browse Sports
          </Link>
          <Link to="/customize/cricket" className="si-btn si-btn-navy">
            <Box size={16} /> 3D Studio
          </Link>
        </div>
      </div>
    </div>
  );
}

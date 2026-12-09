import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, Palette, XCircle } from "lucide-react";
import { formatDateIN } from "../../../utils/formatters";
import { GarmentIllustration2D } from "../../Customizer";
import { useAdminData } from "../context/AdminDataContext";

export function AdminDesignsPage() {
  const { designSubmissions, reviewDesign } = useAdminData();
  const [notesById, setNotesById] = useState({});

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">Custom 3D Quality Control</span>
          <h1>3D Jersey Design Submissions ({designSubmissions.length})</h1>
          <p>
            Review custom kit colour schemes, pattern selections, uploaded team crests, and
            approve or request artwork revisions.
          </p>
        </div>
      </div>

      <div className="si-admin-info-box">
        <strong>Storage Boundary:</strong> Saved 3D drafts currently originate from browser
        storage (<code>sportify-india-saved-designs</code>). Connecting{" "}
        <code>GET /api/admin/designs</code> and{" "}
        <code>PATCH /api/admin/designs/:designId/review</code> enables centralized cross-customer
        moderation on MySQL.
      </div>

      {designSubmissions.length === 0 ? (
        <div className="si-card si-admin-panel" style={{ textAlign: "center", padding: 48 }}>
          <Palette size={36} style={{ color: "var(--tricolour-saffron)", margin: "0 auto 10px" }} />
          <h2 style={{ margin: "0 0 8px" }}>No 3D Design Submissions Yet</h2>
          <p style={{ color: "var(--ink-secondary)", marginBottom: 16 }}>
            Save a custom jersey in the 3D Studio to review its configuration, colours, and logos
            in this moderation queue.
          </p>
          <Link to="/customize/cricket" className="si-btn si-btn-primary si-btn-sm">
            Open 3D Studio
          </Link>
        </div>
      ) : (
        <div className="si-admin-designs-grid">
          {designSubmissions.map((d) => {
            const noteVal = notesById[d.designId] ?? d.reviewNotes ?? "";
            return (
              <article key={d.designId} className="si-card si-admin-design-card">
                <div className="si-admin-design-preview">
                  {d.previewDataUrl ? (
                    <img src={d.previewDataUrl} alt={d.title || d.productName} />
                  ) : (
                    <GarmentIllustration2D
                      garmentType={d.garmentType || "jersey"}
                      colour={d.colours?.body || "#06038D"}
                      secondary={d.colours?.secondary || "#FF671F"}
                      accent={d.colours?.trim || "#046A38"}
                      pattern={d.patternId || "solid"}
                      name={d.text?.teamName || d.sportName || ""}
                      number={d.text?.playerNumber || "10"}
                      size={140}
                    />
                  )}
                </div>

                <div className="si-admin-design-body">
                  <div className="si-admin-design-head">
                    <div>
                      <strong>{d.title || d.productName}</strong>
                      <small>
                        {d.sportName} · {d.garmentType} · {d.patternId}
                      </small>
                    </div>
                    <span className="si-admin-status-text">{d.reviewStatus}</span>
                  </div>

                  <div className="si-swatch-strip">
                    {Object.entries(d.colours || {})
                      .slice(0, 4)
                      .map(([k, v]) => (
                        <span key={k} className="si-swatch-chip">
                          <i style={{ backgroundColor: String(v) }} />
                          {k}
                        </span>
                      ))}
                  </div>

                  <small style={{ color: "var(--ink-muted)" }}>
                    Saved {formatDateIN(d.savedAt)} · Logos: {d.logos?.length || 0} · Team:{" "}
                    {d.text?.teamName || "—"}
                  </small>

                  <input
                    type="text"
                    className="si-admin-note-input"
                    value={noteVal}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [d.designId]: e.target.value }))
                    }
                    placeholder="Add production / artwork feedback note..."
                  />

                  <div className="si-admin-row-actions">
                    <button
                      type="button"
                      className="si-btn si-btn-green si-btn-sm"
                      onClick={() => reviewDesign(d.designId, "Approved", noteVal)}
                    >
                      <Check size={14} />
                      Approve
                    </button>
                    <button
                      type="button"
                      className="si-btn si-btn-outline si-btn-sm"
                      onClick={() => reviewDesign(d.designId, "Revision Requested", noteVal)}
                    >
                      <XCircle size={14} />
                      Request Fix
                    </button>
                    <Link
                      to={`/customize/${d.sportSlug || "cricket"}/${d.productId || ""}?saved=${d.designId}`}
                      className="si-btn si-btn-ghost si-btn-sm"
                    >
                      <ExternalLink size={13} />
                      3D View
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

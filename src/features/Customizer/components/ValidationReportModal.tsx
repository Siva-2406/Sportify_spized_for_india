import { Fragment, useMemo, useState } from "react";
import { X, CheckCircle2, Box, ChevronDown, ChevronUp, Download } from "lucide-react";
import {
  BLENDER_EXPORT_REQUIREMENTS,
  generateSportAssetValidationReport
} from "../engine/ModelValidator";
import { GARMENT_ASSET_MANIFEST } from "../assets/manifest";
import { ALL_SPORTS } from "../../Sports/registry";

interface ValidationReportModalProps {
  open: boolean;
  onClose: () => void;
}

export function ValidationReportModal({ open, onClose }: ValidationReportModalProps) {
  const [expandedSport, setExpandedSport] = useState<string | null>(null);

  const report = useMemo(() => {
    if (!open) return null;
    return generateSportAssetValidationReport(ALL_SPORTS);
  }, [open]);

  if (!open || !report) return null;

  function handleDownloadGlbBlueprint() {
    const payload = {
      generatedAt: new Date().toISOString(),
      blenderRequirements: BLENDER_EXPORT_REQUIREMENTS,
      sports: Object.values(GARMENT_ASSET_MANIFEST)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sportify-india-glb-asset-blueprint.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="cust-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="audit-title">
      <div className="cust-modal-card">
        <div className="cust-modal-header">
          <div>
            <h2 id="audit-title">15-Sport 3D Garment Asset & Blender GLB Report</h2>
            <p className="cust-hint">
              Honest asset status across all {report.totalSports} sports ({report.totalGarments} garment configurations · Men, Women & Kids fits).
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              type="button"
              className="cust-mini-btn"
              onClick={handleDownloadGlbBlueprint}
              title="Download Blender GLB export path specification"
            >
              <Download size={13} />
              GLB Blueprint JSON
            </button>
            <button
              type="button"
              className="cust-icon-btn"
              aria-label="Close audit report"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="cust-audit-summary tabular-nums">
          <div>
            <strong>{report.passedSports}/{report.totalSports}</strong>
            <span>Zod Schema Passed</span>
          </div>
          <div>
            <strong>{report.parametricPrototypes}</strong>
            <span>Sculpted 3D Prototypes Active</span>
          </div>
          <div>
            <strong>{report.verifiedGlbAssets}</strong>
            <span>Hosted .GLB Files Mounted</span>
          </div>
        </div>

        <div
          className="cust-hint"
          style={{
            marginBottom: 10,
            padding: "8px 10px",
            borderRadius: 6,
            border: "1px solid var(--border-hairline)",
            background: "var(--bg-canvas)"
          }}
        >
          <strong>Blender Asset Pipeline:</strong> External <code>.glb</code> binaries are not yet placed under{" "}
          <code>/public/models/sports/</code>, so every Men, Women, and Kids garment renders our contoured anatomical
          parametric 3D mesh via <code>GlbGarmentAdapter</code>. Spec: {BLENDER_EXPORT_REQUIREMENTS.format} ·{" "}
          {BLENDER_EXPORT_REQUIREMENTS.coordinateSystem} · {BLENDER_EXPORT_REQUIREMENTS.uvRule}.
        </div>

        <div className="cust-audit-table-wrap">
          <table className="cust-size-table">
            <thead>
              <tr>
                <th>Sport</th>
                <th>Garments</th>
                <th>Silhouettes</th>
                <th>3D Asset Mode</th>
                <th>Validation</th>
                <th>Spec</th>
              </tr>
            </thead>
            <tbody>
              {report.entries.map((entry) => {
                const isExpanded = expandedSport === entry.sportId;
                const manifest = GARMENT_ASSET_MANIFEST[entry.sportId];
                return (
                  <Fragment key={entry.sportId}>
                    <tr>
                      <td><strong>{entry.sportName}</strong></td>
                      <td className="tabular-nums">{entry.garmentCount}</td>
                      <td>{entry.hasDedicatedSilhouettes ? "Multi-garment" : "Single"}</td>
                      <td>
                        <span className="cust-badge-proto">
                          <Box size={12} />
                          {entry.glbStatus === "glb-verified" ? "Verified GLB" : "Sculpted 3D Prototype"}
                        </span>
                      </td>
                      <td>
                        {entry.passed ? (
                          <span className="cust-badge-pass">
                            <CheckCircle2 size={13} /> Valid
                          </span>
                        ) : (
                          <span className="cust-error-msg">{entry.issues.join("; ")}</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="cust-icon-btn"
                          aria-expanded={isExpanded}
                          aria-label={`Inspect ${entry.sportName} GLB blueprint`}
                          onClick={() => setExpandedSport(isExpanded ? null : entry.sportId)}
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </td>
                    </tr>
                    {isExpanded && manifest && (
                      <tr>
                        <td colSpan={6} style={{ background: "var(--bg-canvas)", padding: 10 }}>
                          <div style={{ display: "grid", gap: 8, fontSize: 12 }}>
                            {manifest.garments.map((g) => (
                              <div key={g.garmentId}>
                                <strong>{g.garmentLabel}</strong> (<code>{g.archetype}</code> ·{" "}
                                {g.availableCategories.join("/")})
                                <div style={{ marginTop: 2, opacity: 0.85 }}>
                                  Men: <code>{g.categoryGlbPaths.men}</code> · Women:{" "}
                                  <code>{g.categoryGlbPaths.women}</code> · Kids:{" "}
                                  <code>{g.categoryGlbPaths.kids}</code>
                                </div>
                                <div style={{ marginTop: 2, opacity: 0.75 }}>
                                  Nodes: {g.meshNodes.join(", ")}
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

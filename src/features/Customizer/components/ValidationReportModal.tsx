import { Fragment, useMemo, useState } from "react";
import { X, CheckCircle2, Box, ChevronDown, ChevronUp } from "lucide-react";
import { generateSportAssetValidationReport } from "../engine/ModelValidator";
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

  return (
    <div className="cust-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="audit-title">
      <div className="cust-modal-card">
        <div className="cust-modal-header">
          <div>
            <h2 id="audit-title">15-Sport 3D Garment Asset & Validation Report</h2>
            <p className="cust-hint">
              Honest asset status across all {report.totalSports} sports ({report.totalGarments} garment configurations).
            </p>
          </div>
          <button
            type="button"
            className="cust-icon-btn"
            aria-label="Close audit report"
            onClick={onClose}
          >
            <X size={18} />
          </button>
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

        <p className="cust-hint" style={{ marginBottom: 10 }}>
          Note: External studio <code>.glb</code> binaries are not yet mounted inside <code>/public/models/sports/</code>, so every garment renders our contoured anatomical parametric 3D mesh via <code>GlbGarmentAdapter</code>. Expand any sport row below to inspect exact <code>.glb</code> drop-in file paths & mesh node blueprints.
        </p>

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
                        <td colSpan={6} style={{ background: "rgba(15, 23, 42, 0.03)", padding: 10 }}>
                          <div style={{ display: "grid", gap: 6, fontSize: 12 }}>
                            {manifest.garments.map((g) => (
                              <div key={g.garmentId}>
                                <strong>{g.garmentLabel}</strong> (<code>{g.archetype}</code>) →{" "}
                                <code>{g.expectedGlbPath}</code> · Nodes: {g.meshNodes.join(", ")}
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

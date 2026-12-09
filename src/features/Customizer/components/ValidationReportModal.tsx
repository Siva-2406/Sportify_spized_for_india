import { X, CheckCircle2, Box } from "lucide-react";
import { useMemo } from "react";
import { generateSportAssetValidationReport } from "../engine/ModelValidator";
import { ALL_SPORTS } from "../../Sports/registry";

interface ValidationReportModalProps {
  open: boolean;
  onClose: () => void;
}

export function ValidationReportModal({ open, onClose }: ValidationReportModalProps) {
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
          Note: External commercial .glb binaries are not yet placed in <code>/public/models/sports/</code>, so every sport currently renders our contoured anatomical parametric 3D garments with drop-in .glb registry slots ready.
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
              </tr>
            </thead>
            <tbody>
              {report.entries.map((entry) => (
                <tr key={entry.sportId}>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

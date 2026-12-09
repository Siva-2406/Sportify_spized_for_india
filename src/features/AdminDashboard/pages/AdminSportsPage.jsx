import { Link } from "react-router-dom";
import { Box, Eye, EyeOff, Trophy } from "lucide-react";
import { useAdminData } from "../context/AdminDataContext";
import { GARMENT_ASSET_MANIFEST } from "../../Customizer";

export function AdminSportsPage() {
  const { managedSports, toggleSportVisibility } = useAdminData();

  return (
    <div className="si-admin-stack">
      <div className="si-admin-page-head">
        <div>
          <span className="si-kicker">15 Sport Divisions</span>
          <h1>Sports Category &amp; 3D Manifest Management</h1>
          <p>
            All 15 Sportify India sports with product counts, 3D model status, and visibility
            controls.
          </p>
        </div>
      </div>

      <div className="si-admin-sports-grid">
        {managedSports.map((sport) => {
          const manifest = GARMENT_ASSET_MANIFEST[sport.slug];
          const garmentCount = manifest?.garments?.length || sport.products.length;
          return (
            <article key={sport.slug} className="si-card si-admin-sport-card">
              <div className="si-admin-sport-top">
                <div>
                  <span className="si-kicker">{sport.categoryTag}</span>
                  <h3>
                    <Trophy size={15} style={{ color: "var(--tricolour-saffron)" }} />
                    {sport.name}
                  </h3>
                </div>
                <button
                  type="button"
                  className="si-btn si-btn-outline si-btn-sm"
                  onClick={() => toggleSportVisibility(sport.slug, sport.active)}
                >
                  {sport.active ? <Eye size={14} /> : <EyeOff size={14} />}
                  {sport.active ? "Active" : "Hidden"}
                </button>
              </div>
              <p>{sport.description}</p>
              <div className="si-admin-sport-meta tabular-nums">
                <span>{sport.products.length} Kits</span>
                <span>·</span>
                <span>{garmentCount} 3D Garments (Parametric Ready)</span>
              </div>
              <div className="si-admin-row-actions">
                <Link to={`/sports/${sport.slug}`} className="si-btn si-btn-outline si-btn-sm">
                  Storefront Page
                </Link>
                <Link to={`/customize/${sport.slug}`} className="si-btn si-btn-primary si-btn-sm">
                  <Box size={14} />
                  3D Studio
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

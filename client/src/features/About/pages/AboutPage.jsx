import { Link } from "react-router-dom";
import { ArrowRight, Box, Layers, ShieldCheck, Users } from "lucide-react";
import { Breadcrumbs } from "../../Navigation";
import { MEDIA_ASSETS } from "../../../constants/mediaAssets";
import "../styles/pages.css";

export function AboutPage() {
  return (
    <div className="si-static-page">
      <div className="si-container">
        <Breadcrumbs items={[{ label: "About DISEK – Spized for India" }]} />

        <section className="si-static-hero si-card">
          <div>
            <span className="si-kicker">About DISEK – Spized for India</span>
            <h1>Built for Indian Teams Across All 15 Sports</h1>
            <p>
              DISEK – Spized for India brings interactive 3D sportswear customization to Indian schools,
              colleges, academies, local clubs, and tournament squads — styled around India's
              Saffron, White, and Green identity.
            </p>
            <div className="si-hero-actions">
              <Link to="/sports" className="si-btn si-btn-primary">
                Explore 15 Sports
                <ArrowRight size={15} />
              </Link>
              <Link to="/customize/cricket" className="si-btn si-btn-outline">
                <Box size={15} />
                Open 3D Studio
              </Link>
            </div>
          </div>
          <img
            src={MEDIA_ASSETS.teamKitsEditorial}
            alt="DISEK – Spized for India custom athletic apparel"
            referrerPolicy="no-referrer"
          />
        </section>

        <section className="si-info-cards">
          <article className="si-card">
            <Layers size={20} />
            <h3>15 Dedicated Sport Modules</h3>
            <p>
              From Cricket, Kabaddi, and Kho-Kho to Swimming, Archery, and Chess, every discipline
              has its own garment types, templates, and colour presets.
            </p>
          </article>
          <article className="si-card">
            <Box size={20} />
            <h3>Interactive 3D Kit Workbench</h3>
            <p>
              Preview colours, patterns, team crests, and back numbers in real time with procedural
              3D garment prototypes ready for production GLB asset integration.
            </p>
          </article>
          <article className="si-card">
            <Users size={20} />
            <h3>Individual & Squad Ordering</h3>
            <p>
              Order a single personalized kit or attach an entire team size roster with clear INR
              pricing and Indian delivery address validation.
            </p>
          </article>
          <article className="si-card">
            <ShieldCheck size={20} />
            <h3>Honest Architecture</h3>
            <p>
              Customer accounts and orders persist through our backend API, while convenience tools
              like Wishlist and Saved Designs clearly show browser-local storage until APIs expand.
            </p>
          </article>
        </section>
      </div>
    </div>
  );
}

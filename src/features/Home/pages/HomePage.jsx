import { Link } from "react-router-dom";
import {
  ArrowRight,
  Box,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  Users
} from "lucide-react";
import { BRAND } from "../../../constants/brand";
import { MEDIA_ASSETS } from "../../../constants/mediaAssets";
import { formatINR } from "../../../utils/formatters";
import { ALL_CATALOG_PRODUCTS, ALL_SPORTS } from "../../Sports";
import { GarmentIllustration2D } from "../../Customizer";
import "../styles/home.css";

const FEATURED_PRODUCT_IDS = [
  "cricket-match-jersey",
  "kabaddi-pro-jersey",
  "football-home-jersey",
  "basketball-sleeveless-jersey",
  "swimming-womens-swimsuit",
  "tennis-club-polo",
  "badminton-sports-skirt",
  "chess-club-polo"
];

export function HomePage() {
  const featuredProducts = FEATURED_PRODUCT_IDS.map((id) =>
    ALL_CATALOG_PRODUCTS.find((p) => p.id === id)
  ).filter(Boolean);

  return (
    <div className="si-home">
      {/* 1. Full-Bleed Indian Tricolour Hero Banner */}
      <section className="si-hero">
        <img
          src={MEDIA_ASSETS.heroCampaign}
          alt="Indian athletes competing in custom Sportify India jerseys"
          className="si-hero-bg"
          referrerPolicy="no-referrer"
        />
        <div className="si-hero-scrim" aria-hidden="true" />

        <div className="si-container si-hero-content">
          <span className="si-hero-kicker">
            SPORTIFY INDIA · 15 SPORTS · 75 EDITABLE 3D TEMPLATES
          </span>
          <h1>{BRAND.tagline}</h1>
          <p>
            Custom athletic jerseys, singlets, polos, skirts, swimsuits, and squad tracksuits
            designed live in interactive 3D for Indian schools, clubs, academies, and tournament teams.
          </p>
          <div className="si-hero-actions">
            <Link to="/customize/cricket" className="si-btn si-btn-primary">
              <Box size={17} />
              Launch 3D Customizer
            </Link>
            <Link to="/sports" className="si-btn si-btn-green">
              Explore All 15 Sports
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="si-hero-metrics">
            <div>
              <strong className="tabular-nums">15</strong>
              <span>Dedicated Sports</span>
            </div>
            <div>
              <strong className="tabular-nums">75</strong>
              <span>Editable Templates</span>
            </div>
            <div>
              <strong className="tabular-nums">360°</strong>
              <span>Live 3D Preview</span>
            </div>
            <div>
              <strong className="tabular-nums">INR ₹</strong>
              <span>Pan-India Sizing</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 15-Sport Modular Explorer */}
      <section className="si-container si-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">Dedicated Sport Divisions</span>
            <h2 className="si-section-title">Choose Your Sport. Enter Its 3D Studio.</h2>
            <p className="si-section-subtitle">
              Every sport features tailored garment silhouettes, dedicated colour palettes,
              5 ready-to-edit design templates, and accurate centimetre sizing.
            </p>
          </div>
          <Link to="/sports" className="si-btn si-btn-outline">
            View Full Directory
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="si-home-sports-grid">
          {ALL_SPORTS.map((sport) => {
            const lead = sport.products[0];
            const tpl = sport.templates[0];
            return (
              <Link
                key={sport.id}
                to={`/sports/${sport.slug}`}
                className="si-home-sport-tile si-card"
              >
                <div className="si-home-sport-art">
                  <GarmentIllustration2D
                    garmentType={lead.garmentType}
                    colour={tpl.colours.body}
                    secondary={tpl.colours.secondary}
                    accent={tpl.colours.trim || "#FFFFFF"}
                    sleeveStyle={lead.sleeveOptions?.[0] || "half"}
                    collarStyle={lead.collarOptions?.[0] || "round"}
                    pattern={tpl.patternId}
                    name={sport.name}
                    number="10"
                    size={112}
                  />
                </div>
                <div className="si-home-sport-copy">
                  <h3>{sport.name}</h3>
                  <span>{sport.categoryTag} · {sport.products.length} Kits</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. How It Works (4-Step Flow) */}
      <section className="si-steps-band">
        <div className="si-container">
          <span className="si-kicker">Simple 4-Step Studio Workflow</span>
          <h2 className="si-section-title">From Blank Kit to Match Day</h2>

          <div className="si-steps-grid">
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">01</span>
              <h3>Pick Your Sport & Garment</h3>
              <p>
                Choose from 15 Indian sports and distinct garments — jerseys, polos, singlets,
                shorts, skirts, swimsuits, jammers, or tracksuits.
              </p>
            </div>
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">02</span>
              <h3>Customize Colours & Patterns in 3D</h3>
              <p>
                Style torso, sleeves, collar, and side panels with 16 athletic patterns including
                Indian Tricolour stripes, speedlines, and wave motifs.
              </p>
            </div>
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">03</span>
              <h3>Add Names, Numbers & Crests</h3>
              <p>
                Upload PNG/JPG/WebP team emblems, set player names and numbers, choose performance
                fabrics, and inspect from every 360° camera angle.
              </p>
            </div>
            <div className="si-step-card si-card">
              <span className="si-step-num tabular-nums">04</span>
              <h3>Order Individual or Full Team Roster</h3>
              <p>
                Add individual kits or multi-player squad rosters to your cart and check out smoothly
                in INR with Indian PIN code and state delivery validation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 3D Studio Showcase Banner */}
      <section className="si-container si-section">
        <div className="si-studio-promo si-card">
          <div className="si-studio-promo-copy">
            <span className="si-kicker">Interactive 3D Kit Engine</span>
            <h2>SEE YOUR DESIGN COME TO LIFE.</h2>
            <p>
              Rotate your jersey 360°, compare Studio, Stadium Floodlight, and Outdoor Daylight
              lighting presets, switch fabrics, undo/redo edits, and download high-resolution PNG
              previews before ordering.
            </p>
            <ul className="si-studio-bullets">
              <li><Palette size={16} /> Panel-by-panel colour controls & 16 live patterns</li>
              <li><Layers size={16} /> 7 performance fabric profiles with weave texture</li>
              <li><Sparkles size={16} /> Automatic 2D vector fallback on low-WebGL devices</li>
            </ul>
            <div className="si-hero-actions">
              <Link to="/customize/cricket/cricket-match-jersey" className="si-btn si-btn-primary">
                Try Cricket 3D Studio
              </Link>
              <Link to="/customize/kabaddi/kabaddi-pro-jersey" className="si-btn si-btn-outline">
                Try Kabaddi 3D Studio
              </Link>
            </div>
          </div>

          <div className="si-studio-promo-media">
            <img
              src={MEDIA_ASSETS.studioBanner}
              alt="Sportify India 3D jersey studio workbench"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* 5. Featured Products Across Sports */}
      <section className="si-container si-section">
        <div className="si-section-header">
          <div>
            <span className="si-kicker">Featured Custom Apparel</span>
            <h2 className="si-section-title">Popular Team Kits Across India</h2>
          </div>
          <Link to="/products" className="si-btn si-btn-outline">
            Browse All {ALL_CATALOG_PRODUCTS.length} Products
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="si-featured-grid">
          {featuredProducts.map((product) => (
            <article key={product.id} className="si-featured-card si-card">
              <div className="si-featured-visual">
                <GarmentIllustration2D
                  garmentType={product.garmentType}
                  colour={product.colour}
                  secondary={product.secondary || "#FFFFFF"}
                  accent="#FF671F"
                  sleeveStyle={product.sleeveOptions?.[0] || "half"}
                  collarStyle={product.collarOptions?.[0] || "round"}
                  pattern={product.pattern}
                  name={product.sportName}
                  number="07"
                  size={165}
                />
              </div>
              <div className="si-featured-body">
                <div className="sport-product-meta">
                  <span>{product.sportName}</span>
                  <span>·</span>
                  <span>{product.garmentLabel}</span>
                </div>
                <h3>
                  <Link to={`/products/${product.id}`}>{product.name}</Link>
                </h3>
                <div className="si-featured-foot">
                  <strong className="tabular-nums">{formatINR(product.price)}</strong>
                  <Link
                    to={`/customize/${product.sportSlug}/${product.id}`}
                    className="si-btn si-btn-primary si-btn-sm"
                  >
                    Customize 3D
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Editorial Split: Cricket Spotlight + Bulk Team Orders */}
      <section className="si-container si-section">
        <div className="si-editorial-grid">
          <div className="si-editorial-card si-card">
            <img
              src={MEDIA_ASSETS.cricketEditorial}
              alt="Custom Indian cricket team match jersey"
              referrerPolicy="no-referrer"
            />
            <div className="si-editorial-body">
              <span className="si-kicker">Cricket · Flagship Division</span>
              <h3>T20, ODI & Club Whites — Built to Your Crest</h3>
              <p>
                Customize collar style, half or full sleeves, chest sponsor logos, and squad
                rosters for corporate leagues, district tournaments, and college XI teams.
              </p>
              <Link to="/sports/cricket" className="si-btn si-btn-navy si-btn-sm">
                Explore Cricket Kits
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="si-editorial-card si-card">
            <img
              src={MEDIA_ASSETS.teamKitsEditorial}
              alt="Multi-sport Indian team kits lineup"
              referrerPolicy="no-referrer"
            />
            <div className="si-editorial-body">
              <span className="si-kicker">Schools · Colleges · Academies</span>
              <h3>Bulk Team Orders & Tournament Kits</h3>
              <p>
                Outfitting 15 to 200+ players across multiple sports? Share your roster sizes and
                preferred templates via our Bulk Team Enquiry form.
              </p>
              <Link to="/contact" className="si-btn si-btn-green si-btn-sm">
                <Users size={15} />
                Request Bulk Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Why Sportify India */}
      <section className="si-trust-band">
        <div className="si-container si-trust-grid">
          <div>
            <ShieldCheck size={22} />
            <h4>Transparent Pricing in INR</h4>
            <p>Clear per-garment pricing with instant print customization calculations before checkout.</p>
          </div>
          <div>
            <Box size={22} />
            <h4>Honest 3D Prototype Preview</h4>
            <p>Real-time procedural 3D garments with GLB drop-in architecture ready for production models.</p>
          </div>
          <div>
            <Users size={22} />
            <h4>Built for Indian Teams</h4>
            <p>Supports Indian states & UTs, 6-digit PIN validation, centimetre sizing, and squad rosters.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

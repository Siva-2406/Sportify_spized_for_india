import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SPORT_REGISTRY } from "../../Sports";
import { SportDivisionCard } from "./SportDivisionCard";
import "./dedicated-sports.css";

const BENTO_FEATURED_SLUGS = [
  { slug: "cricket", variant: "bento-hero" },
  { slug: "football", variant: "bento-wide" },
  { slug: "kabaddi", variant: "bento" },
  { slug: "basketball", variant: "bento" },
  { slug: "badminton", variant: "bento" },
  { slug: "swimming", variant: "bento" },
  { slug: "hockey", variant: "bento" },
  { slug: "tennis", variant: "bento" }
];

export function DedicatedSportDivisions() {
  const bySlug = new Map(SPORT_REGISTRY.map((s) => [s.slug, s]));
  const bentoItems = BENTO_FEATURED_SLUGS.map((item) => ({
    sport: bySlug.get(item.slug),
    variant: item.variant
  })).filter((item) => Boolean(item.sport));

  // Ordered full list of all 15 sports for the continuous left-to-right showcase
  const allFifteen = SPORT_REGISTRY;

  return (
    <section className="dk-sd-section" aria-labelledby="dedicated-sports-heading">
      <div className="si-container">
        <div className="si-section-header dk-sd-header">
          <div>
            <span className="si-kicker">DEDICATED SPORT DIVISIONS</span>
            <h2 id="dedicated-sports-heading" className="si-section-title">
              Choose Your Sport. Enter Its 3D Studio.
            </h2>
            <p className="si-section-subtitle">
              Every sport features tailored garment silhouettes, dedicated colour palettes,
              5 ready-to-edit design templates, and accurate centimetre sizing.
            </p>
          </div>
          <Link to="/sports" className="si-btn si-btn-outline">
            Explore All 15 Sports
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Featured Bento Grid */}
        <div className="dk-sd-bento">
          {bentoItems.map(({ sport, variant }) => (
            <SportDivisionCard key={`bento-${sport.slug}`} sport={sport} variant={variant} />
          ))}
        </div>
      </div>

      {/* Continuous Seamless Left-to-Right Horizontal Showcase (All 15 Sports) */}
      <div className="dk-sd-marquee-wrap" aria-label="All 15 sports horizontal showcase">
        <div className="dk-sd-marquee-fade dk-sd-fade-left" aria-hidden="true" />
        <div className="dk-sd-marquee-fade dk-sd-fade-right" aria-hidden="true" />
        <div className="dk-sd-marquee-viewport">
          <div className="dk-sd-marquee-track">
            {allFifteen.map((sport) => (
              <div key={`m1-${sport.slug}`} className="dk-sd-marquee-item">
                <SportDivisionCard sport={sport} variant="marquee" />
              </div>
            ))}
            {allFifteen.map((sport) => (
              <div key={`m2-${sport.slug}`} className="dk-sd-marquee-item" aria-hidden="true">
                <SportDivisionCard sport={sport} variant="marquee" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Box, Search } from "lucide-react";
import { GarmentIllustration2D } from "../Customizer";
import { ALL_SPORTS } from "./registry";
import "./styles/sports.css";

export function AllSportsPage() {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");

  const groups = useMemo(() => {
    const tags = Array.from(new Set(ALL_SPORTS.map((s) => s.categoryTag)));
    return ["All", ...tags];
  }, []);

  const filteredSports = useMemo(() => {
    return ALL_SPORTS.filter((sport) => group === "All" || sport.categoryTag === group).filter(
      (sport) =>
        `${sport.name} ${sport.categoryTag} ${sport.shortDescription}`
          .toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [group, search]);

  return (
    <div className="all-sports-page">
      <section className="sport-hero all-sports-hero">
        <div className="si-container">
          <span className="sport-hero-kicker">15 Dedicated Sport Divisions · 75 Editable Templates</span>
          <h1>Every Indian Sport, Built in Its Own 3D Studio</h1>
          <p>
            Select any of our 15 custom sportswear disciplines to browse sport-specific garments,
            preview 5 ready-to-edit design templates, and launch the live 3D Customizer.
          </p>

          <div className="sport-filter-bar all-sports-filter">
            <div className="sport-tabs" role="tablist">
              {groups.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`sport-tab-btn ${group === item ? "active" : ""}`}
                  onClick={() => setGroup(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="sport-search-wrap">
              <Search size={15} />
              <input
                type="search"
                placeholder="Search 15 sports..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="si-container sport-section">
        <div className="all-sports-grid">
          {filteredSports.map((sport) => {
            const heroProduct = sport.products[0];
            const leadTemplate = sport.templates[0];
            return (
              <article key={sport.id} className="all-sport-card si-card">
                <div
                  className="all-sport-card-visual"
                  style={{
                    background: `linear-gradient(135deg, ${sport.bannerAccent}18 0%, #F8FAFC 100%)`
                  }}
                >
                  <GarmentIllustration2D
                    garmentType={heroProduct.garmentType}
                    colour={leadTemplate.colours.body}
                    secondary={leadTemplate.colours.secondary}
                    accent={leadTemplate.colours.trim || "#FFFFFF"}
                    sleeveStyle={heroProduct.sleeveOptions?.[0] || "half"}
                    collarStyle={heroProduct.collarOptions?.[0] || "round"}
                    pattern={leadTemplate.patternId}
                    name={sport.name}
                    number="10"
                    size={165}
                  />
                </div>
                <div className="all-sport-card-body">
                  <div className="sport-product-meta">
                    <span>{sport.categoryTag}</span>
                    <span>·</span>
                    <span>{sport.products.length} Kits</span>
                    <span>·</span>
                    <span>{sport.templates.length} Templates</span>
                  </div>
                  <h2>{sport.name}</h2>
                  <p>{sport.shortDescription}</p>
                  <div className="all-sport-card-actions">
                    <Link to={`/sports/${sport.slug}`} className="si-btn si-btn-outline si-btn-sm">
                      Explore {sport.name}
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      to={`/customize/${sport.slug}/${heroProduct.id}`}
                      className="si-btn si-btn-primary si-btn-sm"
                    >
                      <Box size={14} />
                      3D Studio
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

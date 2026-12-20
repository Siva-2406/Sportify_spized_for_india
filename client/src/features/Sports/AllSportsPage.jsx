import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Box, Search } from "lucide-react";
import { GarmentIllustration2D } from "../Customizer";
import { useCatalogue } from "../../hooks";
import "./styles/sports.css";

export function AllSportsPage() {
  const { t } = useTranslation();
  const {
    sports: ALL_SPORTS,
    loading,
    error,
    refreshCatalogue
  } = useCatalogue();
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");

  const groups = useMemo(() => {
    const tags = Array.from(
      new Set(ALL_SPORTS.map((s) => s.categoryTag))
    );

    return ["All", ...tags];
  }, [ALL_SPORTS]);

  const filteredSports = useMemo(() => {
    return ALL_SPORTS
      .filter((sport) => sport.products.length > 0)
      .filter(
        (sport) =>
          group === "All" || sport.categoryTag === group
      )
      .filter((sport) =>
        `${sport.name} ${sport.categoryTag} ${sport.shortDescription}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
  }, [ALL_SPORTS, group, search]);
  if (loading || error) {
    return (
      <div className="si-container si-section">
        <div className="si-card si-empty-box">
          <p role={error ? "alert" : "status"}>
            {error || "Loading sports catalogue..."}
          </p>

          {error && (
            <button
              type="button"
              className="si-btn si-btn-primary"
              onClick={refreshCatalogue}
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="all-sports-page">
      <section className="sport-hero all-sports-hero">
        <div className="si-container">
          <span className="sport-hero-kicker">{t("sports.allSportsKicker")}</span>
          <h1>{t("sports.allSportsTitle")}</h1>
          <p>{t("sports.allSportsSubtitle")}</p>

          <div className="sport-filter-bar all-sports-filter">
            <div className="sport-tabs" role="tablist">
              {groups.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`sport-tab-btn ${group === item ? "active" : ""}`}
                  onClick={() => setGroup(item)}
                >
                  {item === "All" ? t("sports.allGroup") : item}
                </button>
              ))}
            </div>
            <div className="sport-search-wrap">
              <Search size={15} />
              <input
                type="search"
                placeholder={t("sports.searchPlaceholder")}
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
            const sportDisplayName = t(`sports.names.${sport.slug}`, { defaultValue: sport.name });
            const sportDesc = t(`sports.descriptions.${sport.slug}`, {
              defaultValue: sport.shortDescription
            });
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
                    <span>{t("common.kitsCount", { count: sport.products.length })}</span>
                    <span>·</span>
                    <span>{t("common.templatesCount", { count: sport.templates.length })}</span>
                  </div>
                  <h2>{sportDisplayName}</h2>
                  <p>{sportDesc}</p>
                  <div className="all-sport-card-actions">
                    <Link to={`/sports/${sport.slug}`} className="si-btn si-btn-outline si-btn-sm">
                      {t("sports.exploreSport", { name: sportDisplayName })}
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      to={`/customize/${sport.slug}/${heroProduct.id}`}
                      className="si-btn si-btn-primary si-btn-sm"
                    >
                      <Box size={14} />
                      {t("common.studio3d")}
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

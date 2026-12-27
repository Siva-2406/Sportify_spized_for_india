import heroDisekAthletes from "../assets/images/hero_disek_athletes.jpg";
import heroDisekStudio from "../assets/images/hero_disek_studio.jpg";
import heroDisekCategories from "../assets/images/hero_disek_categories.jpg";
import heroDisekAction from "../assets/images/hero_disek_action.jpg";
import heroDisekTeams from "../assets/images/hero_disek_teams.jpg";
import heroSportifyIndia from "../assets/images/hero_sportify_india_1796830905400.jpg";
import heroTricolourTeam from "../assets/images/hero_tricolour_team_1796902722856.jpg";
import heroCustomStudio from "../assets/images/hero_custom_studio_1796902732683.jpg";
import sportMultiAction from "../assets/images/sport_multisport_action_1796902725030.jpg";
import studio3dBanner from "../assets/images/studio_3d_banner_1796830906673.jpg";
import sportCricketEditorial from "../assets/images/sport_cricket_editorial_1796830907139.jpg";
import sportTeamKits from "../assets/images/sport_team_kits_1796830907818.jpg";
import catMenSportswear from "../assets/images/cat_men_sportswear_1796902731286.jpg";
import catWomenSportswear from "../assets/images/cat_women_sportswear_1796902744876.jpg";
import catKidsSportswear from "../assets/images/cat_kids_sportswear_1796902733994.jpg";

export const MEDIA_ASSETS = {
  heroDisekAthletes,
  heroDisekStudio,
  heroDisekCategories,
  heroDisekAction,
  heroDisekTeams,
  heroCampaign: heroSportifyIndia,
  heroTricolourTeam,
  heroCustomStudio,
  sportMultiAction,
  studioBanner: studio3dBanner,
  cricketEditorial: sportCricketEditorial,
  teamKitsEditorial: sportTeamKits,
  categoryMen: catMenSportswear,
  categoryWomen: catWomenSportswear,
  categoryKids: catKidsSportswear
};

// Dedicated per-sport AI-generated imagery (served from client/public/images/sports/)
// See client/public/images/CREDITS.md for attribution & pending sports.
export const SPORT_EDITORIAL_GALLERY = {
  archery: ["/images/sports/archery/hero.jpg"],
  athletics: ["/images/sports/athletics/hero.jpg"],
  badminton: ["/images/sports/badminton/hero.jpg", "/images/sports/badminton/gallery-1.jpg"],
  basketball: ["/images/sports/basketball/hero.jpg"],
  boxing: ["/images/sports/boxing/hero.jpg"],
  chess: ["/images/sports/chess/hero.jpg"],
  cricket: ["/images/sports/cricket/hero.jpg"],
  football: ["/images/sports/football/hero.jpg", "/images/sports/football/gallery-1.jpg"],
  handball: ["/images/sports/handball/hero.jpg"],
  hockey: ["/images/sports/hockey/hero.jpg"],
  kabaddi: ["/images/sports/kabaddi/hero.jpg"],
  khokho: ["/images/sports/kho-kho/hero.jpg"],
  "kho-kho": ["/images/sports/kho-kho/hero.jpg"],
  swimming: ["/images/sports/swimming/hero.jpg"],
  tennis: ["/images/sports/tennis/hero.jpg"],
  volleyball: ["/images/sports/volleyball/hero.jpg"]
};

export function getCategoryPreviewImage(categoryId) {
  if (categoryId === "women") return catWomenSportswear;
  if (categoryId === "kids") return catKidsSportswear;
  return catMenSportswear;
}

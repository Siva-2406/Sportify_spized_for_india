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

export const SPORT_EDITORIAL_GALLERY = {
  cricket: [sportCricketEditorial, heroTricolourTeam, sportTeamKits],
  kabaddi: [sportTeamKits, sportMultiAction, heroTricolourTeam],
  khokho: [sportMultiAction, heroTricolourTeam, catKidsSportswear],
  badminton: [catWomenSportswear, sportMultiAction, heroCustomStudio],
  football: [heroTricolourTeam, sportTeamKits, heroSportifyIndia],
  archery: [catMenSportswear, sportMultiAction, heroCustomStudio],
  boxing: [heroSportifyIndia, catMenSportswear, sportMultiAction],
  athletics: [sportMultiAction, catWomenSportswear, heroTricolourTeam],
  hockey: [heroTricolourTeam, sportTeamKits, catMenSportswear],
  volleyball: [sportTeamKits, sportMultiAction, catWomenSportswear],
  chess: [heroCustomStudio, catKidsSportswear, catMenSportswear],
  swimming: [sportMultiAction, catWomenSportswear, catKidsSportswear],
  basketball: [heroSportifyIndia, heroTricolourTeam, sportTeamKits],
  handball: [sportTeamKits, heroTricolourTeam, catMenSportswear],
  tennis: [catWomenSportswear, catMenSportswear, heroCustomStudio]
};

export function getCategoryPreviewImage(categoryId) {
  if (categoryId === "women") return catWomenSportswear;
  if (categoryId === "kids") return catKidsSportswear;
  return catMenSportswear;
}

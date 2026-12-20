import { CricketPage, CricketCustomizer, cricketConfig } from "./Cricket";
import { KabaddiPage, KabaddiCustomizer, kabaddiConfig } from "./Kabaddi";
import { KhoKhoPage, KhoKhoCustomizer, khoKhoConfig } from "./KhoKho";
import { BadmintonPage, BadmintonCustomizer, badmintonConfig } from "./Badminton";
import { FootballPage, FootballCustomizer, footballConfig } from "./Football";
import { ArcheryPage, ArcheryCustomizer, archeryConfig } from "./Archery";
import { BoxingPage, BoxingCustomizer, boxingConfig } from "./Boxing";
import { AthleticsPage, AthleticsCustomizer, athleticsConfig } from "./Athletics";
import { HockeyPage, HockeyCustomizer, hockeyConfig } from "./Hockey";
import { VolleyballPage, VolleyballCustomizer, volleyballConfig } from "./Volleyball";
import { ChessPage, ChessCustomizer, chessConfig } from "./Chess";
import { SwimmingPage, SwimmingCustomizer, swimmingConfig } from "./Swimming";
import { BasketballPage, BasketballCustomizer, basketballConfig } from "./Basketball";
import { HandballPage, HandballCustomizer, handballConfig } from "./Handball";
import { TennisPage, TennisCustomizer, tennisConfig } from "./Tennis";

export const SPORT_REGISTRY = [
  { ...cricketConfig, PageComponent: CricketPage, CustomizerComponent: CricketCustomizer },
  { ...kabaddiConfig, PageComponent: KabaddiPage, CustomizerComponent: KabaddiCustomizer },
  { ...khoKhoConfig, PageComponent: KhoKhoPage, CustomizerComponent: KhoKhoCustomizer },
  { ...badmintonConfig, PageComponent: BadmintonPage, CustomizerComponent: BadmintonCustomizer },
  { ...footballConfig, PageComponent: FootballPage, CustomizerComponent: FootballCustomizer },
  { ...archeryConfig, PageComponent: ArcheryPage, CustomizerComponent: ArcheryCustomizer },
  { ...boxingConfig, PageComponent: BoxingPage, CustomizerComponent: BoxingCustomizer },
  { ...athleticsConfig, PageComponent: AthleticsPage, CustomizerComponent: AthleticsCustomizer },
  { ...hockeyConfig, PageComponent: HockeyPage, CustomizerComponent: HockeyCustomizer },
  { ...volleyballConfig, PageComponent: VolleyballPage, CustomizerComponent: VolleyballCustomizer },
  { ...chessConfig, PageComponent: ChessPage, CustomizerComponent: ChessCustomizer },
  { ...swimmingConfig, PageComponent: SwimmingPage, CustomizerComponent: SwimmingCustomizer },
  { ...basketballConfig, PageComponent: BasketballPage, CustomizerComponent: BasketballCustomizer },
  { ...handballConfig, PageComponent: HandballPage, CustomizerComponent: HandballCustomizer },
  { ...tennisConfig, PageComponent: TennisPage, CustomizerComponent: TennisCustomizer }
];

export const ALL_SPORTS = SPORT_REGISTRY;

export function getSportBySlug(slug) {
  if (!slug) return SPORT_REGISTRY[0];
  return (
    SPORT_REGISTRY.find(
      (sport) => sport.slug.toLowerCase() === String(slug).toLowerCase()
    ) || null
  );
}

export const ALL_CATALOG_PRODUCTS = SPORT_REGISTRY.flatMap((sport) =>
  sport.products.map((product) => ({
    ...product,
    sportName: sport.name,
    sportSlug: sport.slug,
    sportBannerAccent: sport.bannerAccent,
    sportCategoryTag: sport.categoryTag
  }))
);

export function getProductById(productId) {
  if (!productId) return null;
  return (
    ALL_CATALOG_PRODUCTS.find(
      (item) =>
        item.id === productId || String(item.backendProductId) === String(productId)
    ) || null
  );
}

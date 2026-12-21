import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const BRAND_SUFFIX = "DISEK – Spized for India";

const EXACT_TITLES = {
  "/": `${BRAND_SUFFIX} | Custom Sportswear & 3D Kit Studio`,
  "/sports": `All 15 Sports | ${BRAND_SUFFIX}`,
  "/products": `Catalogue | ${BRAND_SUFFIX}`,
  "/reviews": `Reviews & Ratings | ${BRAND_SUFFIX}`,
  "/wishlist": `Wishlist | ${BRAND_SUFFIX}`,
  "/cart": `Cart | ${BRAND_SUFFIX}`,
  "/checkout": `Checkout | ${BRAND_SUFFIX}`,
  "/login": `Sign In | ${BRAND_SUFFIX}`,
  "/register": `Create Account | ${BRAND_SUFFIX}`,
  "/orders": `My Orders | ${BRAND_SUFFIX}`,
  "/dashboard": `Dashboard | ${BRAND_SUFFIX}`,
  "/admin/login": `Admin Sign In | ${BRAND_SUFFIX}`,
  "/production": `Production Portal | ${BRAND_SUFFIX}`,
  "/team": `Team & Club Portal | ${BRAND_SUFFIX}`,
  "/support": `Support Portal | ${BRAND_SUFFIX}`,
  "/how-it-works": `How It Works | ${BRAND_SUFFIX}`,
  "/about": `About | ${BRAND_SUFFIX}`,
  "/contact": `Contact | ${BRAND_SUFFIX}`,
  "/faq": `FAQ | ${BRAND_SUFFIX}`,
  "/size-guide": `Size Guide | ${BRAND_SUFFIX}`
};

export function RouteTitleUpdater() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (EXACT_TITLES[pathname]) {
      document.title = EXACT_TITLES[pathname];
    } else if (pathname.startsWith("/admin")) {
      document.title = `Admin Portal | ${BRAND_SUFFIX}`;
    } else if (pathname.startsWith("/customize/")) {
      const sport = pathname.split("/")[2] || "cricket";
      const label = sport.charAt(0).toUpperCase() + sport.slice(1).replace(/-/g, " ");
      document.title = `${label} 3D Studio | ${BRAND_SUFFIX}`;
    } else if (pathname.startsWith("/sports/")) {
      const sport = pathname.split("/")[2] || "";
      const label = sport.charAt(0).toUpperCase() + sport.slice(1).replace(/-/g, " ");
      document.title = `${label} Kits | ${BRAND_SUFFIX}`;
    } else {
      document.title = `${BRAND_SUFFIX} | Custom Sportswear & 3D Kit Studio`;
    }
  }, [pathname]);

  return null;
}

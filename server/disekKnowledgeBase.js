/**
 * Verified static website knowledge for DISEK AI.
 * IMPORTANT: Never hardcode product prices or order statuses here —
 * prices, availability, and orders MUST always be fetched live from MySQL.
 */

const DISEK_BRAND_INFO = {
  name: "DISEK",
  fullName: "DISEK – SPIZED FOR INDIA",
  category: "Custom multi-sport sportswear e-commerce with interactive 3D garment customization",
  supportEmail: "support@disek.in",
  freeShippingThresholdINR: 2000,
  standardShippingFeeINR: 99,
  defectReplacementDays: 7,
  languages: [
    "English (en)",
    "Tamil / Tanglish (ta)",
    "Hindi (hi)",
    "Telugu (te)",
    "Bengali (bn)",
    "Marathi (mr)"
  ]
};

const DISEK_SITE_ROUTES = [
  { name: "Homepage", route: "/", description: "Overview, hero slider, Dedicated Sport Divisions Bento Grid, categories, featured kits, AI teaser, and FAQs." },
  { name: "All 15 Sports Directory", route: "/sports", description: "Browse all 15 sport divisions with real photography, filters, and template counts." },
  { name: "Product Catalogue / Shop", route: "/products", description: "Filter and search all active sportswear kits by sport, category (Men/Women/Kids), size, and INR price." },
  { name: "3D Customization Studio", route: "/customize/cricket", description: "Interactive 3D jersey studio (supports /customize/<sportSlug> and /studio/<sportSlug>). Choose colours, patterns, sleeves, collars, names, numbers, and logo uploads. Garments without a 3D mesh automatically fall back to our 2D customizer." },
  { name: "Size Guide (cm & inches)", route: "/size-guide", description: "Complete size charts for Men (XS–4XL), Women contoured (XS–3XL), and Kids/Youth (2–3Y through 16Y) with cm/inches toggle and How to Measure tips." },
  { name: "Team & Club Portal", route: "/team", description: "Create teams, build player rosters with duplicate jersey number protection, and submit bulk quotation requests." },
  { name: "Shopping Cart", route: "/cart", description: "Review customized kits, sizes, quantities, free-shipping progress, and totals in INR." },
  { name: "Checkout & Payment", route: "/checkout", description: "3-step checkout with saved delivery addresses, interactive map pin picker, and Cash on Delivery (COD) / test payment options." },
  { name: "My Orders & Tracking", route: "/orders", description: "View order history, live tracking timeline, downloadable PDF proof, and order actions (sign-in required)." },
  { name: "Customer Dashboard", route: "/dashboard", description: "Manage profile details, saved delivery addresses, saved 3D designs, and customize website theme (4 themes × Light/Dark)." },
  { name: "Customer Reviews", route: "/reviews", description: "Read verified reviews filtered by sport, product, and rating." },
  { name: "Wishlist", route: "/wishlist", description: "Save favourite sportswear kits for later." },
  { name: "How It Works", route: "/how-it-works", description: "Step-by-step overview from choosing a sport to receiving custom teamwear." },
  { name: "FAQ", route: "/faq", description: "Frequently asked questions covering sports, 3D customization, sizing, and orders." },
  { name: "Contact Support / Bulk Enquiry", route: "/contact", description: "Reach the DISEK support team or submit a bulk team enquiry." },
  { name: "About DISEK", route: "/about", description: "Brand mission and overview." },
  { name: "Shipping & Returns Policy", route: "/shipping-returns", description: "Shipping thresholds and custom print replacement policy." },
  { name: "Sign In / Register", route: "/login", description: "Customer email/password and Google Sign-In (register at /register)." }
];

const DISEK_SIZE_SUMMARY = [
  "Men / Gents: Jerseys & Polos XS–4XL (chest 88–140 cm), Singlets XS–3XL, Shorts & Trousers XS–3XL, Swim Jammers XS–XXL.",
  "Women / Ladies: Contoured Jerseys & Polos XS–3XL (bust 80–127 cm), Singlets & Dresses XS–XXL, Shorts/Trousers/Pleated Skirts XS–XXL, One-Piece Swimwear XS–XXL.",
  "Kids / Junior (All Age Bands): 2–3Y (Toddler), 4–5Y (Sub-Jr), 6–7Y (U-8), 8–9Y (U-10), 10–11Y (U-12), 12–13Y (U-14), 14–15Y (U-16), and 16Y (Youth XL) across jerseys, singlets, bottoms, and swimwear (4–16Y).",
  "Unit toggle: /size-guide supports switching every measurement cleanly between centimetres (cm) and inches."
];

const DISEK_CUSTOMIZATION_GUIDE = [
  "1. Pick any of the 15 sports from /sports or the homepage Dedicated Sport Divisions.",
  "2. Open its 3D Studio (/customize/<sportSlug>).",
  "3. Switch between body, secondary, sleeve, collar, and accent colours.",
  "4. Choose from supported patterns, sleeve lengths, collar styles, fabrics, and Men/Women/Kids cuts.",
  "5. Add custom player names, jersey numbers, and upload team/sponsor logos (PNG, JPG, or WebP).",
  "6. Preview in interactive 360° 3D (where a GLB model is available; garments without a 3D GLB automatically use our 2D customizer fallback).",
  "7. Save your design to your account dashboard or add directly to the Cart (server computes all final INR totals)."
];

const DISEK_TEAM_BULK_GUIDE = [
  "Open the Team & Club Portal (/team) or submit a Bulk Enquiry at /contact.",
  "Create your team profile, choose your sport & colours, and build a player roster with individual names, sizes, and unique jersey numbers.",
  "Submit a bulk quotation request. Exact minimum quantities and bulk discounts are confirmed by the DISEK team on quotation approval (never promised automatically)."
];

function detectMessageLanguage(text, requestedCode = "en") {
  const s = String(text || "");
  if (/[\u0B80-\u0BFF]/.test(s)) return { code: "ta", label: "Tamil (தமிழ்)" };
  if (/[\u0900-\u097F]/.test(s)) return { code: "hi", label: "Hindi (हिन्दी)" };
  if (/[\u0C00-\u0C7F]/.test(s)) return { code: "te", label: "Telugu (తెలుగు)" };
  if (/[\u0C80-\u0CFF]/.test(s)) return { code: "kn", label: "Kannada (ಕನ್ನಡ)" };
  if (/[\u0D00-\u0D7F]/.test(s)) return { code: "ml", label: "Malayalam (മലയാളം)" };
  if (/[\u0980-\u09FF]/.test(s)) return { code: "bn", label: "Bengali (বাংলা)" };

  // Detect common Tanglish (Tamil written in Latin script)
  if (/\b(eppadi|epdi|enna|evlo|evvalavu|vilai|sollunga|venum|irukka|iruku|pannalam|pannurathu|ungal|vanakkam|nandri|seri|kidaikuma)\b/i.test(s)) {
    return { code: "ta-Latn", label: "Tanglish (mixed Tamil & English in Latin script)" };
  }

  const map = {
    en: "English",
    ta: "Tamil (தமிழ்)",
    hi: "Hindi (हिन्दी)",
    te: "Telugu (తెలుగు)",
    kn: "Kannada (ಕನ್ನಡ)",
    ml: "Malayalam (മലയാളം)",
    bn: "Bengali (বাংলা)",
    mr: "Marathi (मराठी)"
  };
  return { code: requestedCode || "en", label: map[requestedCode] || "English" };
}

function buildStaticKnowledgeDocuments() {
  return [
    {
      sourceKey: "policies",
      documentRef: "site:brand",
      title: "About DISEK – Spized for India",
      sportSlug: null,
      content: [
        `${DISEK_BRAND_INFO.fullName} is a custom sportswear e-commerce platform built with interactive 3D jersey customization.`,
        `Supports individuals, schools, colleges, academies, clubs, and tournament teams across 15 sports.`,
        `Support email: ${DISEK_BRAND_INFO.supportEmail}.`,
        `Interface languages available in navbar: ${DISEK_BRAND_INFO.languages.join(", ")}.`
      ].join("\n")
    },
    {
      sourceKey: "policies",
      documentRef: "site:shipping-returns",
      title: "Shipping, Returns & Payments",
      sportSlug: null,
      content: [
        `Free standard shipping on orders above ₹${DISEK_BRAND_INFO.freeShippingThresholdINR}.`,
        `Orders below ₹${DISEK_BRAND_INFO.freeShippingThresholdINR} carry a flat ₹${DISEK_BRAND_INFO.standardShippingFeeINR} shipping fee.`,
        `Custom printed defect or wrong-size replacements: contact ${DISEK_BRAND_INFO.supportEmail} with your Order ID within ${DISEK_BRAND_INFO.defectReplacementDays} days of delivery.`,
        `Payment methods: Cash on Delivery (COD) is available. Online payment (Razorpay) depends on live server configuration; all final order totals are computed server-side in INR.`
      ].join("\n")
    },
    {
      sourceKey: "studio",
      documentRef: "site:routes",
      title: "DISEK Website Pages & Navigation",
      sportSlug: null,
      content: DISEK_SITE_ROUTES.map((r) => `- ${r.name} (${r.route}): ${r.description}`).join("\n")
    },
    {
      sourceKey: "studio",
      documentRef: "site:size-guide",
      title: "Size Guide (Men, Women & Kids All Ages)",
      sportSlug: null,
      content: DISEK_SIZE_SUMMARY.join("\n")
    },
    {
      sourceKey: "studio",
      documentRef: "site:team-bulk",
      title: "Team & Bulk Orders Guide",
      sportSlug: null,
      content: DISEK_TEAM_BULK_GUIDE.join("\n")
    }
  ];
}

function buildCompactSiteContext() {
  return [
    `Brand: ${DISEK_BRAND_INFO.fullName} — ${DISEK_BRAND_INFO.category}.`,
    `Shipping: Free over ₹${DISEK_BRAND_INFO.freeShippingThresholdINR}; flat ₹${DISEK_BRAND_INFO.standardShippingFeeINR} below. Replacements within ${DISEK_BRAND_INFO.defectReplacementDays} days for print/size defects.`,
    `Support: ${DISEK_BRAND_INFO.supportEmail} | Contact page: /contact.`,
    `Website Routes: ${DISEK_SITE_ROUTES.map((r) => `${r.name} (${r.route})`).join("; ")}.`,
    `Size Guide (/size-guide): ${DISEK_SIZE_SUMMARY.join(" ")}`,
    `3D Customization (/customize/cricket): ${DISEK_CUSTOMIZATION_GUIDE.join(" ")}`,
    `Team & Bulk Orders (/team): ${DISEK_TEAM_BULK_GUIDE.join(" ")}`
  ].join("\n");
}

module.exports = {
  DISEK_BRAND_INFO,
  DISEK_SITE_ROUTES,
  DISEK_SIZE_SUMMARY,
  DISEK_CUSTOMIZATION_GUIDE,
  DISEK_TEAM_BULK_GUIDE,
  detectMessageLanguage,
  buildStaticKnowledgeDocuments,
  buildCompactSiteContext
};

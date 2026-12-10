export const CUSTOMER_CATEGORIES = {
  men: {
    id: "men",
    label: "Men / Gents",
    shortLabel: "Men",
    badgeNote: "Pro Athletic Cut",
    description:
      "Broad-shoulder, straight-torso athletic cuts engineered for senior men's clubs, college teams, and competitive tournaments across India.",
    chestRangeCm: "88–132 cm",
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
    fits: ["Athletic Fit", "Regular Fit", "Relaxed Match Fit", "Pro Compression"],
    recommendedFor: "Men's clubs, corporate leagues, college squads & senior academies"
  },
  women: {
    id: "women",
    label: "Women / Ladies",
    shortLabel: "Women",
    badgeNote: "Contoured Women's Fit",
    description:
      "Anatomically contoured shoulder-to-waist drape with balanced hip ease, sculpted armhole mobility, and tailored neckline options for Indian female athletes.",
    chestRangeCm: "80–118 cm",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    fits: ["Women's Contoured Fit", "Women's Athletic Taper", "Court Comfort Fit"],
    recommendedFor: "Women's collegiate teams, state championships & club leagues"
  },
  kids: {
    id: "kids",
    label: "Kids / Junior",
    shortLabel: "Kids",
    badgeNote: "Youth Age Sizing (4–15Y)",
    description:
      "Lightweight, breathable junior sportswear scaled specifically for school students, sub-junior academies, and youth festival tournaments.",
    chestRangeCm: "60–90 cm",
    sizes: ["4–5Y", "6–7Y", "8–9Y", "10–11Y", "12–13Y", "14–15Y"],
    fits: ["Junior Regular Fit", "Junior Active Fit"],
    recommendedFor: "Schools, U-12 to U-15 academies & inter-school tournaments"
  }
};

export const CATEGORY_LIST = [
  CUSTOMER_CATEGORIES.men,
  CUSTOMER_CATEGORIES.women,
  CUSTOMER_CATEGORIES.kids
];

export const CATEGORY_IDS = ["men", "women", "kids"];

export function normalizeCustomerCategory(raw) {
  const value = String(raw || "").trim().toLowerCase();
  if (["women", "woman", "ladies", "lady", "female", "girls"].includes(value)) {
    return "women";
  }
  if (["kids", "kid", "junior", "juniors", "youth", "children", "child", "boys"].includes(value)) {
    return "kids";
  }
  return "men";
}

export function getCustomerCategoryMeta(categoryId) {
  return CUSTOMER_CATEGORIES[normalizeCustomerCategory(categoryId)];
}

export function getSizesForProductAndCategory(product, categoryId = "men") {
  const cat = normalizeCustomerCategory(categoryId);
  if (cat === "kids") {
    return [...CUSTOMER_CATEGORIES.kids.sizes];
  }
  const baseSizes = Array.isArray(product?.sizes) && product.sizes.length > 0
    ? product.sizes.filter((s) => !String(s).includes("Y"))
    : CUSTOMER_CATEGORIES[cat].sizes;

  if (cat === "women") {
    const allowedWomen = new Set(CUSTOMER_CATEGORIES.women.sizes);
    const filtered = baseSizes.filter((s) => allowedWomen.has(s));
    return filtered.length > 0 ? filtered : [...CUSTOMER_CATEGORIES.women.sizes];
  }
  return baseSizes.length > 0 ? baseSizes : [...CUSTOMER_CATEGORIES.men.sizes];
}

const ADULT_TO_KIDS_MAP = {
  XS: "6–7Y",
  S: "8–9Y",
  M: "10–11Y",
  L: "12–13Y",
  XL: "14–15Y",
  XXL: "14–15Y",
  "3XL": "14–15Y"
};

const KIDS_TO_ADULT_MAP = {
  "4–5Y": "XS",
  "6–7Y": "XS",
  "8–9Y": "S",
  "10–11Y": "M",
  "12–13Y": "L",
  "14–15Y": "L"
};

export function mapCompatibleSize(prevSize, targetSizes, targetCategory = "men") {
  const list = Array.isArray(targetSizes) && targetSizes.length > 0
    ? targetSizes
    : CUSTOMER_CATEGORIES[normalizeCustomerCategory(targetCategory)].sizes;

  if (prevSize && list.includes(prevSize)) {
    return prevSize;
  }

  const cat = normalizeCustomerCategory(targetCategory);
  if (cat === "kids") {
    const mapped = ADULT_TO_KIDS_MAP[prevSize] || "10–11Y";
    return list.includes(mapped) ? mapped : list[Math.min(3, list.length - 1)];
  }

  if (prevSize && KIDS_TO_ADULT_MAP[prevSize]) {
    const mapped = KIDS_TO_ADULT_MAP[prevSize];
    if (list.includes(mapped)) return mapped;
  }

  if (prevSize === "3XL" && list.includes("XXL")) return "XXL";
  return list.includes("M") ? "M" : list[Math.floor(list.length / 2)] || list[0];
}

export function getFitsForProductAndCategory(product, categoryId = "men") {
  const cat = normalizeCustomerCategory(categoryId);
  const catFits = CUSTOMER_CATEGORIES[cat].fits;
  const prodFits = Array.isArray(product?.fits) ? product.fits : [];
  const merged = [...catFits];
  for (const fit of prodFits) {
    if (!merged.includes(fit)) merged.push(fit);
  }
  return merged;
}

export function isGarmentPrimaryForCategory(garmentType, categoryId = "men") {
  const cat = normalizeCustomerCategory(categoryId);
  if (garmentType === "skirt" || garmentType === "dress") {
    return cat !== "men";
  }
  return true;
}

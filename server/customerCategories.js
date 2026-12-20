const KIDS_SIZES = [
  "4\u20135Y",
  "6\u20137Y",
  "8\u20139Y",
  "10\u201311Y",
  "12\u201313Y",
  "14\u201315Y"
];

const MEN_SIZES = [
  "XS", "S", "M", "L", "XL", "XXL", "3XL"
];

const WOMEN_SIZES = [
  "XS", "S", "M", "L", "XL", "XXL"
];

const VALID_CATEGORIES = ["men", "women", "kids"];

const CATEGORY_FITS = {
  men: [
    "Athletic Fit",
    "Regular Fit",
    "Relaxed Match Fit",
    "Pro Compression"
  ],
  women: [
    "Women's Contoured Fit",
    "Women's Athletic Taper",
    "Court Comfort Fit"
  ],
  kids: [
    "Junior Regular Fit",
    "Junior Active Fit"
  ]
};

function getAllowedSizes(product, category) {
  if (!VALID_CATEGORIES.includes(category)) return [];

  if (
    category === "men" &&
    ["skirt", "dress"].includes(product.garmentType)
  ) {
    return [];
  }

  if (category === "kids") return [...KIDS_SIZES];

  const baseSizes = Array.isArray(product.sizes)
    ? product.sizes.filter(size => !String(size).includes("Y"))
    : [];

  if (category === "women") {
    const matching = baseSizes.filter(
      size => WOMEN_SIZES.includes(size)
    );

    return matching.length ? matching : [...WOMEN_SIZES];
  }

  return baseSizes.length ? baseSizes : [...MEN_SIZES];
}

function getAllowedFits(product, category) {
  if (!VALID_CATEGORIES.includes(category)) return [];

  return [...new Set([
    ...CATEGORY_FITS[category],
    ...(Array.isArray(product.fits) ? product.fits : [])
  ])];
}

module.exports = {
  getAllowedSizes,
  getAllowedFits,
  VALID_CATEGORIES
};
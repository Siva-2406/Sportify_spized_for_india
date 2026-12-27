import { normalizeCustomerCategory } from "./customerCategories.js";

export const CATEGORY_SIZE_CHARTS = {
  men: {
    jersey: {
      categoryId: "men",
      label: "Men's Jerseys, Polos & T-Shirts",
      note: "Relaxed athletic chest room for match comfort. Size down for a tighter pro fit.",
      columns: ["Size", "Chest", "Waist", "Length", "Shoulder", "Suggested Height"],
      rows: [
        ["XS", "88–92", "74–78", "65", "41", "160–167"],
        ["S", "93–98", "79–84", "68", "43", "167–173"],
        ["M", "99–104", "85–90", "71", "45", "173–178"],
        ["L", "105–110", "91–96", "74", "47", "178–184"],
        ["XL", "111–116", "97–102", "77", "49", "184–189"],
        ["XXL", "117–124", "103–110", "79", "51", "188–194"],
        ["3XL", "125–132", "111–118", "81", "53", "190–198"],
        ["4XL", "133–140", "119–126", "83", "55", "192–200"]
      ]
    },
    singlet: {
      categoryId: "men",
      label: "Men's Singlets, Vests & Sleeveless Kits",
      note: "Athletic tapered torso with generous armhole clearance for Kabaddi, Athletics & Boxing.",
      columns: ["Size", "Chest", "Length", "Armhole", "Suggested Height"],
      rows: [
        ["XS", "86–90", "64", "22", "160–167"],
        ["S", "91–96", "67", "23", "167–173"],
        ["M", "97–102", "70", "24", "173–178"],
        ["L", "103–108", "73", "25", "178–184"],
        ["XL", "109–114", "76", "26", "184–189"],
        ["XXL", "115–122", "78", "27", "188–194"],
        ["3XL", "123–130", "80", "28", "190–198"]
      ]
    },
    bottoms: {
      categoryId: "men",
      label: "Men's Shorts, Track Pants & Trousers",
      note: "Outseam shows Shorts / Full-Length Trousers. Elasticated waistbands stretch +6 cm comfortably.",
      columns: ["Size", "Waist", "Hip", "Outseam (Short / Full)", "Inseam (Full)"],
      rows: [
        ["XS", "70–75", "88–93", "43 / 97", "72"],
        ["S", "76–81", "94–99", "45 / 100", "74"],
        ["M", "82–87", "100–105", "47 / 103", "76"],
        ["L", "88–93", "106–111", "49 / 106", "78"],
        ["XL", "94–99", "112–117", "51 / 109", "80"],
        ["XXL", "100–107", "118–125", "53 / 111", "81"],
        ["3XL", "108–116", "126–134", "55 / 113", "82"]
      ]
    },
    swimsuit: {
      categoryId: "men",
      label: "Men's Competitive Swim Jammers",
      note: "Hydrodynamic compression fit. Between sizes? Size up for training comfort.",
      columns: ["Size", "Waist", "Hip", "Thigh", "Outseam"],
      rows: [
        ["XS", "68–73", "84–89", "48–51", "40"],
        ["S", "74–79", "90–95", "52–55", "42"],
        ["M", "80–85", "96–101", "56–59", "44"],
        ["L", "86–91", "102–107", "60–63", "46"],
        ["XL", "92–98", "108–114", "64–67", "48"],
        ["XXL", "99–106", "115–122", "68–71", "50"]
      ]
    }
  },
  women: {
    jersey: {
      categoryId: "women",
      label: "Women's Contoured Jerseys, Polos & T-Shirts",
      note: "Tailored shoulder-to-waist contour with balanced hip ease for unrestricted court and field motion.",
      columns: ["Size", "Bust", "Waist", "Hip", "Length", "Shoulder"],
      rows: [
        ["XS", "80–84", "64–68", "86–90", "59", "36"],
        ["S", "85–89", "69–73", "91–95", "61", "37.5"],
        ["M", "90–95", "74–79", "96–101", "63", "39"],
        ["L", "96–102", "80–86", "102–108", "65", "40.5"],
        ["XL", "103–109", "87–94", "109–116", "67", "42"],
        ["XXL", "110–118", "95–103", "117–124", "69", "44"],
        ["3XL", "119–127", "104–112", "125–132", "71", "45.5"]
      ]
    },
    singlet: {
      categoryId: "women",
      label: "Women's Singlets, Tanks & Match Dresses",
      note: "Length lists Singlet / Full Athletic Match Dress.",
      columns: ["Size", "Bust", "Waist", "Hip", "Length (Top / Dress)"],
      rows: [
        ["XS", "79–83", "63–67", "86–90", "58 / 76"],
        ["S", "84–88", "68–72", "91–95", "60 / 79"],
        ["M", "89–94", "73–78", "96–101", "62 / 82"],
        ["L", "95–101", "79–85", "102–108", "64 / 85"],
        ["XL", "102–108", "86–93", "109–116", "66 / 88"],
        ["XXL", "109–116", "94–101", "117–124", "68 / 90"]
      ]
    },
    bottoms: {
      categoryId: "women",
      label: "Women's Shorts, Trousers & Pleated Skirts",
      note: "Built-in inner compression shorts included on Tennis & Badminton skirts.",
      columns: ["Size", "Waist", "Hip", "Outseam (Skirt / Trouser)", "Inseam (Short)"],
      rows: [
        ["XS", "62–66", "86–90", "33 / 93", "10"],
        ["S", "67–71", "91–95", "34 / 95", "10.5"],
        ["M", "72–77", "96–101", "36 / 97", "11"],
        ["L", "78–84", "102–108", "38 / 99", "11.5"],
        ["XL", "85–92", "109–116", "39 / 101", "12"],
        ["XXL", "93–100", "117–124", "41 / 103", "12.5"]
      ]
    },
    swimsuit: {
      categoryId: "women",
      label: "Women's Competitive One-Piece Swimwear",
      note: "Measure torso loop from shoulder, down front, between legs, and back up to the same shoulder.",
      columns: ["Size", "Bust", "Waist", "Hip", "Torso Loop"],
      rows: [
        ["XS", "78–83", "60–65", "84–89", "140–145"],
        ["S", "84–89", "66–71", "90–95", "146–151"],
        ["M", "90–95", "72–77", "96–101", "152–157"],
        ["L", "96–102", "78–84", "102–108", "158–163"],
        ["XL", "103–109", "85–91", "109–115", "164–170"],
        ["XXL", "110–116", "92–98", "116–122", "171–176"]
      ]
    }
  },
  kids: {
    jersey: {
      categoryId: "kids",
      label: "Kids / Junior Jerseys, Polos & T-Shirts (All Ages 2–16Y)",
      note: "Choose by chest measurement & height first — age labels are guidance for growing athletes.",
      columns: ["Age Band", "Chest", "Waist", "Length", "Shoulder", "Height"],
      rows: [
        ["2–3Y (Toddler)", "54–57", "50–52", "39", "27", "92–103"],
        ["4–5Y (Sub-Jr)", "60–64", "52–55", "44", "30", "104–112"],
        ["6–7Y (U-8)", "65–69", "56–59", "48", "32", "113–124"],
        ["8–9Y (U-10)", "70–74", "60–63", "52", "34", "125–136"],
        ["10–11Y (U-12)", "75–79", "64–67", "56", "36", "137–148"],
        ["12–13Y (U-14)", "80–84", "68–71", "60", "38", "149–158"],
        ["14–15Y (U-16)", "85–90", "72–76", "63", "40", "159–168"],
        ["16Y (Youth XL)", "91–95", "77–80", "66", "42", "169–174"]
      ]
    },
    singlet: {
      categoryId: "kids",
      label: "Kids / Junior Singlets & Match Tops (All Ages 2–16Y)",
      note: "Lightweight breathable drape for school sports days and U-10 to U-16 athletics.",
      columns: ["Age Band", "Chest", "Length", "Height"],
      rows: [
        ["2–3Y (Toddler)", "52–55", "37", "92–103"],
        ["4–5Y (Sub-Jr)", "58–62", "42", "104–112"],
        ["6–7Y (U-8)", "63–67", "46", "113–124"],
        ["8–9Y (U-10)", "68–72", "50", "125–136"],
        ["10–11Y (U-12)", "73–77", "54", "137–148"],
        ["12–13Y (U-14)", "78–82", "58", "149–158"],
        ["14–15Y (U-16)", "83–88", "61", "159–168"],
        ["16Y (Youth XL)", "89–93", "64", "169–174"]
      ]
    },
    bottoms: {
      categoryId: "kids",
      label: "Kids / Junior Shorts, Skirts & Track Pants (All Ages 2–16Y)",
      note: "Drawcord + soft elastic waistbands keep growing athletes comfortable all season.",
      columns: ["Age Band", "Waist", "Hip", "Outseam (Short / Full)", "Height"],
      rows: [
        ["2–3Y (Toddler)", "48–51", "55–59", "23 / 54", "92–103"],
        ["4–5Y (Sub-Jr)", "52–55", "60–64", "26 / 62", "104–112"],
        ["6–7Y (U-8)", "56–59", "65–69", "29 / 69", "113–124"],
        ["8–9Y (U-10)", "60–63", "70–74", "32 / 76", "125–136"],
        ["10–11Y (U-12)", "64–67", "75–79", "35 / 83", "137–148"],
        ["12–13Y (U-14)", "68–71", "80–85", "38 / 89", "149–158"],
        ["14–15Y (U-16)", "72–76", "86–91", "41 / 94", "159–168"],
        ["16Y (Youth XL)", "77–80", "92–96", "43 / 98", "169–174"]
      ]
    },
    swimsuit: {
      categoryId: "kids",
      label: "Kids / Junior Competitive Swimwear (All Ages 4–16Y)",
      note: "Chlorine-resistant stretch fabric — prioritize torso loop measurement for one-piece suits.",
      columns: ["Age Band", "Chest", "Waist", "Torso Loop", "Height"],
      rows: [
        ["4–5Y (Sub-Jr)", "56–60", "50–53", "104–110", "104–112"],
        ["6–7Y (U-8)", "61–65", "54–57", "111–118", "113–124"],
        ["8–9Y (U-10)", "66–70", "58–61", "119–127", "125–136"],
        ["10–11Y (U-12)", "71–75", "62–65", "128–135", "137–148"],
        ["12–13Y (U-14)", "76–80", "66–69", "136–143", "149–158"],
        ["14–15Y (U-16)", "81–85", "70–73", "144–150", "159–168"],
        ["16Y (Youth XL)", "86–89", "74–76", "151–156", "169–174"]
      ]
    }
  }
};

export const MEASURE_TIPS = [
  {
    title: "Chest / Bust",
    detail: "Wrap a soft tape horizontally around the fullest part of the chest/bust under the arms, keeping the tape level."
  },
  {
    title: "Waist",
    detail: "Measure around the natural narrowest waistline without pulling tight. Relax your breath before reading."
  },
  {
    title: "Hip",
    detail: "Stand with feet together and measure around the widest part of the seat/hips, parallel to the floor."
  },
  {
    title: "Length & Height",
    detail: "Measure jersey length from the highest shoulder seam straight down to the hem; measure kids barefoot against a wall."
  }
];

export const SIZE_CHARTS = CATEGORY_SIZE_CHARTS.men;

export function getChartKeyForGarment(garmentType) {
  if (["swimsuit", "swimcap"].includes(garmentType)) return "swimsuit";
  if (["shorts", "trousers", "skirt", "jammers"].includes(garmentType)) return "bottoms";
  if (garmentType === "singlet" || garmentType === "dress") return "singlet";
  return "jersey";
}

export function getSizeChartForGarment(garmentType, customerCategory = "men") {
  const cat = normalizeCustomerCategory(customerCategory);
  const key = getChartKeyForGarment(garmentType);
  return CATEGORY_SIZE_CHARTS[cat]?.[key] || CATEGORY_SIZE_CHARTS.men[key];
}

export function convertMeasurementCell(cell, unit = "cm") {
  if (unit === "cm") return cell;
  return String(cell).replace(/\d+(\.\d+)?/g, (m) => (Number(m) / 2.54).toFixed(1));
}

import { normalizeCustomerCategory } from "./customerCategories.js";

export const CATEGORY_SIZE_CHARTS = {
  men: {
    jersey: {
      categoryId: "men",
      label: "Men's Jerseys, Polos & T-Shirts (cm)",
      columns: ["Size", "Chest (cm)", "Length (cm)", "Shoulder (cm)"],
      rows: [
        ["XS", "88–92", "65", "41"],
        ["S", "93–98", "68", "43"],
        ["M", "99–104", "71", "45"],
        ["L", "105–110", "74", "47"],
        ["XL", "111–116", "77", "49"],
        ["XXL", "117–124", "79", "51"],
        ["3XL", "125–132", "81", "53"]
      ]
    },
    singlet: {
      categoryId: "men",
      label: "Men's Singlets & Sleeveless Kits (cm)",
      columns: ["Size", "Chest (cm)", "Length (cm)", "Armhole (cm)"],
      rows: [
        ["XS", "86–90", "64", "22"],
        ["S", "91–96", "67", "23"],
        ["M", "97–102", "70", "24"],
        ["L", "103–108", "73", "25"],
        ["XL", "109–114", "76", "26"],
        ["XXL", "115–122", "78", "27"]
      ]
    },
    bottoms: {
      categoryId: "men",
      label: "Men's Shorts & Trousers (cm)",
      columns: ["Size", "Waist (cm)", "Hip (cm)", "Outseam (cm)"],
      rows: [
        ["XS", "70–75", "88–93", "43 / 97"],
        ["S", "76–81", "94–99", "45 / 100"],
        ["M", "82–87", "100–105", "47 / 103"],
        ["L", "88–93", "106–111", "49 / 106"],
        ["XL", "94–99", "112–117", "51 / 109"],
        ["XXL", "100–107", "118–125", "53 / 111"]
      ]
    },
    swimsuit: {
      categoryId: "men",
      label: "Men's Competitive Swim Jammers (cm)",
      columns: ["Size", "Waist (cm)", "Hip (cm)", "Outseam (cm)"],
      rows: [
        ["XS", "68–73", "84–89", "40"],
        ["S", "74–79", "90–95", "42"],
        ["M", "80–85", "96–101", "44"],
        ["L", "86–91", "102–107", "46"],
        ["XL", "92–98", "108–114", "48"]
      ]
    }
  },
  women: {
    jersey: {
      categoryId: "women",
      label: "Women's Contoured Jerseys & Polos (cm)",
      columns: ["Size", "Bust (cm)", "Waist (cm)", "Length (cm)", "Shoulder (cm)"],
      rows: [
        ["XS", "80–84", "64–68", "59", "36"],
        ["S", "85–89", "69–73", "61", "37.5"],
        ["M", "90–95", "74–79", "63", "39"],
        ["L", "96–102", "80–86", "65", "40.5"],
        ["XL", "103–109", "87–94", "67", "42"],
        ["XXL", "110–118", "95–103", "69", "44"]
      ]
    },
    singlet: {
      categoryId: "women",
      label: "Women's Singlets, Tanks & Match Dresses (cm)",
      columns: ["Size", "Bust (cm)", "Waist (cm)", "Length (cm)"],
      rows: [
        ["XS", "79–83", "63–67", "58 / 76"],
        ["S", "84–88", "68–72", "60 / 79"],
        ["M", "89–94", "73–78", "62 / 82"],
        ["L", "95–101", "79–85", "64 / 85"],
        ["XL", "102–108", "86–93", "66 / 88"],
        ["XXL", "109–116", "94–101", "68 / 90"]
      ]
    },
    bottoms: {
      categoryId: "women",
      label: "Women's Shorts, Trousers & Pleated Skirts (cm)",
      columns: ["Size", "Waist (cm)", "Hip (cm)", "Outseam (cm)"],
      rows: [
        ["XS", "62–66", "86–90", "33 / 93"],
        ["S", "67–71", "91–95", "34 / 95"],
        ["M", "72–77", "96–101", "36 / 97"],
        ["L", "78–84", "102–108", "38 / 99"],
        ["XL", "85–92", "109–116", "39 / 101"],
        ["XXL", "93–100", "117–124", "41 / 103"]
      ]
    },
    swimsuit: {
      categoryId: "women",
      label: "Women's Competitive One-Piece Swimwear (cm)",
      columns: ["Size", "Bust (cm)", "Waist (cm)", "Torso Loop (cm)"],
      rows: [
        ["XS", "78–83", "60–65", "140–145"],
        ["S", "84–89", "66–71", "146–151"],
        ["M", "90–95", "72–77", "152–157"],
        ["L", "96–102", "78–84", "158–163"],
        ["XL", "103–109", "85–91", "164–170"]
      ]
    }
  },
  kids: {
    jersey: {
      categoryId: "kids",
      label: "Kids / Junior Jerseys & T-Shirts (cm by Age)",
      columns: ["Size / Age", "Chest (cm)", "Length (cm)", "Height (cm)"],
      rows: [
        ["4–5Y", "60–64", "44", "104–112"],
        ["6–7Y", "65–69", "48", "113–124"],
        ["8–9Y", "70–74", "52", "125–136"],
        ["10–11Y", "75–79", "56", "137–148"],
        ["12–13Y", "80–84", "60", "149–158"],
        ["14–15Y", "85–90", "63", "159–168"]
      ]
    },
    singlet: {
      categoryId: "kids",
      label: "Kids / Junior Singlets & Match Tops (cm by Age)",
      columns: ["Size / Age", "Chest (cm)", "Length (cm)", "Height (cm)"],
      rows: [
        ["4–5Y", "58–62", "42", "104–112"],
        ["6–7Y", "63–67", "46", "113–124"],
        ["8–9Y", "68–72", "50", "125–136"],
        ["10–11Y", "73–77", "54", "137–148"],
        ["12–13Y", "78–82", "58", "149–158"],
        ["14–15Y", "83–88", "61", "159–168"]
      ]
    },
    bottoms: {
      categoryId: "kids",
      label: "Kids / Junior Shorts, Skirts & Track Pants (cm by Age)",
      columns: ["Size / Age", "Waist (cm)", "Hip (cm)", "Outseam (cm)"],
      rows: [
        ["4–5Y", "52–55", "60–64", "26 / 62"],
        ["6–7Y", "56–59", "65–69", "29 / 69"],
        ["8–9Y", "60–63", "70–74", "32 / 76"],
        ["10–11Y", "64–67", "75–79", "35 / 83"],
        ["12–13Y", "68–71", "80–85", "38 / 89"],
        ["14–15Y", "72–76", "86–91", "41 / 94"]
      ]
    },
    swimsuit: {
      categoryId: "kids",
      label: "Kids / Junior Competitive Swimwear (cm by Age)",
      columns: ["Size / Age", "Chest (cm)", "Waist (cm)", "Torso Loop (cm)"],
      rows: [
        ["4–5Y", "56–60", "50–53", "104–110"],
        ["6–7Y", "61–65", "54–57", "111–118"],
        ["8–9Y", "66–70", "58–61", "119–127"],
        ["10–11Y", "71–75", "62–65", "128–135"],
        ["12–13Y", "76–80", "66–69", "136–143"],
        ["14–15Y", "81–85", "70–73", "144–150"]
      ]
    }
  }
};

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

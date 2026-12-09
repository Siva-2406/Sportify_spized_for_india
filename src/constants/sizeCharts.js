export const SIZE_CHARTS = {
  jersey: {
    label: "Jerseys, Polos & T-Shirts (cm)",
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
    label: "Singlets & Sleeveless Kits (cm)",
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
    label: "Shorts, Trousers & Skirts (cm)",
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
    label: "Competitive Swimwear (cm)",
    columns: ["Size", "Chest (cm)", "Waist (cm)", "Torso Loop (cm)"],
    rows: [
      ["XS", "80–85", "62–67", "144–149"],
      ["S", "86–91", "68–73", "150–155"],
      ["M", "92–97", "74–79", "156–161"],
      ["L", "98–103", "80–85", "162–167"],
      ["XL", "104–110", "86–92", "168–174"]
    ]
  }
};

export function getSizeChartForGarment(garmentType) {
  if (["swimsuit", "swimcap"].includes(garmentType)) return SIZE_CHARTS.swimsuit;
  if (["shorts", "trousers", "skirt", "jammers"].includes(garmentType)) return SIZE_CHARTS.bottoms;
  if (garmentType === "singlet" || garmentType === "dress") return SIZE_CHARTS.singlet;
  return SIZE_CHARTS.jersey;
}

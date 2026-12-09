import fs from "fs";
import { products as legacyProducts } from "./products.js";

const catalogList = JSON.parse(
  fs.readFileSync(new URL("./serverCatalog.json", import.meta.url), "utf8")
);

export const SERVER_CATALOG_PRODUCTS = catalogList;

export function resolveCatalogProduct(item) {
  if (!item || typeof item !== "object") return null;

  const catalogId =
    item.catalogProductId || (typeof item.id === "string" && isNaN(Number(item.id)) ? item.id : null);

  if (catalogId) {
    const match = SERVER_CATALOG_PRODUCTS.find((p) => p.id === catalogId);
    if (match) return match;
  }

  const numericId = Number(item.id);
  if (Number.isInteger(numericId) && numericId > 0) {
    const byNameAndBackend = SERVER_CATALOG_PRODUCTS.find(
      (p) => p.backendProductId === numericId && item.productName && String(item.productName).includes(p.name)
    );
    if (byNameAndBackend) return byNameAndBackend;

    const byLegacy = legacyProducts.find((p) => p.id === numericId);
    const byBackend = SERVER_CATALOG_PRODUCTS.find((p) => p.backendProductId === numericId);
    if (byLegacy) {
      return {
        id: byBackend?.id || String(byLegacy.id),
        backendProductId: byLegacy.id,
        name: byLegacy.name,
        sport: byLegacy.sport,
        sportSlug: byBackend?.sportSlug || byLegacy.sport.toLowerCase(),
        garmentType: byBackend?.garmentType || "jersey",
        garmentLabel: byBackend?.garmentLabel || "Jersey",
        price: byLegacy.price
      };
    }
    if (byBackend) return byBackend;
  }

  return null;
}

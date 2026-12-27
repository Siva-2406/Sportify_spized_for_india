import locationDataset from "../../data/indiaStatesDistricts.json";

export const INDIA_STATES_LIST = locationDataset.states.map((s) => s.state);

const DISTRICT_MAP = new Map(
  locationDataset.states.map((s) => [s.state.toLowerCase(), s.districts])
);

export function getDistrictsForState(stateName) {
  if (!stateName) return [];
  return DISTRICT_MAP.get(String(stateName).trim().toLowerCase()) || [];
}

export function isDistrictInState(stateName, districtName) {
  if (!stateName || !districtName) return false;
  const list = getDistrictsForState(stateName);
  const target = String(districtName).trim().toLowerCase();
  return list.some((d) => d.toLowerCase() === target);
}

export function normalizeIndianMobile(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

export function formatIndianAddressLine(addr) {
  if (!addr) return "";
  return [
    addr.houseBuilding,
    addr.streetArea,
    addr.localityVillage,
    addr.landmark ? `Near ${addr.landmark}` : "",
    addr.cityTown,
    addr.district,
    addr.state,
    addr.pincode ? `- ${addr.pincode}` : ""
  ]
    .filter(Boolean)
    .join(", ")
    .replace(", - ", " - ");
}

/**
 * Matches OpenStreetMap Nominatim address object to our canonical India state & district list.
 */
export function matchReverseGeocodeToIndia(nominatimAddress = {}) {
  const rawState = String(nominatimAddress.state || nominatimAddress.state_district || "").trim();
  const stateLower = rawState.toLowerCase();

  let matchedState = "";
  for (const s of INDIA_STATES_LIST) {
    const sl = s.toLowerCase();
    if (sl === stateLower || stateLower.includes(sl) || sl.includes(stateLower)) {
      if (rawState) {
        matchedState = s;
        break;
      }
    }
  }
  if (!matchedState && stateLower.includes("nct of delhi")) matchedState = "Delhi";
  if (!matchedState && stateLower.includes("pondicherry")) matchedState = "Puducherry";

  let matchedDistrict = "";
  if (matchedState) {
    const districts = getDistrictsForState(matchedState);
    const candidates = [
      nominatimAddress.state_district,
      nominatimAddress.county,
      nominatimAddress.city_district,
      nominatimAddress.city,
      nominatimAddress.town
    ]
      .filter(Boolean)
      .map((c) => String(c).replace(/\s+district$/i, "").trim().toLowerCase());

    for (const cand of candidates) {
      const exact = districts.find((d) => d.toLowerCase() === cand);
      if (exact) {
        matchedDistrict = exact;
        break;
      }
      const partial = districts.find(
        (d) => d.toLowerCase().includes(cand) || cand.includes(d.toLowerCase())
      );
      if (partial) {
        matchedDistrict = partial;
        break;
      }
    }
  }

  const postcodeDigits = String(nominatimAddress.postcode || "").replace(/\D/g, "");
  const pincode = /^[1-9]\d{5}$/.test(postcodeDigits) ? postcodeDigits : "";

  return {
    houseBuilding: String(nominatimAddress.house_number || "").trim(),
    streetArea: String(
      nominatimAddress.road || nominatimAddress.pedestrian || nominatimAddress.neighbourhood || ""
    ).trim(),
    localityVillage: String(
      nominatimAddress.suburb ||
        nominatimAddress.village ||
        nominatimAddress.hamlet ||
        nominatimAddress.neighbourhood ||
        ""
    ).trim(),
    cityTown: String(
      nominatimAddress.city || nominatimAddress.town || nominatimAddress.municipality || ""
    ).trim(),
    state: matchedState,
    district: matchedDistrict,
    pincode
  };
}

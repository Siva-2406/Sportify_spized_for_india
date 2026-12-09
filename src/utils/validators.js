import { validateUploadedArtwork } from "../features/Customizer/engine/ModelValidator";

export function isValidIndianMobile(phone) {
  return /^[6-9]\d{9}$/.test(String(phone || "").trim());
}

export function isValidIndianPincode(pin) {
  return /^[1-9]\d{5}$/.test(String(pin || "").trim());
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function validateLogoFile(file) {
  return validateUploadedArtwork(file);
}

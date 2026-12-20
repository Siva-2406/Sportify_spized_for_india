export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function formatIndianDate(dateInput) {
  if (!dateInput) return "—";
  try {
    return new Date(dateInput).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  } catch {
    return "—";
  }
}

export const formatDateIN = formatIndianDate;

export function calculateShipping(subtotal) {
  if (subtotal === 0 || subtotal >= 2000) return 0;
  return 99;
}

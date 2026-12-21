export const API_BASE = (
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.VITE_API_URL || import.meta.env?.VITE_API_BASE_URL)) ||
  ""
).replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, signal } = options;

  const activeLang =
    (typeof document !== "undefined" && document.documentElement?.lang) ||
    (typeof localStorage !== "undefined" && localStorage.getItem("i18nextLng")) ||
    "en";

  const headers = {
    "X-Requested-With": "XMLHttpRequest",
    "Accept-Language": String(activeLang).slice(0, 10),
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: "include",
      signal,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Network error. Unable to reach Sportify server.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message ||
      (response.status === 401
        ? "Please login to continue."
        : response.status === 403
          ? "You do not have permission for this action."
          : "Request failed. Please try again.");
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

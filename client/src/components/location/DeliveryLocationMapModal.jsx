import { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, Loader2, MapPin, Search, X } from "lucide-react";
import { matchReverseGeocodeToIndia } from "./locationUtils";
import "./location.css";

const DEFAULT_INDIA_CENTER = [20.5937, 78.9629];

function createDisekPinIcon() {
  return L.divIcon({
    className: "dk-map-pin-icon",
    html: `<div class="dk-pin-drop"><span class="dk-pin-core"></span></div>`,
    iconSize: [30, 38],
    iconAnchor: [15, 36]
  });
}

export function DeliveryLocationMapModal({
  open,
  initialLatitude = null,
  initialLongitude = null,
  onClose,
  onConfirm
}) {
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const hasInitial =
    Number.isFinite(Number(initialLatitude)) &&
    Number.isFinite(Number(initialLongitude)) &&
    initialLatitude !== null &&
    initialLongitude !== null;

  const [coords, setCoords] = useState(
    hasInitial
      ? { lat: Number(initialLatitude), lng: Number(initialLongitude) }
      : null
  );
  const [formattedAddress, setFormattedAddress] = useState("");
  const [parsedAddress, setParsedAddress] = useState({});
  const [accuracyLabel, setAccuracyLabel] = useState("manual-pin");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const reverseGeocode = useCallback(async (lat, lng) => {
    setGeocoding(true);
    setError("");
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&addressdetails=1`;
      const res = await fetch(url, {
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error("Reverse geocoding unavailable right now.");
      const data = await res.json();
      setFormattedAddress(data?.display_name || "");
      setParsedAddress(matchReverseGeocodeToIndia(data?.address || {}));
    } catch {
      setFormattedAddress("");
      setParsedAddress({});
      setError(
        "Coordinates selected! Address lookup could not reach OpenStreetMap — you can still confirm and edit address fields manually."
      );
    } finally {
      setGeocoding(false);
    }
  }, []);

  const placeMarker = useCallback(
    (lat, lng, zoomTo = null, nextAccuracy = "map-pin") => {
      const map = mapInstanceRef.current;
      if (!map) return;
      const cleanLat = Number(lat.toFixed(7));
      const cleanLng = Number(lng.toFixed(7));
      setCoords({ lat: cleanLat, lng: cleanLng });
      setAccuracyLabel(nextAccuracy);

      if (!markerRef.current) {
        const marker = L.marker([cleanLat, cleanLng], {
          draggable: true,
          icon: createDisekPinIcon()
        }).addTo(map);
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          const dLat = Number(pos.lat.toFixed(7));
          const dLng = Number(pos.lng.toFixed(7));
          setCoords({ lat: dLat, lng: dLng });
          setAccuracyLabel("map-pin-dragged");
          reverseGeocode(dLat, dLng);
        });
        markerRef.current = marker;
      } else {
        markerRef.current.setLatLng([cleanLat, cleanLng]);
      }

      if (zoomTo !== null) {
        map.setView([cleanLat, cleanLng], zoomTo, { animate: true });
      }
      reverseGeocode(cleanLat, cleanLng);
    },
    [reverseGeocode]
  );

  // Initialize Leaflet map when modal opens
  useEffect(() => {
    if (!open || !mapElRef.current) return undefined;

    const startCenter = hasInitial
      ? [Number(initialLatitude), Number(initialLongitude)]
      : DEFAULT_INDIA_CENTER;
    const startZoom = hasInitial ? 16 : 5;

    const map = L.map(mapElRef.current, {
      center: startCenter,
      zoom: startZoom,
      zoomControl: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19
    }).addTo(map);

    mapInstanceRef.current = map;

    map.on("click", (e) => {
      placeMarker(e.latlng.lat, e.latlng.lng, null, "map-pin");
    });

    if (hasInitial) {
      placeMarker(Number(initialLatitude), Number(initialLongitude), 16, "saved-pin");
    }

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 180);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [open, hasInitial, initialLatitude, initialLongitude, placeMarker]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Geolocation is not supported in this browser. Search or click the map instead.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const acc = Math.round(pos.coords.accuracy || 0);
        const label = acc && acc <= 100 ? `gps-approx-${acc}m` : "gps-approx";
        placeMarker(pos.coords.latitude, pos.coords.longitude, 16, label);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setError(
            "Location permission denied. You can search your area, click on the map, or close and enter your address manually."
          );
        } else if (err.code === 2) {
          setError("GPS location is currently unavailable. Please search or click on the map.");
        } else {
          setError("Location request timed out. Please search or click on the map.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    setError("");
    setSearchResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&limit=5&addressdetails=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("Search unavailable.");
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setError("No matching Indian locations found. Try a broader area, city, or PIN code.");
      } else {
        setSearchResults(data);
      }
    } catch {
      setError("Location search failed due to a network issue. You can click directly on the map or enter manually.");
    } finally {
      setSearching(false);
    }
  };

  const handlePickSearchResult = (item) => {
    setSearchResults([]);
    setSearchQuery(item.display_name || "");
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      placeMarker(lat, lng, 16, "search-result");
    }
  };

  const handleConfirmLocation = () => {
    if (!coords) {
      setError("Click on the map, search an address, or use your current location to drop a pin first.");
      return;
    }
    onConfirm?.({
      latitude: coords.lat,
      longitude: coords.lng,
      formattedAddress,
      mapProvider: "openstreetmap",
      locationAccuracy: accuracyLabel,
      parsedAddress
    });
    onClose?.();
  };

  if (!open) return null;

  return (
    <div
      className="dk-map-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dk-map-modal-title"
      onClick={onClose}
    >
      <div className="dk-map-modal si-card" onClick={(e) => e.stopPropagation()}>
        <div className="dk-map-top-bar" aria-hidden="true" />
        <header className="dk-map-head">
          <div>
            <span className="si-kicker" style={{ marginBottom: 2 }}>DISEK Delivery Map</span>
            <h2 id="dk-map-modal-title">Choose Your Exact Delivery Location</h2>
          </div>
          <button type="button" className="si-icon-btn" onClick={onClose} aria-label="Close map picker">
            <X size={18} />
          </button>
        </header>

        <div className="dk-map-toolbar">
          <form className="dk-map-search" onSubmit={handleSearch}>
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search street, area, landmark, city, or PIN code..."
              aria-label="Search delivery location"
            />
            <button type="submit" className="si-btn si-btn-navy si-btn-sm" disabled={searching}>
              {searching ? <Loader2 size={14} className="si-spin" /> : "Search"}
            </button>
          </form>

          <button
            type="button"
            className="si-btn si-btn-outline si-btn-sm"
            onClick={handleUseCurrentLocation}
            disabled={locating}
          >
            {locating ? <Loader2 size={14} className="si-spin" /> : <Crosshair size={14} />}
            Use My Current Location
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="dk-map-results" role="listbox" aria-label="Search results">
            {searchResults.map((item) => (
              <button
                key={item.place_id}
                type="button"
                role="option"
                onClick={() => handlePickSearchResult(item)}
              >
                <MapPin size={14} aria-hidden="true" />
                <span>{item.display_name}</span>
              </button>
            ))}
          </div>
        )}

        {error && <div className="dk-map-notice" role="alert">{error}</div>}

        <div className="dk-map-canvas-wrap">
          <div ref={mapElRef} className="dk-map-canvas" />
          <div className="dk-map-tip">
            Click anywhere on the map or drag the yellow pin to fine-tune your delivery spot.
          </div>
        </div>

        <footer className="dk-map-foot">
          <div className="dk-map-coords">
            {coords ? (
              <>
                <strong className="tabular-nums">
                  <MapPin size={14} aria-hidden="true" /> {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                </strong>
                <span>
                  {geocoding
                    ? "Looking up address details..."
                    : formattedAddress || "Pin placed — edit manual fields if needed."}
                </span>
              </>
            ) : (
              <span>No pin placed yet. Click the map or search your area above.</span>
            )}
          </div>
          <div className="dk-map-foot-actions">
            <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={onClose}>
              Enter Manually
            </button>
            <button
              type="button"
              className="si-btn si-btn-primary"
              onClick={handleConfirmLocation}
              disabled={!coords}
            >
              Confirm This Delivery Location
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalLink, MapPin } from "lucide-react";
import "./location.css";

function createPreviewPin() {
  return L.divIcon({
    className: "dk-map-pin-icon",
    html: `<div class="dk-pin-drop"><span class="dk-pin-core"></span></div>`,
    iconSize: [26, 34],
    iconAnchor: [13, 32]
  });
}

export function MiniLocationMap({
  latitude,
  longitude,
  label = "Delivery Pin",
  height = 160
}) {
  const mapElRef = useRef(null);
  const lat = Number(latitude);
  const lng = Number(longitude);
  const valid =
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    Number.isFinite(lat) &&
    Number.isFinite(lng);

  useEffect(() => {
    if (!valid || !mapElRef.current) return undefined;
    const map = L.map(mapElRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      attributionControl: false
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19
    }).addTo(map);
    L.marker([lat, lng], { icon: createPreviewPin() }).addTo(map);
    return () => map.remove();
  }, [valid, lat, lng]);

  if (!valid) return null;

  const osmUrl = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lng)}#map=17/${encodeURIComponent(lat)}/${encodeURIComponent(lng)}`;

  return (
    <div className="dk-mini-map-wrap">
      <div
        ref={mapElRef}
        className="dk-mini-map"
        style={{ height }}
        aria-label={`${label} map preview`}
      />
      <div className="dk-mini-map-meta">
        <span className="tabular-nums">
          <MapPin size={13} aria-hidden="true" /> {lat.toFixed(5)}, {lng.toFixed(5)}
        </span>
        <a href={osmUrl} target="_blank" rel="noopener noreferrer">
          Open Map <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

import { useState } from "react";
import { MapPin, CheckCircle2 } from "lucide-react";
import { SearchableSelect } from "./SearchableSelect";
import { DeliveryLocationMapModal } from "./DeliveryLocationMapModal";
import { MiniLocationMap } from "./MiniLocationMap";
import { INDIA_STATES_LIST, getDistrictsForState } from "./locationUtils";
import "./location.css";

const LABELS = ["Home", "Work", "Other"];

export function AddressFormFields({
  value,
  onChange,
  showLabelPicker = true,
  showDefaultCheckbox = false,
  idPrefix = "addr"
}) {
  const [mapOpen, setMapOpen] = useState(false);

  const districts = getDistrictsForState(value.state);
  const hasCoords =
    value.latitude !== null &&
    value.latitude !== undefined &&
    value.longitude !== null &&
    value.longitude !== undefined &&
    Number.isFinite(Number(value.latitude)) &&
    Number.isFinite(Number(value.longitude));

  const update = (patch) => onChange({ ...value, ...patch });

  const handleStateChange = (nextState) => {
    // Always clear previous district when state changes!
    update({ state: nextState, district: "" });
  };

  const handleMapConfirm = ({
    latitude,
    longitude,
    formattedAddress,
    mapProvider,
    locationAccuracy,
    parsedAddress
  }) => {
    const p = parsedAddress || {};
    const nextState = p.state || value.state;
    const nextDistrict = p.state
      ? p.district || (p.state === value.state ? value.district : "")
      : value.district;

    update({
      latitude,
      longitude,
      formattedAddress: formattedAddress || value.formattedAddress || "",
      mapProvider: mapProvider || "openstreetmap",
      locationAccuracy: locationAccuracy || "map-pin",
      houseBuilding: p.houseBuilding || value.houseBuilding,
      streetArea: p.streetArea || value.streetArea,
      localityVillage: p.localityVillage || value.localityVillage,
      cityTown: p.cityTown || value.cityTown,
      state: nextState,
      district: nextDistrict,
      pincode: p.pincode || value.pincode
    });
  };

  return (
    <div className="dk-addr-form">
      {showLabelPicker && (
        <div className="dk-addr-label-row" role="radiogroup" aria-label="Address label">
          <span>Address Label</span>
          <div className="dk-addr-pills">
            {LABELS.map((lbl) => (
              <button
                key={lbl}
                type="button"
                role="radio"
                aria-checked={value.addressLabel === lbl}
                className={value.addressLabel === lbl ? "active" : ""}
                onClick={() => update({ addressLabel: lbl })}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Prominent exact location picker button */}
      <div className="dk-map-cta-strip">
        <button
          type="button"
          className="si-btn si-btn-primary dk-choose-loc-btn"
          onClick={() => setMapOpen(true)}
        >
          <MapPin size={16} aria-hidden="true" />
          Choose Your Exact Location
        </button>
        <div className="dk-loc-status">
          {hasCoords ? (
            <span className="dk-loc-ok tabular-nums">
              <CheckCircle2 size={14} aria-hidden="true" />
              Pin selected ({Number(value.latitude).toFixed(4)}, {Number(value.longitude).toFixed(4)})
              {String(value.locationAccuracy || "").startsWith("gps-approx")
                ? " · Approximate GPS"
                : ""}
            </span>
          ) : (
            <span className="dk-loc-hint">Optional — or enter address manually below</span>
          )}
        </div>
      </div>

      {hasCoords && (
        <MiniLocationMap latitude={value.latitude} longitude={value.longitude} height={140} />
      )}

      <div className="dk-addr-grid">
        <label htmlFor={`${idPrefix}-name`}>
          Recipient Name *
          <input
            id={`${idPrefix}-name`}
            type="text"
            className="si-input"
            value={value.recipientName || ""}
            onChange={(e) => update({ recipientName: e.target.value })}
            placeholder="Full name"
            required
          />
        </label>

        <label htmlFor={`${idPrefix}-mobile`}>
          Mobile Number (+91) *
          <div className="dk-phone-input">
            <span className="dk-phone-code">+91</span>
            <input
              id={`${idPrefix}-mobile`}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={value.mobileNumber || ""}
              onChange={(e) =>
                update({ mobileNumber: e.target.value.replace(/\D/g, "").slice(0, 10) })
              }
              placeholder="10-digit mobile"
              required
            />
          </div>
        </label>

        <label htmlFor={`${idPrefix}-house`}>
          House / Flat / Building No. *
          <input
            id={`${idPrefix}-house`}
            type="text"
            className="si-input"
            value={value.houseBuilding || ""}
            onChange={(e) => update({ houseBuilding: e.target.value })}
            placeholder="e.g., Flat 4B, Sunrise Towers"
            required
          />
        </label>

        <label htmlFor={`${idPrefix}-street`}>
          Street / Road / Area *
          <input
            id={`${idPrefix}-street`}
            type="text"
            className="si-input"
            value={value.streetArea || ""}
            onChange={(e) => update({ streetArea: e.target.value })}
            placeholder="e.g., MG Road, 2nd Cross"
            required
          />
        </label>

        <label htmlFor={`${idPrefix}-locality`}>
          Locality / Village *
          <input
            id={`${idPrefix}-locality`}
            type="text"
            className="si-input"
            value={value.localityVillage || ""}
            onChange={(e) => update({ localityVillage: e.target.value })}
            placeholder="e.g., Indiranagar"
            required
          />
        </label>

        <label htmlFor={`${idPrefix}-landmark`}>
          Landmark (Optional)
          <input
            id={`${idPrefix}-landmark`}
            type="text"
            className="si-input"
            value={value.landmark || ""}
            onChange={(e) => update({ landmark: e.target.value })}
            placeholder="e.g., Near Central Park"
          />
        </label>

        <SearchableSelect
          id={`${idPrefix}-state`}
          label="State / Union Territory"
          value={value.state || ""}
          options={INDIA_STATES_LIST}
          placeholder="Select State / UT"
          searchPlaceholder="Search state or UT..."
          onChange={handleStateChange}
          required
        />

        <SearchableSelect
          id={`${idPrefix}-district`}
          label="District"
          value={value.district || ""}
          options={districts}
          placeholder={value.state ? "Select District" : "Select State first"}
          searchPlaceholder="Search district..."
          disabled={!value.state}
          onChange={(d) => update({ district: d })}
          required
        />

        <label htmlFor={`${idPrefix}-city`}>
          City / Town *
          <input
            id={`${idPrefix}-city`}
            type="text"
            className="si-input"
            value={value.cityTown || ""}
            onChange={(e) => update({ cityTown: e.target.value })}
            placeholder="e.g., Bengaluru"
            required
          />
        </label>

        <label htmlFor={`${idPrefix}-pincode`}>
          PIN Code (6 digits) *
          <input
            id={`${idPrefix}-pincode`}
            type="text"
            inputMode="numeric"
            maxLength={6}
            className="si-input tabular-nums"
            value={value.pincode || ""}
            onChange={(e) =>
              update({ pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })
            }
            placeholder="e.g., 560038"
            required
          />
        </label>
      </div>

      {showDefaultCheckbox && (
        <label className="dk-check-row">
          <input
            type="checkbox"
            checked={Boolean(value.isDefault)}
            onChange={(e) => update({ isDefault: e.target.checked })}
          />
          <span>Set as my default delivery address</span>
        </label>
      )}

      <DeliveryLocationMapModal
        open={mapOpen}
        initialLatitude={value.latitude}
        initialLongitude={value.longitude}
        onClose={() => setMapOpen(false)}
        onConfirm={handleMapConfirm}
      />
    </div>
  );
}

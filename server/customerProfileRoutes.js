const fs = require("fs");
const path = require("path");

const locationData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "indiaStatesDistricts.json"), "utf8")
);

const STATE_DISTRICT_MAP = new Map(
  locationData.states.map((entry) => [
    entry.state.toLowerCase(),
    {
      canonicalState: entry.state,
      districts: new Map(entry.districts.map((d) => [d.toLowerCase(), d]))
    }
  ])
);

const VALID_ADDRESS_LABELS = new Set(["Home", "Work", "Other"]);
const VALID_COLOR_THEMES = new Set([
  "solar-performance",
  "royal-sport",
  "carbon-velocity",
  "indian-tricolour"
]);
const VALID_APPEARANCE_MODES = new Set(["light", "dark", "system"]);

function normalizeIndianMobile(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  // Allow optional +91 or 91 prefix
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return ten;
}

function isValidIndianMobile(raw) {
  const ten = normalizeIndianMobile(raw);
  return /^[6-9]\d{9}$/.test(ten);
}

function isValidIndianPincode(raw) {
  return /^[1-9]\d{5}$/.test(String(raw || "").trim());
}

function validateStateAndDistrict(stateRaw, districtRaw) {
  const stateKey = String(stateRaw || "").trim().toLowerCase();
  const districtKey = String(districtRaw || "").trim().toLowerCase();
  if (!stateKey || !STATE_DISTRICT_MAP.has(stateKey)) {
    return { valid: false, message: "Please select a valid Indian State or Union Territory." };
  }
  const stateEntry = STATE_DISTRICT_MAP.get(stateKey);
  if (!districtKey || !stateEntry.districts.has(districtKey)) {
    return {
      valid: false,
      message: `Selected district does not belong to ${stateEntry.canonicalState}.`
    };
  }
  return {
    valid: true,
    state: stateEntry.canonicalState,
    district: stateEntry.districts.get(districtKey)
  };
}

function sanitizeCoordinates(latRaw, lngRaw) {
  if (latRaw === null || latRaw === undefined || latRaw === "" || lngRaw === null || lngRaw === undefined || lngRaw === "") {
    return { latitude: null, longitude: null };
  }
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return { error: "Invalid latitude or longitude coordinates." };
  }
  return {
    latitude: Number(lat.toFixed(7)),
    longitude: Number(lng.toFixed(7))
  };
}

function mapAddressRow(row) {
  return {
    id: row.id,
    customerId: row.customer_id,
    addressLabel: row.address_label,
    recipientName: row.recipient_name,
    mobileNumber: row.mobile_number,
    houseBuilding: row.house_building,
    streetArea: row.street_area,
    localityVillage: row.locality_village,
    landmark: row.landmark || "",
    state: row.state,
    district: row.district,
    cityTown: row.city_town,
    pincode: row.pincode,
    latitude: row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : null,
    longitude: row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : null,
    formattedAddress: row.formatted_address || "",
    mapProvider: row.map_provider || null,
    locationAccuracy: row.location_accuracy || null,
    locationSelectedAt: row.location_selected_at || null,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function validateAddressPayload(body) {
  const addressLabel = VALID_ADDRESS_LABELS.has(body?.addressLabel) ? body.addressLabel : "Home";
  const recipientName = String(body?.recipientName || "").trim();
  const mobileNumber = normalizeIndianMobile(body?.mobileNumber);
  const houseBuilding = String(body?.houseBuilding || "").trim();
  const streetArea = String(body?.streetArea || "").trim();
  const localityVillage = String(body?.localityVillage || "").trim();
  const landmark = String(body?.landmark || "").trim().slice(0, 150);
  const cityTown = String(body?.cityTown || "").trim();
  const pincode = String(body?.pincode || "").trim();

  if (!recipientName || recipientName.length > 100) {
    return { error: "Recipient name is required (max 100 characters)." };
  }
  if (!isValidIndianMobile(mobileNumber)) {
    return { error: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9." };
  }
  if (!houseBuilding || houseBuilding.length > 150) {
    return { error: "House / Flat / Building number is required." };
  }
  if (!streetArea || streetArea.length > 200) {
    return { error: "Street / Road / Area is required." };
  }
  if (!localityVillage || localityVillage.length > 150) {
    return { error: "Locality / Village is required." };
  }
  if (!cityTown || cityTown.length > 100) {
    return { error: "City / Town is required." };
  }
  if (!isValidIndianPincode(pincode)) {
    return { error: "Enter a valid 6-digit Indian PIN code (cannot start with 0)." };
  }

  const sd = validateStateAndDistrict(body?.state, body?.district);
  if (!sd.valid) {
    return { error: sd.message };
  }

  const coords = sanitizeCoordinates(body?.latitude, body?.longitude);
  if (coords.error) {
    return { error: coords.error };
  }

  const hasCoords = coords.latitude !== null && coords.longitude !== null;
  const formattedAddress = hasCoords
    ? String(body?.formattedAddress || "").trim().slice(0, 500) || null
    : String(body?.formattedAddress || "").trim().slice(0, 500) || null;
  const mapProvider = hasCoords
    ? String(body?.mapProvider || "openstreetmap").trim().slice(0, 40)
    : null;
  const locationAccuracy = hasCoords
    ? String(body?.locationAccuracy || "map-pin").trim().slice(0, 40)
    : null;

  return {
    data: {
      addressLabel,
      recipientName,
      mobileNumber,
      houseBuilding,
      streetArea,
      localityVillage,
      landmark: landmark || null,
      state: sd.state,
      district: sd.district,
      cityTown,
      pincode,
      latitude: coords.latitude,
      longitude: coords.longitude,
      formattedAddress,
      mapProvider,
      locationAccuracy,
      isDefault: Boolean(body?.isDefault)
    }
  };
}

function registerCustomerProfileRoutes(app, db, requireAuth, requireAdmin) {
  // Public reference dataset endpoint (cached in memory)
  app.get("/api/locations/states-districts", (_req, res) => {
    res.set("Cache-Control", "public, max-age=86400");
    return res.json(locationData);
  });

  // GET authenticated customer profile
  app.get("/api/customer/profile", requireAuth, async (req, res) => {
    try {
      const [rows] = await db.execute(
        `SELECT id, name, email, mobile_number, state, district, role,
                selected_theme, appearance_mode,
                auth_provider, email_verified, picture_url, created_at, updated_at
         FROM users WHERE id = ?`,
        [req.user.id]
      );
      if (!rows.length) {
        return res.status(404).json({ message: "Account not found." });
      }
      const r = rows[0];
      return res.json({
        profile: {
          id: r.id,
          name: r.name,
          email: r.email,
          mobileNumber: r.mobile_number || "",
          state: r.state || "",
          district: r.district || "",
          selectedTheme: r.selected_theme || "solar-performance",
          appearanceMode: r.appearance_mode || "light",
          role: r.role,
          authProvider: r.auth_provider || "local",
          emailVerified: Boolean(r.email_verified),
          pictureUrl: r.picture_url || null,
          createdAt: r.created_at,
          updatedAt: r.updated_at || null
        }
      });
    } catch (error) {
      console.error("Get customer profile error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to load profile." });
    }
  });

  // PATCH authenticated customer profile
  app.patch("/api/customer/profile", requireAuth, async (req, res) => {
    try {
      const cleanName = String(req.body?.name ?? "").trim();
      const cleanEmail = String(req.body?.email ?? "").trim().toLowerCase();
      const rawMobile = req.body?.mobileNumber;
      const rawState = req.body?.state;
      const rawDistrict = req.body?.district;

      if (!cleanName || cleanName.length > 100) {
        return res.status(400).json({ message: "Full name is required (max 100 characters)." });
      }
      if (!cleanEmail || cleanEmail.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ message: "Please provide a valid email address." });
      }

      let cleanMobile = null;
      if (rawMobile !== undefined && rawMobile !== null && String(rawMobile).trim() !== "") {
        if (!isValidIndianMobile(rawMobile)) {
          return res.status(400).json({
            message: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
          });
        }
        cleanMobile = normalizeIndianMobile(rawMobile);
      }

      let cleanState = null;
      let cleanDistrict = null;
      if (String(rawState || "").trim() || String(rawDistrict || "").trim()) {
        const sd = validateStateAndDistrict(rawState, rawDistrict);
        if (!sd.valid) {
          return res.status(400).json({ message: sd.message });
        }
        cleanState = sd.state;
        cleanDistrict = sd.district;
      }

      // Check duplicate email against other users
      const [currentRows] = await db.execute("SELECT email, auth_provider, email_verified FROM users WHERE id = ?", [req.user.id]);
      if (!currentRows.length) {
        return res.status(404).json({ message: "Account not found." });
      }
      const current = currentRows[0];
      let nextEmailVerified = Boolean(current.email_verified);

      if (cleanEmail !== String(current.email).toLowerCase()) {
        if (current.auth_provider === "google") {
          return res.status(400).json({
            message: "Email address cannot be changed for Google-only accounts."
          });
        }
        const [dup] = await db.execute(
          "SELECT id FROM users WHERE email = ? AND id <> ?",
          [cleanEmail, req.user.id]
        );
        if (dup.length > 0) {
          return res.status(409).json({ message: "That email address is already in use." });
        }
        nextEmailVerified = false;
      }

      await db.execute(
        `UPDATE users
         SET name = ?, email = ?, mobile_number = ?, state = ?, district = ?, email_verified = ?
         WHERE id = ?`,
        [cleanName, cleanEmail, cleanMobile, cleanState, cleanDistrict, nextEmailVerified ? 1 : 0, req.user.id]
      );

      const [updatedRows] = await db.execute(
        `SELECT id, name, email, mobile_number, state, district, role,
                selected_theme, appearance_mode,
                auth_provider, email_verified, picture_url, created_at, updated_at
         FROM users WHERE id = ?`,
        [req.user.id]
      );
      const r = updatedRows[0];
      return res.json({
        message: "Profile updated successfully.",
        user: {
          id: r.id,
          name: r.name,
          email: r.email,
          role: r.role,
          mobileNumber: r.mobile_number || "",
          state: r.state || "",
          district: r.district || "",
          selectedTheme: r.selected_theme || "solar-performance",
          appearanceMode: r.appearance_mode || "light",
          authProvider: r.auth_provider || "local",
          emailVerified: Boolean(r.email_verified),
          pictureUrl: r.picture_url || null,
          createdAt: r.created_at,
          updatedAt: r.updated_at || null
        }
      });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "That email address is already registered." });
      }
      console.error("Update customer profile error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to update profile." });
    }
  });

  // PATCH authenticated user's theme preference
  app.patch("/api/customer/theme", requireAuth, async (req, res) => {
    try {
      const selectedTheme = String(req.body?.selectedTheme || "").trim();
      const appearanceMode = String(req.body?.appearanceMode || "").trim();
      if (!VALID_COLOR_THEMES.has(selectedTheme)) {
        return res.status(400).json({ message: "Invalid colour theme selected." });
      }
      if (!VALID_APPEARANCE_MODES.has(appearanceMode)) {
        return res.status(400).json({ message: "Invalid appearance mode selected." });
      }
      await db.execute(
        "UPDATE users SET selected_theme = ?, appearance_mode = ? WHERE id = ?",
        [selectedTheme, appearanceMode, req.user.id]
      );
      return res.json({
        message: "Theme preference saved to your account.",
        selectedTheme,
        appearanceMode
      });
    } catch (error) {
      console.error("Update theme preference error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to save theme preference." });
    }
  });

  // LIST saved addresses
  app.get("/api/customer/addresses", requireAuth, async (req, res) => {
    try {
      const [rows] = await db.execute(
        `SELECT * FROM customer_addresses
         WHERE customer_id = ?
         ORDER BY is_default DESC, updated_at DESC, id DESC`,
        [req.user.id]
      );
      return res.json({ addresses: rows.map(mapAddressRow) });
    } catch (error) {
      console.error("List addresses error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to load saved addresses." });
    }
  });

  // CREATE saved address
  app.post("/api/customer/addresses", requireAuth, async (req, res) => {
    const parsed = validateAddressPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }
    const d = parsed.data;
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [[countRow]] = await conn.execute(
        "SELECT COUNT(*) AS cnt FROM customer_addresses WHERE customer_id = ?",
        [req.user.id]
      );
      if (Number(countRow.cnt) >= 20) {
        await conn.rollback();
        return res.status(400).json({ message: "You can save up to 20 delivery addresses." });
      }
      const makeDefault = d.isDefault || Number(countRow.cnt) === 0;
      if (makeDefault) {
        await conn.execute(
          "UPDATE customer_addresses SET is_default = 0 WHERE customer_id = ?",
          [req.user.id]
        );
      }
      const locTs = d.latitude !== null && d.longitude !== null ? new Date() : null;
      const [result] = await conn.execute(
        `INSERT INTO customer_addresses
         (customer_id, address_label, recipient_name, mobile_number, house_building,
          street_area, locality_village, landmark, state, district, city_town, pincode,
          latitude, longitude, formatted_address, map_provider, location_accuracy,
          location_selected_at, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          d.addressLabel,
          d.recipientName,
          d.mobileNumber,
          d.houseBuilding,
          d.streetArea,
          d.localityVillage,
          d.landmark,
          d.state,
          d.district,
          d.cityTown,
          d.pincode,
          d.latitude,
          d.longitude,
          d.formattedAddress,
          d.mapProvider,
          d.locationAccuracy,
          locTs,
          makeDefault ? 1 : 0
        ]
      );
      const [rows] = await conn.execute("SELECT * FROM customer_addresses WHERE id = ?", [result.insertId]);
      await conn.commit();
      return res.status(201).json({
        message: "Delivery address saved.",
        address: mapAddressRow(rows[0])
      });
    } catch (error) {
      await conn.rollback();
      console.error("Create address error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to save delivery address." });
    } finally {
      conn.release();
    }
  });

  // UPDATE saved address
  app.patch("/api/customer/addresses/:id", requireAuth, async (req, res) => {
    const addressId = Number(req.params.id);
    if (!Number.isSafeInteger(addressId) || addressId < 1) {
      return res.status(400).json({ message: "Invalid address ID." });
    }
    const parsed = validateAddressPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }
    const d = parsed.data;
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.execute(
        "SELECT id, is_default, latitude, longitude, location_selected_at FROM customer_addresses WHERE id = ? AND customer_id = ? FOR UPDATE",
        [addressId, req.user.id]
      );
      if (!existing.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Address not found." });
      }
      const makeDefault = d.isDefault || Boolean(existing[0].is_default);
      if (d.isDefault) {
        await conn.execute(
          "UPDATE customer_addresses SET is_default = 0 WHERE customer_id = ?",
          [req.user.id]
        );
      }
      const coordsChanged =
        d.latitude !== (existing[0].latitude !== null ? Number(existing[0].latitude) : null) ||
        d.longitude !== (existing[0].longitude !== null ? Number(existing[0].longitude) : null);
      const locTs =
        d.latitude !== null && d.longitude !== null
          ? coordsChanged
            ? new Date()
            : existing[0].location_selected_at || new Date()
          : null;

      await conn.execute(
        `UPDATE customer_addresses
         SET address_label = ?, recipient_name = ?, mobile_number = ?, house_building = ?,
             street_area = ?, locality_village = ?, landmark = ?, state = ?, district = ?,
             city_town = ?, pincode = ?, latitude = ?, longitude = ?, formatted_address = ?,
             map_provider = ?, location_accuracy = ?, location_selected_at = ?, is_default = ?
         WHERE id = ? AND customer_id = ?`,
        [
          d.addressLabel,
          d.recipientName,
          d.mobileNumber,
          d.houseBuilding,
          d.streetArea,
          d.localityVillage,
          d.landmark,
          d.state,
          d.district,
          d.cityTown,
          d.pincode,
          d.latitude,
          d.longitude,
          d.formattedAddress,
          d.mapProvider,
          d.locationAccuracy,
          locTs,
          makeDefault ? 1 : 0,
          addressId,
          req.user.id
        ]
      );
      const [rows] = await conn.execute("SELECT * FROM customer_addresses WHERE id = ?", [addressId]);
      await conn.commit();
      return res.json({
        message: "Delivery address updated.",
        address: mapAddressRow(rows[0])
      });
    } catch (error) {
      await conn.rollback();
      console.error("Update address error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to update delivery address." });
    } finally {
      conn.release();
    }
  });

  // SET DEFAULT address
  app.patch("/api/customer/addresses/:id/default", requireAuth, async (req, res) => {
    const addressId = Number(req.params.id);
    if (!Number.isSafeInteger(addressId) || addressId < 1) {
      return res.status(400).json({ message: "Invalid address ID." });
    }
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.execute(
        "SELECT id FROM customer_addresses WHERE id = ? AND customer_id = ? FOR UPDATE",
        [addressId, req.user.id]
      );
      if (!existing.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Address not found." });
      }
      await conn.execute(
        "UPDATE customer_addresses SET is_default = 0 WHERE customer_id = ?",
        [req.user.id]
      );
      await conn.execute(
        "UPDATE customer_addresses SET is_default = 1 WHERE id = ? AND customer_id = ?",
        [addressId, req.user.id]
      );
      await conn.commit();
      return res.json({ message: "Default address updated.", defaultAddressId: addressId });
    } catch (error) {
      await conn.rollback();
      console.error("Set default address error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to update default address." });
    } finally {
      conn.release();
    }
  });

  // DELETE saved address
  app.delete("/api/customer/addresses/:id", requireAuth, async (req, res) => {
    const addressId = Number(req.params.id);
    if (!Number.isSafeInteger(addressId) || addressId < 1) {
      return res.status(400).json({ message: "Invalid address ID." });
    }
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.execute(
        "SELECT id, is_default FROM customer_addresses WHERE id = ? AND customer_id = ? FOR UPDATE",
        [addressId, req.user.id]
      );
      if (!existing.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Address not found." });
      }
      await conn.execute(
        "DELETE FROM customer_addresses WHERE id = ? AND customer_id = ?",
        [addressId, req.user.id]
      );
      if (existing[0].is_default) {
        const [nextRows] = await conn.execute(
          "SELECT id FROM customer_addresses WHERE customer_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1",
          [req.user.id]
        );
        if (nextRows.length) {
          await conn.execute("UPDATE customer_addresses SET is_default = 1 WHERE id = ?", [nextRows[0].id]);
        }
      }
      await conn.commit();
      return res.json({ message: "Address deleted.", deletedId: addressId });
    } catch (error) {
      await conn.rollback();
      console.error("Delete address error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to delete address." });
    } finally {
      conn.release();
    }
  });

  // ADMIN: Customer detail with profile, saved addresses & orders
  app.get("/api/admin/customers/:customerId", requireAuth, requireAdmin, async (req, res) => {
    try {
      const customerId = Number(req.params.customerId);
      if (!Number.isSafeInteger(customerId) || customerId < 1) {
        return res.status(400).json({ message: "Invalid customer ID." });
      }
      const [users] = await db.execute(
        `SELECT id, name, email, mobile_number, state, district, role,
                auth_provider, email_verified, is_active, created_at, last_login_at
         FROM users WHERE id = ?`,
        [customerId]
      );
      if (!users.length) {
        return res.status(404).json({ message: "Customer not found." });
      }
      const u = users[0];
      const [addrRows] = await db.execute(
        `SELECT * FROM customer_addresses
         WHERE customer_id = ?
         ORDER BY is_default DESC, updated_at DESC`,
        [customerId]
      );
      const [orderRows] = await db.execute(
        `SELECT order_id, customer_details, items, subtotal, shipping, total,
                payment_method, payment_status, status, created_at,
                delivery_latitude, delivery_longitude, delivery_formatted_address, delivery_map_provider
         FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
        [customerId]
      );
      return res.json({
        customer: {
          id: u.id,
          name: u.name,
          email: u.email,
          mobileNumber: u.mobile_number || "",
          state: u.state || "",
          district: u.district || "",
          role: u.role,
          authProvider: u.auth_provider || "local",
          emailVerified: Boolean(u.email_verified),
          isActive: Boolean(u.is_active),
          createdAt: u.created_at,
          lastLoginAt: u.last_login_at
        },
        addresses: addrRows.map(mapAddressRow),
        orders: orderRows.map((o) => ({
          orderId: o.order_id,
          date: o.created_at,
          customer: typeof o.customer_details === "string" ? JSON.parse(o.customer_details) : o.customer_details,
          items: typeof o.items === "string" ? JSON.parse(o.items) : o.items,
          subtotal: Number(o.subtotal),
          shipping: Number(o.shipping),
          total: Number(o.total),
          payment: o.payment_method,
          paymentStatus: o.payment_status,
          status: o.status,
          deliveryLatitude: o.delivery_latitude !== null ? Number(o.delivery_latitude) : null,
          deliveryLongitude: o.delivery_longitude !== null ? Number(o.delivery_longitude) : null,
          deliveryFormattedAddress: o.delivery_formatted_address || "",
          deliveryMapProvider: o.delivery_map_provider || null
        }))
      });
    } catch (error) {
      console.error("Admin customer detail error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to load customer details." });
    }
  });
}

module.exports = {
  registerCustomerProfileRoutes,
  normalizeIndianMobile,
  isValidIndianMobile,
  isValidIndianPincode,
  validateStateAndDistrict,
  sanitizeCoordinates
};

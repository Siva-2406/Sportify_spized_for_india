import "dotenv/config";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { resolveCatalogProduct } from "./src/data/serverCatalog.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const JWT_SECRET =
  process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
const GOOGLE_CLIENT_ID = (
  process.env.GOOGLE_CLIENT_ID ||
  process.env.VITE_GOOGLE_CLIENT_ID ||
  ""
).trim();
const googleClient = GOOGLE_CLIENT_ID
  ? new OAuth2Client(GOOGLE_CLIENT_ID)
  : null;

// In-memory store (replaces external MySQL which is unreachable in this runtime)
let nextUserId = 1;
const users = [];
const orders = [];

const ALLOWED_ORDER_STATUSES = [
  "Order Placed",
  "Confirmed",
  "In Production",
  "Shipped",
  "Delivered",
  "Cancelled"
];

const CANCELLABLE_STATUSES = ["Order Placed", "Confirmed"];

function toSafeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    pictureUrl: user.picture_url || null,
    emailVerified: Boolean(user.email_verified),
    authProvider: user.auth_provider || "local",
    createdAt: user.created_at || null,
    lastLoginAt: user.last_login_at || null
  };
}

function sanitizeImageDataUrl(raw) {
  if (typeof raw !== "string" || !raw) return null;
  if (raw.length > 650000) return null;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw)) {
    return raw;
  }
  return null;
}

function sanitizeOptionalText(raw, maxLen = 80) {
  if (raw === null || raw === undefined) return "";
  return String(raw).trim().slice(0, maxLen);
}

function serializeOrderForOwner(order) {
  const { userId: _userId, ...rest } = order;
  return rest;
}

async function seedDefaultData() {
  const adminPasswordHash = await bcrypt.hash("admin1234", 10);
  const now = new Date().toISOString();
  users.push({
    id: nextUserId++,
    name: "Sportify Admin",
    email: "admin@sportify.studio",
    password_hash: adminPasswordHash,
    role: "admin",
    google_sub: null,
    picture_url: null,
    email_verified: true,
    auth_provider: "local",
    created_at: now,
    last_login_at: null
  });
}

function getCookieOptions(req) {
  const isHttps =
    req.secure || req.headers["x-forwarded-proto"] === "https";

  return {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
    maxAge: 24 * 60 * 60 * 1000
  };
}

function createSession(req, res, user) {
  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: "1d"
  });

  res.cookie("sportify_token", token, getCookieOptions(req));
}

function verifyCsrf(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }
  const origin = req.get("origin");
  const expectedHost = (
    req.get("x-forwarded-host") ||
    req.get("host") ||
    ""
  ).toLowerCase();

  if (origin && expectedHost) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost === expectedHost) {
        return next();
      }
    } catch {
      return res.status(403).json({ message: "Invalid request origin." });
    }
  }

  if (req.get("x-requested-with") === "XMLHttpRequest") {
    return next();
  }

  return res.status(403).json({
    message: "Cross-site request validation failed."
  });
}

function getUserFromRequest(req) {
  const token = req.cookies?.sportify_token;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find((u) => u.id === decoded.id);
    if (!user) return null;

    return toSafeUser(user);
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      message: "Please login first."
    });
  }

  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "super_admin")) {
    return res.status(403).json({
      message: "Admin access required."
    });
  }

  next();
}

async function startServer() {
  await seedDefaultData();

  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());

  // HEALTH CHECK
  app.get("/api/health", (req, res) => {
    res.json({
      status: "success",
      message: "Sportify Studio server is running (in-memory store)"
    });
  });

  // GOOGLE OAUTH CONFIG
  app.get("/api/auth/google-config", (req, res) => {
    res.json({
      enabled: Boolean(GOOGLE_CLIENT_ID),
      clientId: GOOGLE_CLIENT_ID || null
    });
  });

  // GOOGLE OAUTH SIGN-IN / SIGN-UP (CUSTOMERS ONLY)
  app.post("/api/auth/google", verifyCsrf, async (req, res) => {
    try {
      if (!googleClient || !GOOGLE_CLIENT_ID) {
        return res.status(503).json({
          message:
            "Google Sign-In is not configured on this server yet. Set GOOGLE_CLIENT_ID in environment variables."
        });
      }

      const credential = req.body?.credential;
      if (
        typeof credential !== "string" ||
        !credential.trim() ||
        credential.length > 4096
      ) {
        return res.status(400).json({
          message: "Missing or invalid Google credential token."
        });
      }

      let ticket;
      try {
        ticket = await googleClient.verifyIdToken({
          idToken: credential.trim(),
          audience: GOOGLE_CLIENT_ID
        });
      } catch {
        return res.status(401).json({
          message: "Google authentication token could not be verified or has expired."
        });
      }

      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email) {
        return res.status(401).json({
          message: "Google token payload is incomplete."
        });
      }

      if (payload.email_verified !== true) {
        return res.status(403).json({
          message:
            "Your Google account email must be verified before signing in or linking accounts."
        });
      }

      const issuer = String(payload.iss || "");
      if (
        issuer !== "accounts.google.com" &&
        issuer !== "https://accounts.google.com"
      ) {
        return res.status(401).json({
          message: "Invalid Google token issuer."
        });
      }

      const googleSub = String(payload.sub);
      const cleanEmail = String(payload.email).trim().toLowerCase();
      const fullName =
        sanitizeOptionalText(payload.name, 100) ||
        cleanEmail.split("@")[0];
      const pictureUrl =
        typeof payload.picture === "string" &&
        /^https:\/\/[a-z0-9.-]+/i.test(payload.picture)
          ? payload.picture.slice(0, 512)
          : null;
      const now = new Date().toISOString();

      let user = users.find((u) => u.google_sub === googleSub);
      if (!user) {
        user = users.find((u) => u.email === cleanEmail);
      }

      if (user) {
        if (user.role !== "customer") {
          return res.status(403).json({
            message:
              "Administrator accounts cannot authenticate via Google Sign-In. Please use the Admin Portal."
          });
        }

        if (user.google_sub && user.google_sub !== googleSub) {
          return res.status(409).json({
            message:
              "This email is already linked to a different Google account."
          });
        }

        user.google_sub = googleSub;
        user.picture_url = pictureUrl || user.picture_url;
        user.email_verified = true;
        user.auth_provider = user.password_hash ? "hybrid" : "google";
        user.last_login_at = now;
      } else {
        user = {
          id: nextUserId++,
          name: fullName,
          email: cleanEmail,
          password_hash: null,
          role: "customer",
          google_sub: googleSub,
          picture_url: pictureUrl,
          email_verified: true,
          auth_provider: "google",
          created_at: now,
          last_login_at: now
        };
        users.push(user);
      }

      const safeUser = toSafeUser(user);
      createSession(req, res, safeUser);

      return res.json({
        message: "Signed in with Google!",
        user: safeUser
      });
    } catch (error) {
      console.error("Google OAuth error:", error.message);
      return res.status(500).json({
        message: "Unable to complete Google Sign-In."
      });
    }
  });

  // REGISTER API
  app.post("/api/auth/register", verifyCsrf, async (req, res) => {
    try {
      const { name, email, password } = req.body;

      if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim()
      ) {
        return res.status(400).json({
          message: "All fields are required."
        });
      }

      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();

      if (
        cleanName.length > 100 ||
        cleanEmail.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
      ) {
        return res.status(400).json({
          message: "Invalid name or email."
        });
      }

      if (
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
      ) {
        return res.status(400).json({
          message:
            "Use a password of at least 8 characters and at most 72 bytes."
        });
      }

      const existing = users.find((u) => u.email === cleanEmail);
      if (existing) {
        return res.status(409).json({
          message: "Email already registered."
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const now = new Date().toISOString();
      const newUser = {
        id: nextUserId++,
        name: cleanName,
        email: cleanEmail,
        password_hash: passwordHash,
        role: "customer",
        google_sub: null,
        picture_url: null,
        email_verified: false,
        auth_provider: "local",
        created_at: now,
        last_login_at: now
      };

      users.push(newUser);

      const safeUser = toSafeUser(newUser);
      createSession(req, res, safeUser);

      res.status(201).json({
        message: "Account created successfully!",
        user: safeUser
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({
        message: "Registration failed."
      });
    }
  });

  // LOGIN API
  app.post("/api/auth/login", verifyCsrf, async (req, res) => {
    try {
      const { email, password } = req.body;

      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password ||
        Buffer.byteLength(password, "utf8") > 72
      ) {
        return res.status(400).json({
          message: "Invalid email or password."
        });
      }

      const user = users.find(
        (u) => u.email === email.trim().toLowerCase()
      );

      if (!user) {
        return res.status(401).json({
          message: "Invalid email or password."
        });
      }

      if (!user.password_hash) {
        return res.status(401).json({
          message:
            "This account uses Google Sign-In. Please click Continue with Google."
        });
      }

      const validPassword = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!validPassword) {
        return res.status(401).json({
          message: "Invalid email or password."
        });
      }

      user.last_login_at = new Date().toISOString();
      const safeUser = toSafeUser(user);
      createSession(req, res, safeUser);

      res.json({
        message: "Login successful!",
        user: safeUser
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({
        message: "Login failed."
      });
    }
  });

  // CURRENT USER API
  app.get("/api/auth/me", (req, res) => {
    const user = getUserFromRequest(req);
    res.json({ user });
  });

  // LOGOUT API
  app.post("/api/auth/logout", verifyCsrf, (req, res) => {
    const { maxAge: _maxAge, ...clearOpts } = getCookieOptions(req);
    res.clearCookie("sportify_token", clearOpts);

    res.json({
      message: "Logged out successfully."
    });
  });

  // PLACE ORDER API
  app.post("/api/orders", verifyCsrf, requireAuth, (req, res) => {
    try {
      const { customer, items, payment } = req.body;

      if (
        !customer ||
        !Array.isArray(items) ||
        items.length === 0 ||
        items.length > 100
      ) {
        return res.status(400).json({
          message: "Invalid order details."
        });
      }

      const fields = [
        "fullName",
        "email",
        "phone",
        "address",
        "city",
        "state",
        "pincode"
      ];

      for (const field of fields) {
        if (
          typeof customer[field] !== "string" ||
          !customer[field].trim() ||
          customer[field].length > 500
        ) {
          return res.status(400).json({
            message: "Complete all delivery details."
          });
        }
      }

      if (!["cod", "demo"].includes(payment)) {
        return res.status(400).json({
          message: "Invalid payment method."
        });
      }

      const verifiedItems = [];
      let baseSubtotal = 0;
      let customizationTotal = 0;

      for (const item of items) {
        const product = resolveCatalogProduct(item);
        const quantity = Number(item.quantity);

        if (
          !product ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 100
        ) {
          return res.status(400).json({
            message: "Invalid product or quantity."
          });
        }

        const name = sanitizeOptionalText(item.name, 50);
        const number = sanitizeOptionalText(item.number, 10);

        if (
          name.length > 50 ||
          (number && !/^\d{1,3}$/.test(number))
        ) {
          return res.status(400).json({
            message: "Invalid jersey name or number."
          });
        }

        const customChargePerUnit = (name ? 100 : 0) + (number ? 50 : 0);
        const baseUnitPrice = product.price;
        const unitPrice = baseUnitPrice + customChargePerUnit;
        const lineTotal = unitPrice * quantity;

        baseSubtotal += baseUnitPrice * quantity;
        customizationTotal += customChargePerUnit * quantity;

        verifiedItems.push({
          id: product.backendProductId || Number(item.id) || 0,
          catalogProductId: product.id,
          productName: product.name,
          sport: product.sport || sanitizeOptionalText(item.sport, 40),
          sportSlug: product.sportSlug || sanitizeOptionalText(item.sportSlug, 40),
          garmentType:
            product.garmentType || sanitizeOptionalText(item.garmentType, 30) || "jersey",
          sleeveStyle: sanitizeOptionalText(item.sleeveStyle, 30) || "half",
          collarStyle: sanitizeOptionalText(item.collarStyle, 30) || "round",
          fabric: sanitizeOptionalText(item.fabric, 40) || product.defaultFabric || "mesh",
          colour: sanitizeOptionalText(item.colour, 20) || "#06038D",
          secondary: sanitizeOptionalText(item.secondary, 20) || "#FF671F",
          accent: sanitizeOptionalText(item.accent, 20) || "#046A38",
          pattern: sanitizeOptionalText(item.pattern, 30) || "solid",
          size: sanitizeOptionalText(item.size, 10) || "M",
          name,
          number,
          teamName: sanitizeOptionalText(item.teamName, 60),
          clubName: sanitizeOptionalText(item.clubName, 60),
          logoCount: Math.max(0, Math.min(10, Number(item.logoCount) || 0)),
          savedDesignId: sanitizeOptionalText(item.savedDesignId, 80) || null,
          previewDataUrl: sanitizeImageDataUrl(item.previewDataUrl),
          backPreviewDataUrl: sanitizeImageDataUrl(item.backPreviewDataUrl),
          quantity,
          baseUnitPrice,
          customizationChargePerUnit: customChargePerUnit,
          unitPrice,
          totalPrice: lineTotal
        });
      }

      const subtotal = verifiedItems.reduce(
        (sum, item) => sum + item.totalPrice,
        0
      );
      const discount = 0;
      const tax = 0;
      const shipping = subtotal >= 2000 ? 0 : 99;
      const total = subtotal - discount + tax + shipping;

      const orderId =
        "SS-" + crypto.randomUUID().toUpperCase().slice(0, 12);
      const orderReference =
        "SI-" + Date.now().toString(36).toUpperCase();
      const paymentStatus =
        payment === "demo" ? "Demo Paid" : "Pending";
      const status = "Order Placed";
      const date = new Date().toISOString();
      const expectedDelivery = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .slice(0, 10);

      const statusHistory = [
        {
          stage: "Order Placed",
          status: "Order Placed",
          timestamp: date,
          note: "Order received by Sportify India."
        }
      ];

      if (payment === "demo") {
        statusHistory.push({
          stage: "Payment Confirmed",
          status: "Order Placed",
          timestamp: date,
          note: "Demo checkout confirmation recorded."
        });
      }

      const newOrder = {
        orderId,
        orderReference,
        userId: req.user.id,
        date,
        updatedAt: date,
        customer: {
          fullName: customer.fullName.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
          city: customer.city.trim(),
          state: customer.state.trim(),
          pincode: customer.pincode.trim()
        },
        items: verifiedItems,
        baseSubtotal,
        customizationTotal,
        subtotal,
        discount,
        tax,
        shipping,
        total,
        payment,
        paymentStatus,
        transactionId: null,
        paymentDate: payment === "demo" ? date : null,
        status,
        courierPartner: null,
        trackingNumber: null,
        expectedDeliveryDate: expectedDelivery,
        cancellationReason: null,
        statusHistory
      };

      orders.unshift(newOrder);

      res.status(201).json({
        message: "Order placed successfully!",
        order: serializeOrderForOwner(newOrder)
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({
        message: "Unable to place order."
      });
    }
  });

  // CUSTOMER ORDER LIST API
  app.get("/api/orders", requireAuth, (req, res) => {
    const userOrders = orders
      .filter((o) => o.userId === req.user.id)
      .map(serializeOrderForOwner);

    res.json({ orders: userOrders });
  });

  // CUSTOMER SINGLE ORDER DETAILS API (OWNERSHIP VERIFIED)
  app.get("/api/orders/:orderId", requireAuth, (req, res) => {
    const { orderId } = req.params;
    const order = orders.find((o) => o.orderId === orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({
        message: "You do not have access to this order."
      });
    }

    return res.json({
      order: serializeOrderForOwner(order)
    });
  });

  // CUSTOMER ORDER TRACKING API (OWNERSHIP VERIFIED)
  app.get("/api/orders/:orderId/tracking", requireAuth, (req, res) => {
    const { orderId } = req.params;
    const order = orders.find((o) => o.orderId === orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({
        message: "You do not have access to tracking for this order."
      });
    }

    return res.json({
      orderId: order.orderId,
      status: order.status,
      paymentStatus: order.paymentStatus,
      courierPartner: order.courierPartner,
      trackingNumber: order.trackingNumber,
      expectedDeliveryDate: order.expectedDeliveryDate,
      history: order.statusHistory || []
    });
  });

  // CUSTOMER CANCEL ORDER API (BUSINESS RULE & OWNERSHIP VERIFIED)
  app.post("/api/orders/:orderId/cancel", verifyCsrf, requireAuth, (req, res) => {
    const { orderId } = req.params;
    const order = orders.find((o) => o.orderId === orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({
        message: "You do not have permission to cancel this order."
      });
    }

    if (!CANCELLABLE_STATUSES.includes(order.status)) {
      return res.status(409).json({
        message: `Orders in "${order.status}" status can no longer be cancelled online.`
      });
    }

    const reason =
      sanitizeOptionalText(req.body?.reason, 200) ||
      "Cancelled by customer";
    const now = new Date().toISOString();

    order.status = "Cancelled";
    order.cancellationReason = reason;
    order.updatedAt = now;
    order.statusHistory = [
      ...(order.statusHistory || []),
      {
        stage: "Cancelled",
        status: "Cancelled",
        timestamp: now,
        note: reason
      }
    ];

    return res.json({
      message: "Order cancelled successfully.",
      order: serializeOrderForOwner(order)
    });
  });

  // CUSTOMER REORDER API (VERIFIES CURRENT AVAILABILITY & PRICING)
  app.post("/api/orders/:orderId/reorder", verifyCsrf, requireAuth, (req, res) => {
    const { orderId } = req.params;
    const order = orders.find((o) => o.orderId === orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({
        message: "You do not have permission to reorder this order."
      });
    }

    const availableItems = [];
    const unavailableItems = [];

    for (const item of order.items || []) {
      const currentProduct = resolveCatalogProduct(item);
      if (!currentProduct) {
        unavailableItems.push({
          productName: item.productName,
          reason: "Product is no longer available in the active catalog."
        });
        continue;
      }

      const name = sanitizeOptionalText(item.name, 50);
      const number = sanitizeOptionalText(item.number, 10);
      const customFee = (name ? 100 : 0) + (number ? 50 : 0);
      const currentUnitPrice = currentProduct.price + customFee;
      const qty = Math.max(1, Math.min(100, Number(item.quantity) || 1));

      availableItems.push({
        id: currentProduct.backendProductId || item.id || 0,
        catalogProductId: currentProduct.id,
        productName: currentProduct.name,
        sport: currentProduct.sport || item.sport,
        sportSlug: currentProduct.sportSlug || item.sportSlug,
        garmentType: currentProduct.garmentType || item.garmentType || "jersey",
        sleeveStyle: item.sleeveStyle || "half",
        collarStyle: item.collarStyle || "round",
        fabric: item.fabric || currentProduct.defaultFabric || "mesh",
        colour: item.colour || "#06038D",
        secondary: item.secondary || "#FF671F",
        accent: item.accent || "#046A38",
        pattern: item.pattern || "solid",
        size: item.size || "M",
        name,
        number,
        teamName: item.teamName || "",
        clubName: item.clubName || "",
        logoCount: item.logoCount || 0,
        previewDataUrl: item.previewDataUrl || null,
        quantity: qty,
        unitPrice: currentUnitPrice,
        totalPrice: currentUnitPrice * qty
      });
    }

    return res.json({
      message:
        availableItems.length > 0
          ? "Verified items ready to add to your cart."
          : "No items from this order are currently available.",
      availableItems,
      unavailableItems
    });
  });

  // ADMIN DASHBOARD API
  app.get(
    "/api/admin/dashboard",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const totalOrders = orders.length;
      const totalRevenue = orders.reduce(
        (sum, o) => sum + o.total,
        0
      );
      const pendingOrders = orders.filter(
        (o) => o.status !== "Delivered" && o.status !== "Cancelled"
      ).length;
      const totalCustomers = users.filter(
        (u) => u.role === "customer"
      ).length;

      const detailedOrders = orders.map((o) => {
        const account = users.find((u) => u.id === o.userId);
        return {
          ...serializeOrderForOwner(o),
          customerName: account?.name || o.customer?.fullName || "Customer",
          customerEmail: account?.email || o.customer?.email || ""
        };
      });

      res.json({
        stats: {
          totalOrders,
          totalRevenue,
          pendingOrders,
          totalCustomers
        },
        orders: detailedOrders
      });
    }
  );

  // ADMIN UPDATE ORDER STATUS
  app.patch(
    "/api/admin/orders/:orderId/status",
    verifyCsrf,
    requireAuth,
    requireAdmin,
    (req, res) => {
      const { orderId } = req.params;
      const { status, stage, note, courierPartner, trackingNumber, expectedDeliveryDate } =
        req.body || {};

      if (!ALLOWED_ORDER_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid order status."
        });
      }

      const order = orders.find((o) => o.orderId === orderId);
      if (!order) {
        return res.status(404).json({
          message: "Order not found."
        });
      }

      const now = new Date().toISOString();
      order.status = status;
      order.updatedAt = now;
      if (courierPartner) {
        order.courierPartner = sanitizeOptionalText(courierPartner, 80);
      }
      if (trackingNumber) {
        order.trackingNumber = sanitizeOptionalText(trackingNumber, 80);
      }
      if (expectedDeliveryDate) {
        order.expectedDeliveryDate = sanitizeOptionalText(expectedDeliveryDate, 20);
      }

      order.statusHistory = [
        ...(order.statusHistory || []),
        {
          stage: sanitizeOptionalText(stage, 40) || status,
          status,
          timestamp: now,
          note: sanitizeOptionalText(note, 200) || `Status updated to ${status}.`
        }
      ];

      res.json({
        message: "Order status updated successfully!",
        status,
        order: serializeOrderForOwner(order)
      });
    }
  );

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api/")) {
        return next();
      }
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(
      `Sportify Studio running at http://${HOST}:${PORT}`
    );
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

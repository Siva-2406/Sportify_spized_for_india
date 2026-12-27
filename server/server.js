require("dotenv").config();
const { registerChatRoutes } = require("./chatRoutes");
const { registerAdminChatRoutes } = require("./adminChatRoutes");
const { registerAdminKnowledgeRoutes } = require("./adminKnowledgeRoutes");
const { registerAdminNotificationRoutes } = require("./adminNotificationRoutes");
const { registerAIDesignRoutes } = require("./aiDesignRoutes");
const { registerGoogleAuth } = require("./googleAuth");
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");
const { registerProductRoutes } = require("./productRoutes");
const { registerReviewRoutes } = require("./reviewRoutes");
const { registerDesignRoutes } = require("./designRoutes");
const {
  registerOrderTrackingAndLanguageRoutes,
  recordOrderStatusHistory
} = require("./orderTrackingRoutes");
const { authorize } = require("./authMiddleware");
const { registerAdminPortalRoutes } = require("./adminPortalRoutes");
const { registerPaymentRoutes } = require("./payments/paymentRoutes");
const { registerProductionRoutes } = require("./portals/productionRoutes");
const { registerSupportRoutes } = require("./portals/supportRoutes");
const { registerTeamRoutes } = require("./portals/teamRoutes");
const {
  registerCustomerProfileRoutes,
  normalizeIndianMobile,
  isValidIndianMobile,
  validateStateAndDistrict,
  sanitizeCoordinates
} = require("./customerProfileRoutes");
const { i18nMiddleware } = require("./i18n/messages");
const {
  getAllowedSizes,
  getAllowedFits,
  VALID_CATEGORIES
} = require("./customerCategories");
const app = express();
const path = require("path");
const {
  getActiveCatalogue
} = require("./catalogueService");

const IS_PRODUCTION = process.env.NODE_ENV === "production";

// Fail fast in production if JWT_SECRET is missing or weak
if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.trim().length < 32
) {
  if (IS_PRODUCTION) {
    console.error(
      "FATAL: JWT_SECRET must be set to at least 32 characters in production."
    );
    process.exit(1);
  } else {
    console.warn(
      "WARNING: JWT_SECRET is missing or shorter than 32 characters. Set a strong secret in server/.env."
    );
  }
}

// Trust reverse proxy headers (required on Render/Railway for rate limiting & secure cookies)
app.set("trust proxy", 1);

// Security HTTP headers (allow cross-origin images/resources for GLB models & assets)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

// Build explicit CORS allowlist from env vars (+ localhost in development only)
const configuredOrigins = (
  process.env.CLIENT_ORIGIN ||
  process.env.ALLOWED_CORS_ORIGINS ||
  process.env.APP_ORIGIN ||
  ""
)
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

const devOrigins = IS_PRODUCTION
  ? []
  : [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:3000",
      "http://127.0.0.1:3000"
    ];

const allowedOrigins = new Set([...configuredOrigins, ...devOrigins]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server / curl requests without Origin header
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, "");
      if (allowedOrigins.has(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed."));
    },
    credentials: true
  })
);

app.use(
  express.json({
    limit: "8mb",
    verify: (req, _res, buf) => {
      if (req.originalUrl === "/api/payments/webhook") {
        req.rawBody = buf.toString("utf8");
      }
    }
  })
);
app.use(cookieParser());
app.use(i18nMiddleware);

function getDbSslConfig() {
  const flag = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (flag === "true" || flag === "1" || flag === "require") {
    return {
      minVersion: "TLSv1.2",
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false"
    };
  }
  return undefined;
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ...(getDbSslConfig() ? { ssl: getDbSslConfig() } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 50,
  connectTimeout: 10000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
});

app.get("/", (req, res) => {
  res.json({
    message: "DISEK Backend is running!"
  });
});

async function healthHandler(req, res) {
  try {
    await db.query("SELECT 1");

    return res.json({
      status: "ok",
      db: "connected",
      lang: req.lang,
      message: req.t("db_connected")
    });
  } catch (error) {
    console.error("Health check DB error:", error.code || error.message);

    return res.status(503).json({
      status: "error",
      db: "disconnected",
      lang: req.lang,
      message: req.t("db_failed")
    });
  }
}

app.get("/health", healthHandler);
app.get("/api/health", healthHandler);


// AUTHENTICATION

function getCookieOptions() {
  const sameSiteEnv = String(process.env.COOKIE_SAMESITE || "")
    .trim()
    .toLowerCase();
  const sameSite = ["strict", "lax", "none"].includes(sameSiteEnv)
    ? sameSiteEnv
    : IS_PRODUCTION
      ? "none"
      : "lax";

  return {
    httpOnly: true,
    sameSite,
    secure: IS_PRODUCTION || sameSite === "none",
    maxAge: 24 * 60 * 60 * 1000
  };
}

function createSession(res, user) {
  const token = jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.cookie("sportify_token", token, getCookieOptions());
}

// REGISTER API

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many registration attempts. Try again after 15 minutes."
  }
});

app.post("/api/auth/register", registerLimiter, async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      mobileNumber,
      state,
      district,
      termsAccepted
    } = req.body;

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
        message: "Use a password of at least 8 characters and at most 72 bytes."
      });
    }

    let cleanMobile = null;
    if (mobileNumber !== undefined && mobileNumber !== null && String(mobileNumber).trim() !== "") {
      if (!isValidIndianMobile(mobileNumber)) {
        return res.status(400).json({
          message: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
        });
      }
      cleanMobile = normalizeIndianMobile(mobileNumber);
    }

    let cleanState = null;
    let cleanDistrict = null;
    if (String(state || "").trim() || String(district || "").trim()) {
      const sd = validateStateAndDistrict(state, district);
      if (!sd.valid) {
        return res.status(400).json({ message: sd.message });
      }
      cleanState = sd.state;
      cleanDistrict = sd.district;
    }

    const [existing] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const termsAt = termsAccepted === true ? new Date() : null;

    const [result] = await db.execute(
      `INSERT INTO users
       (name, email, mobile_number, state, district, terms_accepted_at, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cleanName, cleanEmail, cleanMobile, cleanState, cleanDistrict, termsAt, passwordHash]
    );

    const user = {
      id: result.insertId,
      name: cleanName,
      email: cleanEmail,
      mobileNumber: cleanMobile || "",
      state: cleanState || "",
      district: cleanDistrict || "",
      role: "customer",
      createdAt: new Date().toISOString()
    };

    createSession(res, user);

    res.status(201).json({
      message: "Account created successfully!",
      user
    });

  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    console.error(error.message);

    res.status(500).json({
      message: "Registration failed."
    });
  }
});

// LOGIN API

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    message: "Too many login attempts. Try again after 15 minutes."
  }
});

app.post("/api/auth/login", loginLimiter, async (req, res) => {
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

    const [users] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const user = users[0];
    // Block demo accounts in production even if they exist in the database
    if (IS_PRODUCTION && String(user.email || "").toLowerCase().endsWith("@disek.demo")) {
      return res.status(403).json({
        message: "Demo accounts are disabled in production."
      });
    }
    if (user.is_active === 0) {
      return res.status(403).json({
        message: "This account has been deactivated."
      });
    }
    if (!user.password_hash) {
      return res.status(401).json({
        message: "This account uses Google Sign-In."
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

    createSession(res, user);

    res.json({
      message: "Login successful!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        mobileNumber: user.mobile_number || "",
        state: user.state || "",
        district: user.district || "",
        selectedTheme: user.selected_theme || "solar-performance",
        appearanceMode: user.appearance_mode || "light",
        createdAt: user.created_at || null
      }
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Login failed."
    });
  }
});

// CURRENT USER API

app.get("/api/auth/me", async (req, res) => {
  try {
    const token = req.cookies.sportify_token;

    if (!token) {
      return res.status(401).json({
        message: "Not logged in."
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const [users] = await db.execute(
      "SELECT * FROM users WHERE id = ?",
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "User not found."
      });
    }

    const row = users[0];
    if (row.is_active === 0) {
      return res.status(403).json({
        message: "This account has been deactivated."
      });
    }
    res.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        mobileNumber: row.mobile_number || "",
        state: row.state || "",
        district: row.district || "",
        selectedTheme: row.selected_theme || "solar-performance",
        appearanceMode: row.appearance_mode || "light",
        pictureUrl: row.picture_url || null,
        authProvider: row.auth_provider || "local",
        emailVerified: Boolean(row.email_verified),
        createdAt: row.created_at || null,
        updatedAt: row.updated_at || null,
        isActive: row.is_active === undefined ? true : Boolean(row.is_active)
      }
    });

  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired session."
    });
  }
});

// LOGOUT API

app.post("/api/auth/logout", (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie("sportify_token", clearOptions);

  res.json({
    message: "Logged out successfully."
  });
});


// ORDER AUTHENTICATION MIDDLEWARE

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies.sportify_token;

    if (!token) {
      return res.status(401).json({
        message: "Please login first."
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const [users] = await db.execute(
      "SELECT * FROM users WHERE id = ?",
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "User not found."
      });
    }

    const row = users[0];
    if (row.is_active === 0) {
      return res.status(403).json({
        message: "This account has been deactivated."
      });
    }

    req.user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      isActive: row.is_active === undefined ? true : Boolean(row.is_active)
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired session."
    });
  }
}

async function optionalAuth(req, res, next) {
  req.user = null;

  const token = req.cookies?.sportify_token;

  if (!token) {
    return next();
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch {
    return next();
  }

  try {
    const [users] = await db.execute(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [decoded.id]
    );

    req.user = users[0] || null;

    return next();
  } catch (error) {
    console.error(
      "Optional authentication error:",
      error.code || "UNKNOWN"
    );

    return res.status(503).json({
      message: "Unable to verify session."
    });
  }
}


// PLACE ORDER API

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many order requests. Please wait and try again."
  }
});

app.post("/api/orders", requireAuth, orderLimiter, async (req, res) => {
  try {
    const { customer, items, payment, requestId } = req.body;

    if (
      typeof requestId !== "string" ||
      !/^[a-zA-Z0-9-]{1,64}$/.test(requestId)
    ) {
      return res.status(400).json({
        message: "Invalid checkout request ID."
      });
    }

    const requestHash = crypto
      .createHash("sha256")
      .update(JSON.stringify({
        customer,
        items,
        payment
      }))
      .digest("hex");

    const [existingOrders] = await db.execute(
      `SELECT * FROM orders
       WHERE user_id = ? AND request_id = ?`,
      [req.user.id, requestId]
    );

    
    if (existingOrders.length > 0) {
      const row = existingOrders[0];
      if (
        row.request_hash &&
        row.request_hash !== requestHash
      ) {
        return res.status(409).json({
          message: "Request ID already used with different order details."
        });
      }
      return res.status(200).json({
        message: "Existing order recovered successfully!",
        recovered: true,
        order: {
          orderId: row.order_id,
          date: row.created_at,

          customer:
            typeof row.customer_details === "string"
              ? JSON.parse(row.customer_details)
              : row.customer_details,

          items:
            typeof row.items === "string"
              ? JSON.parse(row.items)
              : row.items,

          subtotal: Number(row.subtotal),
          shipping: Number(row.shipping),
          total: Number(row.total),
          payment: row.payment_method,
          paymentStatus: row.payment_status,
          status: row.status
        }
      });
    }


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
      "fullName", "email", "phone",
      "address", "city", "state", "pincode"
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      return res.status(400).json({
        message: "Invalid email address."
      });
    }

    if (!/^[0-9]{10}$/.test(customer.phone.trim())) {
      return res.status(400).json({
        message: "Phone number must contain 10 digits."
      });
    }

    if (!/^[1-9][0-9]{5}$/.test(customer.pincode.trim())) {
      return res.status(400).json({
        message: "Invalid Indian PIN code."
      });
    }
    if (!["cod", "demo"].includes(payment)) {
      return res.status(400).json({
        message: "Invalid payment method."
      });
    }

    const liveCatalogue = await getActiveCatalogue(db);

    const liveProductMap = new Map(
      liveCatalogue.map((product) => [
        product.id,
        product
      ])
    );

    const verifiedItems = [];
    for (const item of items) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      ) {
        return res.status(400).json({
          message: "Invalid cart item."
        });
      }
      const modern =
        typeof item.catalogProductId === "string";

      if (!modern) {
        return res.status(400).json({
          message:
            "This cart item uses an older catalogue. Please remove it and add the product again."
        });
      }

      const product = liveProductMap.get(
        item.catalogProductId
      );

      if (!product) {
        return res.status(409).json({
          message:
            "A product in your cart is no longer available. Please review your cart."
        });
      }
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

      const validColour = /^#[0-9a-fA-F]{6}$/;

      if (
        typeof item.colour !== "string" ||
        typeof item.secondary !== "string" ||
        !validColour.test(item.colour) ||
        !validColour.test(item.secondary)
      ) {
        return res.status(400).json({
          message: "Invalid jersey colour."
        });
      }

      const customerCategory =
        item.designSnapshot?.customerCategory ??
        item.customerCategory ??
        (["skirt", "dress"].includes(product.garmentType)
          ? "women"
          : "men");

      if (
        modern &&
        !VALID_CATEGORIES.includes(customerCategory)
      ) {
        return res.status(400).json({
          message: "Invalid customer category."
        });
      }

      const allowedSizes = modern
        ? getAllowedSizes(product, customerCategory)
        : ["S", "M", "L", "XL", "XXL"];

      const allowedPatterns = modern ? ["solid", "stripes", "horizontal", "diagonal", "gradient", "geometric", "honeycomb", "abstract", "dotted", "camo", "wave", "grid", "speedlines", "chessboard", "target", "lightning", "tricolour"] : ["solid", "diagonal", "stripes"];

      if (!allowedSizes.includes(item.size)) {
        return res.status(400).json({
          message: "Invalid jersey size."
        });
      }

      if (!allowedPatterns.includes(item.pattern)) {
        return res.status(400).json({
          message: "Invalid jersey pattern."
        });
      }
      const name = String(item.name ?? "").trim();
      const number = String(item.number ?? "").trim();

      if (
        name.length > (modern ? 18 : 15) ||
        (number && !(modern ? /^\d{1,3}$/ : /^\d{1,2}$/).test(number))
      ) {
        return res.status(400).json({
          message: "Invalid jersey name or number."
        });
      }
      let unitPrice =
        product.price +
        (name ? 100 : 0) +
        (number && (!modern || (product.garmentType !== "skirt" && product.sportSlug !== "chess")) ? 50 : 0);

      const design = item.designSnapshot;
      const allowedFits = modern
        ? getAllowedFits(product, customerCategory)
        : [];

      const fit =
        design?.fit ??
        item.fit ??
        allowedFits[0];

      if (modern && (
        !allowedFits.includes(fit) ||
        (item.fit !== undefined && item.fit !== fit) ||
        (
          item.customerCategory !== undefined &&
          item.customerCategory !== customerCategory
        )
      )) {
        return res.status(400).json({
          message: "Invalid customer category or fit."
        });
      }
      if (modern && (!design || typeof design !== "object" || Array.isArray(design) ||
          design.productId !== product.id || design.garmentType !== product.garmentType ||
          design.size !== item.size || design.patternId !== item.pattern ||
          !design.colours || Object.values(design.colours).some(c => typeof c !== "string" || !validColour.test(c)) ||
          !Array.isArray(design.logos) || design.logos.length > 20 ||
          !Array.isArray(design.teamRoster) || design.teamRoster.length > 100 ||
          (design.teamRoster.length > 0 && design.teamRoster.length !== quantity) ||
          JSON.stringify(design).length > 2000000)) {
        return res.status(400).json({ message: "Invalid or oversized customization design." });
      }
      if (modern) {
        const invalidRoster = design.teamRoster.some(player =>
          !player ||
          typeof player !== "object" ||
          Array.isArray(player) ||
          typeof player.name !== "string" ||
          player.name.length > 18 ||
          typeof player.number !== "string" ||
          !/^\d{0,3}$/.test(player.number) ||
          (!player.name.trim() && !player.number.trim()) ||
          !allowedSizes.includes(player.size) ||
          (
            player.isCaptain !== undefined &&
            typeof player.isCaptain !== "boolean"
          )
        );

        if (invalidRoster) {
          return res.status(400).json({
            message: "Invalid player details in team roster."
          });
        }
      }
      if (modern && design.teamRoster.length > 0) {
        const supportsNumberPrint =
          product.garmentType !== "skirt" &&
          product.sportSlug !== "chess";

        const rosterTotal = design.teamRoster.reduce(
          (sum, player) => {
            const nameCharge = player.name.trim() ? 100 : 0;

            const numberCharge =
              supportsNumberPrint && player.number.trim()
                ? 50
                : 0;

            return sum + product.price +
              nameCharge + numberCharge;
          },
          0
        );

        unitPrice = rosterTotal / quantity;
      }
      const submittedUnitPrice = item.unitPrice;

      if (
        typeof submittedUnitPrice !== "number" ||
        !Number.isFinite(submittedUnitPrice) ||
        Math.round(submittedUnitPrice * quantity * 100) !==
          Math.round(unitPrice * quantity * 100)
      ) {
        return res.status(409).json({
          message:
            "Product pricing has changed. Please refresh your cart and review the updated total.",
          code: "PRICE_CHANGED"
        });
      }
      verifiedItems.push({
        ...(modern ? { catalogProductId: product.id, garmentType: product.garmentType,
          fabric: design.fabric, teamName: design.text?.teamName || "", designSnapshot: design } : {}),
        customerCategory: customerCategory,
        ...(modern ? { fit } : {}),
        id: product.id,
        productName: product.name,
        sport: product.sport,
        colour: item.colour,
        secondary: item.secondary,
        pattern: item.pattern,
        size: item.size,
        name,
        number,
        quantity,
        unitPrice,
        totalPrice: Math.round(unitPrice * quantity * 100) / 100
      });
    }

    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.totalPrice,
      0
    );

    const shipping = subtotal >= 2000 ? 0 : 99;
    const total = subtotal + shipping;

    const orderId =
      "SS-" +
      require("crypto").randomUUID().toUpperCase();

    const paymentStatus =
      payment === "demo" ? "Demo Paid" : "Pending";

    const status = "Order Placed";

    const parsedCoords = sanitizeCoordinates(customer.latitude, customer.longitude);
    if (parsedCoords.error) {
      return res.status(400).json({ message: parsedCoords.error });
    }
    const deliveryLat = parsedCoords.latitude;
    const deliveryLng = parsedCoords.longitude;
    const deliveryFormatted = customer.formattedAddress
      ? String(customer.formattedAddress).trim().slice(0, 500)
      : null;
    const deliveryProvider =
      deliveryLat !== null && deliveryLng !== null
        ? String(customer.mapProvider || "openstreetmap").trim().slice(0, 40)
        : null;

    const immutableCustomerSnapshot = {
      ...customer,
      latitude: deliveryLat,
      longitude: deliveryLng,
      formattedAddress: deliveryFormatted || "",
      mapProvider: deliveryProvider || null
    };

    await db.execute(
      `INSERT INTO orders (
        order_id,
        user_id,
        customer_details,
        delivery_latitude,
        delivery_longitude,
        delivery_formatted_address,
        delivery_map_provider,
        items,
        subtotal,
        shipping,
        total,
        payment_method,
        payment_status,
        status,
        request_id,
        request_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        req.user.id,
        JSON.stringify(immutableCustomerSnapshot),
        deliveryLat,
        deliveryLng,
        deliveryFormatted,
        deliveryProvider,
        JSON.stringify(verifiedItems),
        subtotal,
        shipping,
        total,
        payment,
        paymentStatus,
        status,
        requestId,
        requestHash
      ]
    );

    await recordOrderStatusHistory(
      db,
      orderId,
      status,
      status,
      "Order placed by customer.",
      req.user.id
    );

    res.status(201).json({
      message: "Order placed successfully!",
      order: {
        orderId,
        date: new Date().toISOString(),
        customer: immutableCustomerSnapshot,
        deliveryLatitude: deliveryLat,
        deliveryLongitude: deliveryLng,
        deliveryFormattedAddress: deliveryFormatted || "",
        deliveryMapProvider: deliveryProvider,
        items: verifiedItems,
        subtotal,
        shipping,
        total,
        payment,
        paymentStatus,
        status
      }
    });

    }catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        try {
          const [rows] = await db.execute(
            `SELECT * FROM orders
             WHERE user_id = ? AND request_id = ?`,
            [req.user.id, req.body.requestId]
          );

          if (rows.length > 0) {
            const row = rows[0];

            const retryHash = crypto
              .createHash("sha256")
              .update(JSON.stringify({
                customer: req.body.customer,
                items: req.body.items,
                payment: req.body.payment
              }))
              .digest("hex");

            if (
              row.request_hash &&
              row.request_hash !== retryHash
            ) {
              return res.status(409).json({
                message: "Request ID already used with different order details."
              });
            }

            return res.status(200).json({
              message: "Existing order recovered successfully!",
              recovered: true,
              order: {
                orderId: row.order_id,
                date: row.created_at,

                customer:
                  typeof row.customer_details === "string"
                    ? JSON.parse(row.customer_details)
                    : row.customer_details,

                items:
                  typeof row.items === "string"
                    ? JSON.parse(row.items)
                    : row.items,

                subtotal: Number(row.subtotal),
                shipping: Number(row.shipping),
                total: Number(row.total),
                payment: row.payment_method,
                paymentStatus: row.payment_status,
                status: row.status
              }
            });
          }
        } catch (recoveryError) {
          console.error(recoveryError.message);
        }

        return res.status(409).json({
          message: "Duplicate order request detected."
        });
      }


      console.error(error.message);

      res.status(500).json({
        message: "Unable to place order."
      });
    }
});


// INDIVIDUAL ORDER HISTORY API

app.get("/api/orders", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    const orders = rows.map((row) => ({
      orderId: row.order_id,
      date: row.created_at,

      customer:
        typeof row.customer_details === "string"
          ? JSON.parse(row.customer_details)
          : row.customer_details,
      deliveryLatitude: row.delivery_latitude !== null && row.delivery_latitude !== undefined ? Number(row.delivery_latitude) : null,
      deliveryLongitude: row.delivery_longitude !== null && row.delivery_longitude !== undefined ? Number(row.delivery_longitude) : null,
      deliveryFormattedAddress: row.delivery_formatted_address || "",
      deliveryMapProvider: row.delivery_map_provider || null,

      items:
        typeof row.items === "string"
          ? JSON.parse(row.items)
          : row.items,

      subtotal: Number(row.subtotal),
      shipping: Number(row.shipping),
      total: Number(row.total),
      payment: row.payment_method,
      paymentStatus: row.payment_status,
      status: row.status
    }));

    res.json({ orders });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Unable to fetch orders."
    });
  }
});

// ADMIN ACCESS PROTECTION (reuses authorize('admin') RBAC middleware)
const requireAdmin = authorize("admin");


// ADMIN DASHBOARD API
// ADMIN CUSTOMER MANAGEMENT

app.get(
  "/api/admin/customers",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const search = String(req.query.search || "")
        .trim()
        .slice(0, 100);
      const filterState = String(req.query.state || "").trim().slice(0, 100);
      const filterDistrict = String(req.query.district || "").trim().slice(0, 100);

      const page = Math.max(
        1,
        Math.min(100000, parseInt(req.query.page, 10) || 1)
      );

      const limit = 20;
      const offset = (page - 1) * limit;
      const keyword = `%${search}%`;
      const whereParts = ["u.role = 'customer'", "(u.name LIKE ? OR u.email LIKE ? OR COALESCE(u.mobile_number, '') LIKE ?)"];
      const whereParams = [keyword, keyword, keyword];
      if (filterState) {
        whereParts.push("u.state = ?");
        whereParams.push(filterState);
      }
      if (filterDistrict) {
        whereParts.push("u.district = ?");
        whereParams.push(filterDistrict);
      }
      const whereSql = whereParts.join(" AND ");

      const [countRows] = await db.execute(
        `SELECT COUNT(*) AS total
         FROM users u
         WHERE ${whereSql}`,
        whereParams
      );

      const [rows] = await db.execute(
        `SELECT
          u.id,
          u.name,
          u.email,
          u.mobile_number,
          u.state,
          u.district,
          u.created_at,
          u.last_login_at,
          u.auth_provider,
          COUNT(o.id) AS total_orders,
          COALESCE(SUM(
            CASE
              WHEN o.status <> 'Cancelled'
              THEN o.total
              ELSE 0
            END
          ), 0) AS total_order_value,
          MAX(o.created_at) AS last_order_at

         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id

         WHERE ${whereSql}

         GROUP BY
           u.id, u.name, u.email,
           u.mobile_number, u.state, u.district,
           u.created_at, u.last_login_at,
           u.auth_provider

         ORDER BY u.created_at DESC, u.id DESC
         LIMIT ${limit} OFFSET ${offset}`,
        whereParams
      );

      const total = Number(countRows[0].total);

      res.json({
        customers: rows.map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          mobileNumber: row.mobile_number || "",
          state: row.state || "",
          district: row.district || "",
          createdAt: row.created_at,
          lastLoginAt: row.last_login_at,
          authProvider: row.auth_provider,
          totalOrders: Number(row.total_orders),
          totalOrderValue: Number(row.total_order_value),
          lastOrderAt: row.last_order_at
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });

    } catch (error) {
      console.error("Admin customer list error:", error.code);

      res.status(500).json({
        message: "Unable to load customers."
      });
    }
  }
);
app.get(
  "/api/admin/customers/:customerId/orders",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const customerId = Number(req.params.customerId);

      if (
        !Number.isSafeInteger(customerId) ||
        customerId < 1
      ) {
        return res.status(400).json({
          message: "Invalid customer ID."
        });
      }

      const [customers] = await db.execute(
        `SELECT id, name, email
         FROM users
         WHERE id = ? AND role = 'customer'`,
        [customerId]
      );

      if (!customers.length) {
        return res.status(404).json({
          message: "Customer not found."
        });
      }

      const [orders] = await db.execute(
        `SELECT
          order_id,
          total,
          status,
          payment_method,
          payment_status,
          created_at
         FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC
         LIMIT 100`,
        [customerId]
      );

      res.json({
        customer: customers[0],
        orders: orders.map((order) => ({
          orderId: order.order_id,
          total: Number(order.total),
          status: order.status,
          paymentMethod: order.payment_method,
          paymentStatus: order.payment_status,
          date: order.created_at
        }))
      });

    } catch (error) {
      console.error("Customer order history error:", error.code);

      res.status(500).json({
        message: "Unable to load customer orders."
      });
    }
  }
);
app.get(
  "/api/admin/dashboard",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {

      const [orderStats] = await db.execute(`
        SELECT
          COUNT(*) AS totalOrders,
          COALESCE(
            SUM(
              CASE
                WHEN status != 'Cancelled' THEN total
                ELSE 0
              END
            ), 0
          ) AS totalRevenue,
          COUNT(
            CASE WHEN status != 'Delivered'
            AND status != 'Cancelled'
            THEN 1 END
          ) AS pendingOrders
        FROM orders
      `);

      const [customerStats] = await db.execute(`
        SELECT COUNT(*) AS totalCustomers
        FROM users
        WHERE role = 'customer'
      `);

      const [rows] = await db.execute(`
        SELECT
          orders.*,
          users.name AS account_name,
          users.email AS account_email
        FROM orders
        JOIN users
          ON orders.user_id = users.id
        ORDER BY orders.created_at DESC
      `);

      const orders = rows.map((row) => ({
        orderId: row.order_id,
        date: row.created_at,
        customerName: row.account_name,
        customerEmail: row.account_email,

        customer:
          typeof row.customer_details === "string"
            ? JSON.parse(row.customer_details)
            : row.customer_details,
        deliveryLatitude: row.delivery_latitude !== null && row.delivery_latitude !== undefined ? Number(row.delivery_latitude) : null,
        deliveryLongitude: row.delivery_longitude !== null && row.delivery_longitude !== undefined ? Number(row.delivery_longitude) : null,
        deliveryFormattedAddress: row.delivery_formatted_address || "",
        deliveryMapProvider: row.delivery_map_provider || null,

        items:
          typeof row.items === "string"
            ? JSON.parse(row.items)
            : row.items,

        subtotal: Number(row.subtotal),
        shipping: Number(row.shipping),
        total: Number(row.total),
        payment: row.payment_method,
        paymentStatus: row.payment_status,
        status: row.status
      }));

      res.json({
        stats: {
          totalOrders: Number(orderStats[0].totalOrders),
          totalRevenue: Number(orderStats[0].totalRevenue),
          pendingOrders: Number(orderStats[0].pendingOrders),
          totalCustomers: Number(
            customerStats[0].totalCustomers
          )
        },
        orders
      });

    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        message: "Unable to load admin dashboard."
      });
    }
  }
);


// ADMIN UPDATE ORDER STATUS

app.patch(
  "/api/admin/orders/:orderId/status",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const { orderId } = req.params;
      const { status } = req.body;

      const allowedStatuses = [
        "Order Placed",
        "Confirmed",
        "In Production",
        "Shipped",
        "Delivered",
        "Cancelled"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid order status."
        });
      }

      const [result] = await db.execute(
        `UPDATE orders
         SET status = ?
         WHERE order_id = ?`,
        [status, orderId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Order not found."
        });
      }

      await recordOrderStatusHistory(
        db,
        orderId,
        status,
        status,
        `Status updated by admin.`,
        req.user.id
      );

      res.json({
        message: "Order status updated successfully!",
        status
      });

    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        message: "Unable to update order status."
      });
    }
  }
);
registerProductRoutes(
  app,
  db,
  requireAuth,
  requireAdmin
);
registerGoogleAuth(app, db, createSession);
registerAIDesignRoutes(app, requireAuth, db);
registerChatRoutes(app, requireAuth, db);
registerAdminChatRoutes(app, db, requireAuth, requireAdmin);
registerAdminKnowledgeRoutes(app, db, requireAuth, requireAdmin);
registerAdminNotificationRoutes(app, db, requireAuth, requireAdmin);
registerReviewRoutes(
  app,
  db,
  requireAuth,
  requireAdmin,
  optionalAuth
);
registerDesignRoutes(
  app,
  db,
  requireAuth,
  requireAdmin
);
registerOrderTrackingAndLanguageRoutes(
  app,
  db,
  requireAuth
);
registerAdminPortalRoutes(
  app,
  db,
  requireAuth
);
registerPaymentRoutes(
  app,
  db,
  requireAuth
);
registerProductionRoutes(app, db, requireAuth);
registerSupportRoutes(app, db, requireAuth);
registerTeamRoutes(app, db, requireAuth);
registerCustomerProfileRoutes(app, db, requireAuth, requireAdmin);
if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(__dirname, "../client/dist");

  app.use("/api", (req, res) => {
    res.status(404).json({
      lang: req.lang,
      message: req.t("not_found")
    });
  });

  if (require("fs").existsSync(frontendPath)) {
    app.use(express.static(frontendPath));

    app.get("/{*splat}", (req, res) => {
      res.sendFile(path.join(frontendPath, "index.html"));
    });
  }
}

// Global error handler — never leak stack traces in production
app.use((err, req, res, _next) => {
  if (err && err.message === "CORS origin not allowed.") {
    return res.status(403).json({
      lang: req.lang,
      message: req.t("cors_blocked")
    });
  }

  console.error("Unhandled server error:", err?.name, err?.code || "");

  if (res.headersSent) return;

  return res.status(err?.status || 500).json({
    lang: req.lang,
    message: IS_PRODUCTION
      ? req.t("server_error")
      : err?.message || req.t("server_error")
  });
});

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await db.query("SELECT 1");

    console.log("MySQL database connected successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Backend running at http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Database connection failed:");
    console.error(error.message);
    process.exit(1);
  }
}

startServer();

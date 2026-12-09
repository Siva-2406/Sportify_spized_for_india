import "dotenv/config";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { products } from "./src/data/products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const JWT_SECRET =
  process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");

// In-memory store (replaces external MySQL which is unreachable in this runtime)
let nextUserId = 1;
const users = [];
const orders = [];

async function seedDefaultData() {
  const adminPasswordHash = await bcrypt.hash("admin1234", 10);
  users.push({
    id: nextUserId++,
    name: "Sportify Admin",
    email: "admin@sportify.studio",
    password_hash: adminPasswordHash,
    role: "admin",
    created_at: new Date().toISOString()
  });
}

function getCookieOptions(req) {
  const isHttps =
    req.secure || req.headers["x-forwarded-proto"] === "https";

  return {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    maxAge: 24 * 60 * 60 * 1000
  };
}

function createSession(req, res, user) {
  const token = jwt.sign({ id: user.id }, JWT_SECRET, {
    expiresIn: "1d"
  });

  res.cookie("sportify_token", token, getCookieOptions(req));
}

function getUserFromRequest(req) {
  const token = req.cookies?.sportify_token;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find((u) => u.id === decoded.id);
    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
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
  if (!req.user || req.user.role !== "admin") {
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
  app.use(express.json());
  app.use(cookieParser());

  // HEALTH CHECK
  app.get("/api/health", (req, res) => {
    res.json({
      status: "success",
      message: "Sportify Studio server is running (in-memory store)"
    });
  });

  // REGISTER API
  app.post("/api/auth/register", async (req, res) => {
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
      const newUser = {
        id: nextUserId++,
        name: cleanName,
        email: cleanEmail,
        password_hash: passwordHash,
        role: "customer",
        created_at: new Date().toISOString()
      };

      users.push(newUser);

      const safeUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      };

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
  app.post("/api/auth/login", async (req, res) => {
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

      const validPassword = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!validPassword) {
        return res.status(401).json({
          message: "Invalid email or password."
        });
      }

      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      };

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
  app.post("/api/auth/logout", (req, res) => {
    const { maxAge: _maxAge, ...clearOpts } = getCookieOptions(req);
    res.clearCookie("sportify_token", clearOpts);

    res.json({
      message: "Logged out successfully."
    });
  });

  // PLACE ORDER API
  app.post("/api/orders", requireAuth, (req, res) => {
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

      for (const item of items) {
        const product = products.find(
          (p) => p.id === Number(item.id)
        );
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

        const name = String(item.name ?? "").trim();
        const number = String(item.number ?? "").trim();

        if (
          name.length > 50 ||
          (number && !/^\d{1,3}$/.test(number))
        ) {
          return res.status(400).json({
            message: "Invalid jersey name or number."
          });
        }

        const unitPrice =
          product.price + (name ? 100 : 0) + (number ? 50 : 0);

        verifiedItems.push({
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
          totalPrice: unitPrice * quantity
        });
      }

      const subtotal = verifiedItems.reduce(
        (sum, item) => sum + item.totalPrice,
        0
      );

      const shipping = subtotal >= 2000 ? 0 : 99;
      const total = subtotal + shipping;
      const orderId =
        "SS-" + crypto.randomUUID().toUpperCase();
      const paymentStatus =
        payment === "demo" ? "Demo Paid" : "Pending";
      const status = "Order Placed";
      const date = new Date().toISOString();

      const newOrder = {
        orderId,
        userId: req.user.id,
        date,
        customer,
        items: verifiedItems,
        subtotal,
        shipping,
        total,
        payment,
        paymentStatus,
        status
      };

      orders.unshift(newOrder);

      res.status(201).json({
        message: "Order placed successfully!",
        order: {
          orderId,
          date,
          customer,
          items: verifiedItems,
          subtotal,
          shipping,
          total,
          payment,
          paymentStatus,
          status
        }
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({
        message: "Unable to place order."
      });
    }
  });

  // INDIVIDUAL ORDER HISTORY API
  app.get("/api/orders", requireAuth, (req, res) => {
    const userOrders = orders
      .filter((o) => o.userId === req.user.id)
      .map(({ userId: _userId, ...rest }) => rest);

    res.json({ orders: userOrders });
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
        const { userId: _userId, ...rest } = o;
        return {
          ...rest,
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
    requireAuth,
    requireAdmin,
    (req, res) => {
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

      const order = orders.find((o) => o.orderId === orderId);
      if (!order) {
        return res.status(404).json({
          message: "Order not found."
        });
      }

      order.status = status;

      res.json({
        message: "Order status updated successfully!",
        status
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

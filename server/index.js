/**
 * Crimson Pavilion — Express + MongoDB Backend
 *
 * REST API Endpoints:
 *   GET    /api/menu              — all menu items (grouped by category)
 *   GET    /api/menu/:id          — single menu item
 *   POST   /api/menu              — create menu item  (admin)
 *   PUT    /api/menu/:id          — update menu item  (admin)
 *   DELETE /api/menu/:id          — delete menu item  (admin)
 *
 *   GET    /api/orders            — all orders
 *   GET    /api/orders/:id        — single order
 *   POST   /api/orders            — place an order
 *   PATCH  /api/orders/:id/status — update order status
 *   DELETE /api/orders/:id        — cancel / delete order
 */

require("dotenv").config();
const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const { MenuItem, Order } = require("./models");

const app  = express();
const PORT = process.env.PORT || 5000;

/* ─── Middleware ───────────────────────────────────────────── */
app.use(cors());
app.use(express.json());

/* ─── DB Connection ────────────────────────────────────────── */
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅  MongoDB connected"))
  .catch((err) => {
    console.error("❌  MongoDB connection error:", err.message);
    process.exit(1);
  });

/* ══════════════════════════════════════════════════════════════
   MENU ROUTES
══════════════════════════════════════════════════════════════ */

/**
 * GET /api/menu
 * Returns all available menu items grouped by category.
 * Example: { "Mains": [...], "Tea & Drinks": [...] }
 */
app.get("/api/menu", async (req, res) => {
  try {
    const items = await MenuItem.find({ available: true }).sort({ category: 1 });

    // Group by category to match the original MENU object shape
    const grouped = items.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});

    res.json({ success: true, data: grouped });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/menu/flat
 * Returns all items as a flat array (useful for admin views).
 */
app.get("/api/menu/flat", async (req, res) => {
  try {
    const items = await MenuItem.find({}).sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/menu/:id
 * Returns a single menu item by MongoDB _id.
 */
app.get("/api/menu/:id", async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/menu
 * Create a new menu item.
 * Body: { name, cn, price, desc, tag, category, available }
 */
app.post("/api/menu", async (req, res) => {
  try {
    const item = await MenuItem.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * PUT /api/menu/:id
 * Full update of a menu item.
 */
app.put("/api/menu/:id", async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * DELETE /api/menu/:id
 * Hard-delete a menu item.
 */
app.delete("/api/menu/:id", async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, message: "Menu item deleted", data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ══════════════════════════════════════════════════════════════
   ORDER ROUTES
══════════════════════════════════════════════════════════════ */

/**
 * GET /api/orders
 * Returns all orders, most recent first.
 */
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/orders/:id
 * Returns a single order by _id.
 */
app.get("/api/orders/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/orders
 * Place a new order. Cart items are passed in from the frontend.
 * Body: {
 *   items: [{ name, price, qty }],
 *   totalPrice: number,
 *   customerName?: string,
 *   customerEmail?: string,
 *   notes?: string
 * }
 */
app.post("/api/orders", async (req, res) => {
  try {
    const { items, totalPrice, customerName, customerEmail, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: "Order must contain at least one item" });
    }

    const order = await Order.create({
      items,
      totalPrice,
      customerName:  customerName  || "",
      customerEmail: customerEmail || "",
      notes:         notes         || "",
      status:        "pending",
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * PATCH /api/orders/:id/status
 * Update the status of an order.
 * Body: { status: "confirmed" | "preparing" | "ready" | "completed" | "cancelled" }
 */
app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * DELETE /api/orders/:id
 * Delete / cancel an order.
 */
app.delete("/api/orders/:id", async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, message: "Order deleted", data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── Health check ─────────────────────────────────────────── */
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Crimson Pavilion API is running",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

/* ─── 404 catch-all ────────────────────────────────────────── */
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

/* ─── Start server ─────────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`🚀  Crimson Pavilion API listening on http://localhost:${PORT}`);
});

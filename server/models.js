const mongoose = require("mongoose");

/* ─── Menu Item Model ─────────────────────────────────────── */
const menuItemSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    cn:       { type: String, required: true, trim: true },
    price:    { type: Number, required: true, min: 0 },
    desc:     { type: String, required: true },
    tag:      { type: String, default: null },
    category: { type: String, required: true },
    available:{ type: Boolean, default: true },
  },
  { timestamps: true }
);

/* ─── Order Model ─────────────────────────────────────────── */
const orderItemSchema = new mongoose.Schema({
  name:  { type: String, required: true },
  price: { type: Number, required: true },
  qty:   { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    items:       { type: [orderItemSchema], required: true },
    totalPrice:  { type: Number, required: true },
    status:      {
      type: String,
      enum: ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"],
      default: "pending",
    },
    customerName:  { type: String, default: "" },
    customerEmail: { type: String, default: "" },
    notes:         { type: String, default: "" },
  },
  { timestamps: true }
);

const MenuItem = mongoose.model("MenuItem", menuItemSchema);
const Order    = mongoose.model("Order", orderSchema);

module.exports = { MenuItem, Order };

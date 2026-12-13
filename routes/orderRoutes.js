const express = require("express");
const Food = require("../models/food");
const Order = require("../models/order");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();
const rateLimit = require("express-rate-limit");

const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 ghanta
  limit: 20,                // max 20 orders
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many orders. Please try again later." }
});

function isText(value) {
  return typeof value === "string";
}

// Address check + saaf karo
function validateAddress(a) {
  if (!a || typeof a !== "object") return { error: "Address is required" };

  const { fullName, phone, street, city, pincode } = a;
  if (![fullName, phone, street, city, pincode].every(isText)) {
    return { error: "All address fields are required" };
  }

  const clean = {
    fullName: fullName.trim(),
    phone: phone.trim(),
    street: street.trim(),
    city: city.trim(),
    pincode: pincode.trim()
  };

  if (clean.fullName.length < 2 || clean.fullName.length > 60) {
    return { error: "Name must be 2 to 60 characters" };
  }
  if (!/^[6-9]\d{9}$/.test(clean.phone)) {
    return { error: "Enter a valid 10-digit mobile number" };
  }
  if (clean.street.length < 5 || clean.street.length > 200) {
    return { error: "Address must be 5 to 200 characters" };
  }
  if (clean.city.length < 2 || clean.city.length > 50) {
    return { error: "City must be 2 to 50 characters" };
  }
  if (!/^\d{6}$/.test(clean.pincode)) {
    return { error: "Pincode must be 6 digits" };
  }

  return { address: clean };
}

// ---------- ORDER PLACE ----------
router.post("/", requireLogin,orderLimiter, async (req, res) => {
  try {
    const { items, address } = req.body;

    // 1. Cart items check
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ message: "Your cart is empty or invalid" });
    }

    const wanted = new Map(); // foodId -> quantity
    for (const it of items) {
      if (!it || !isText(it.id) || !/^[a-f0-9]{24}$/i.test(it.id)) {
        return res.status(400).json({ message: "Invalid item in cart" });
      }
      const qty = Number(it.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ message: "Quantity must be between 1 and 20" });
      }
      const sum = (wanted.get(it.id) || 0) + qty; // same item do baar ho to jod do
      if (sum > 20) {
        return res.status(400).json({ message: "Maximum 20 per item" });
      }
      wanted.set(it.id, sum);
    }

    // 2. Address check
    const { error, address: cleanAddress } = validateAddress(address);
    if (error) return res.status(400).json({ message: error });

    //3.take real price from database
    const foods = await Food.find({
      _id: { $in: [...wanted.keys()] },
      isAvailable: true
    });

    if (foods.length !== wanted.size) {
      return res.status(400).json({
        message: "Some items are no longer available. Please review your cart."
      });
    }

    // 4. Total calculate on server
    let total = 0;
    const orderItems = foods.map((f) => {
      const quantity = wanted.get(f._id.toString());
      total += f.price * quantity;
      return { food: f._id, name: f.name, price: f.price, quantity };
    });
    total = Math.round(total * 100) / 100;

    // 5. Order save
    const order = await Order.create({
      user: req.session.userId,
      items: orderItems,
      totalAmount: total,
      address: cleanAddress,
      paymentMethod: "COD",
      status: "Placed"
    });

    res.status(201).json({
      message: "Order placed",
      orderId: order._id,
      totalAmount: order.totalAmount
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid order details" });
    }
    console.error("Place order error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- MY ORDERS ----------
router.get("/my", requireLogin, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;
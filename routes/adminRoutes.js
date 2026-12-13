const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/order");
require("../models/user"); // populate ke liye User model register hona chahiye
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

const STATUSES = ["Placed", "Preparing", "Out for Delivery", "Delivered"];

//All orders
router.get("/orders", requireAdmin, async (req, res) => {
  try {
    const filter = {};
    if (typeof req.query.status === "string" && STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("user", "name email");

    res.json(orders);
  } catch (err) {
    console.error("Admin get orders error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- Change Order status ----------
router.patch("/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const { status } = req.body;
    if (typeof status !== "string" || !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });

    res.json({ message: "Status updated", status: order.status });
  } catch (err) {
    console.error("Admin update status error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;
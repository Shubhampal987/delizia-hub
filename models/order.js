const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
    name: { type: String, required: true },     // order ke time ka naam
    price: { type: Number, required: true },    // order ke time ki price
    quantity: { type: Number, required: true, min: 1, max: 20 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    items: {
      type: [orderItemSchema],
      validate: [(arr) => arr.length > 0, "Order must have at least one item"]
    },
    totalAmount: { type: Number, required: true, min: 0 },
    address: {
      fullName: { type: String, required: true, trim: true },
      phone: {
        type: String,
        required: true,
        match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"]
      },
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      pincode: {
        type: String,
        required: true,
        match: [/^\d{6}$/, "Pincode must be 6 digits"]
      }
    },
    paymentMethod: {
      type: String,
      enum: ["COD"],
      default: "COD"
    },
    status: {
      type: String,
      enum: ["Placed", "Preparing", "Out for Delivery", "Delivered"],
      default: "Placed"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
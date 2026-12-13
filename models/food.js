const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      maxlength: 80
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be at least ₹1"]
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },
    isVeg: {
      type: Boolean,
      required: true      // true = Veg, false = Non-Veg
    },
    image: {
      type: String,
      trim: true,
      default: "https://placehold.co/400x260/ff6a00/ffffff?text=Delizia+Hub" 
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Food", foodSchema);
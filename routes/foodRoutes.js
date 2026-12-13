const express = require("express");
const mongoose = require("mongoose");
const Food = require("../models/food");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// ---------- Helpers ---------
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


function validateFood(body) {
  const { name, description, price, category, isVeg, image, isAvailable } = body;

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    return { error: "Name must be 2 to 80 characters" };
  }

  if (description !== undefined && description !== "") {
    if (typeof description !== "string" || description.length > 300) {
      return { error: "Description must be text up to 300 characters" };
    }
  }

  const priceNumber = Number(price);
  if (price === "" || price === null || !Number.isFinite(priceNumber) || priceNumber < 1 || priceNumber > 100000) {
    return { error: "Price must be a number between 1 and 100000" };
  }

  if (typeof category !== "string" || category.trim().length < 2 || category.trim().length > 30) {
    return { error: "Category must be 2 to 30 characters" };
  }

  if (typeof isVeg !== "boolean") {
    return { error: "isVeg must be true (Veg) or false (Non-Veg)" };
  }

  if (image !== undefined && image !== "") {
    if (typeof image !== "string" || image.length > 500 || !/^https?:\/\//i.test(image)) {
      return { error: "Image must be a link starting with http:// or https://" };
    }
  }

  if (isAvailable !== undefined && typeof isAvailable !== "boolean") {
    return { error: "isAvailable must be true or false" };
  }

  const data = {
    name: name.trim(),
    description: description ? description.trim() : "",
    price: Math.round(priceNumber * 100) / 100,
    category: category.trim(),
    isVeg,
    isAvailable: isAvailable === undefined ? true : isAvailable
  };
  // Image khaali ho to model ka default image use hoga
  if (image) data.image = image.trim();

  return { data };
}

// ---------- PUBLIC ROUTES ----------

// Menu: search + filter
router.get("/", async (req, res) => {
  try {
    const filter = { isAvailable: true };

    if (typeof req.query.q === "string" && req.query.q.trim()) {
      filter.name = { $regex: escapeRegex(req.query.q.trim()), $options: "i" };
    }
    if (typeof req.query.category === "string" && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }
    if (req.query.veg === "true") filter.isVeg = true;
    if (req.query.veg === "false") filter.isVeg = false;

    const foods = await Food.find(filter).sort({ category: 1, name: 1 });
    res.json(foods);
  } catch (err) {
    console.error("Get foods error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// Categories 
router.get("/categories", async (req, res) => {
  try {
    const categories = await Food.distinct("category", { isAvailable: true });
    res.json(categories.sort());
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- ADMIN ROUTES ----------
// Dhyan: ye "/:id" se PEHLE hona chahiye, warna "admin" ko id samajh liya jayega

router.get("/admin/all", requireAdmin, async (req, res) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});


router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid food id" });
    }
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json(food);
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

// Add
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { error, data } = validateFood(req.body);
    if (error) return res.status(400).json({ message: error });

    const food = await Food.create(data);
    res.status(201).json(food);
  } catch (err) {
    console.error("Add food error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// Edit
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid food id" });
    }
    const { error, data } = validateFood(req.body);
    if (error) return res.status(400).json({ message: error });

    const food = await Food.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true
    });
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json(food);
  } catch (err) {
    console.error("Edit food error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// Delete
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid food id" });
    }
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json({ message: "Food deleted" });
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;
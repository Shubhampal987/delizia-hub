require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/user");
const Food = require("../models/food");


function img(name) {
  return `https://placehold.co/400x260/ff6a00/ffffff?text=${encodeURIComponent(name)}`;
}

const sampleFoods = [
  { name: "Paneer Tikka", description: "Smoky grilled paneer with spices", price: 199, category: "Starters", isVeg: true },
  { name: "Chicken Tikka", description: "Tandoori chicken pieces with mint chutney", price: 249, category: "Starters", isVeg: false },
  { name: "Veg Spring Rolls", description: "Crispy rolls stuffed with veggies", price: 149, category: "Starters", isVeg: true },
  { name: "Paneer Butter Masala", description: "Creamy tomato gravy with soft paneer", price: 249, category: "Main Course", isVeg: true },
  { name: "Butter Chicken", description: "Classic creamy chicken curry", price: 299, category: "Main Course", isVeg: false },
  { name: "Veg Biryani", description: "Fragrant rice with vegetables and spices", price: 199, category: "Biryani", isVeg: true },
  { name: "Chicken Biryani", description: "Hyderabadi style biryani with raita", price: 279, category: "Biryani", isVeg: false },
  { name: "Margherita Pizza", description: "Cheese and tomato on thin crust", price: 229, category: "Pizza", isVeg: true },
  { name: "Chicken Burger", description: "Juicy chicken patty with cheese and sauce", price: 169, category: "Burgers", isVeg: false },
  { name: "Veg Burger", description: "Crispy veg patty with fresh lettuce", price: 119, category: "Burgers", isVeg: true },
  { name: "Gulab Jamun (2 pcs)", description: "Warm milk dumplings in sugar syrup", price: 69, category: "Desserts", isVeg: true },
  { name: "Cold Coffee", description: "Chilled creamy coffee", price: 99, category: "Drinks", isVeg: true }
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  // ----- Admin -----
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD missing in .env");
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    console.log("ℹ️  Admin already exists:", email);
  } else {
    await User.create({
      name: ADMIN_NAME || "Admin",
      email,
      password: ADMIN_PASSWORD, 
      role: "admin"
    });
    console.log("✅ Admin created:", email);
  }

  // ----- Food -----
  const count = await Food.countDocuments();
  if (count > 0) {
    console.log(`ℹ️  Food already has ${count} items. Skipping sample food.`);
  } else {
    const foods = sampleFoods.map((f) => ({ ...f, image: img(f.name) }));
    await Food.insertMany(foods);
    console.log(`✅ ${foods.length} sample food items added`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
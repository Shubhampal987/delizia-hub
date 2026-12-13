require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/user");
const Food = require("../models/food");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const food = await Food.create({
    name: "Test Paneer Tikka",
    price: 199,
    category: "Starters",
    isVeg: true
  });
  console.log("Food saved:", food.name, "₹" + food.price);

  const user = await User.create({
    name: "Test User",
    email: "test@example.com",
    password: "secret123"
  });
  console.log("Stored password (should be a hash):", user.password);
  console.log("Password check:", await user.comparePassword("secret123"));

  // Cleanup
  await Food.deleteMany({ name: "Test Paneer Tikka" });
  await User.deleteMany({ email: "test@example.com" });
  console.log("Test data deleted. Models are working ✅");

  await mongoose.disconnect();
}

run().catch((e) => {
  console.error("Error:", e.message);
  process.exit(1);
});
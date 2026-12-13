require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("../models/food");


const images = {
  "Paneer Tikka": "https://images.unsplash.com/photo-1666001120694-3ebe8fd207be?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Chicken Tikka": "https://plus.unsplash.com/premium_photo-1695931841253-1e17e7ed59b5?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Veg Spring Rolls": "https://images.unsplash.com/photo-1679310290259-78d9eaa32700?q=80&w=435&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Paneer Butter Masala": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Butter Chicken": "https://plus.unsplash.com/premium_photo-1661419883163-bb4df1c10109?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Veg Biryani": "https://images.unsplash.com/photo-1697155406055-2db32d47ca07?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Chicken Biryani": "https://plus.unsplash.com/premium_photo-1694141252774-c937d97641da?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Margherita Pizza": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Chicken Burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Veg Burger": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Gulab Jamun (2 pcs)": "https://images.unsplash.com/photo-1681476747916-8a8fc7e2001e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "Cold Coffee": "https://images.unsplash.com/photo-1530373239216-42518e6b4063?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D w=400",
  "KB's Kulfi & Icecream":"https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1600,h_640,c_fill/j2cov3efb6bqc4vcuo8s w=400",
  "Coke":"https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,h_600/FOOD_CATALOG/IMAGES/CMS/2024/4/4/c9494d62-a7f7-4976-9d1f-df89dd26b183_6853c1b4-f67d-42ba-a02e-076d9bfbc5a4.jpg w=400",
  "Noodle Doodle":"https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_1600,h_640,c_fill/RX_THUMBNAIL/IMAGES/VENDOR/2024/4/19/67c4e118-be2a-4247-9585-774804b8ab18_873223.jpg w=400",
  "GLOBO Ice Creams Of The World":"https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/RX_THUMBNAIL/IMAGES/VENDOR/2026/2/19/7e425e37-b46c-408b-ba63-761d68483c16_857160.JPG w=400",
  "Costa Coffee":"https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/RX_THUMBNAIL/IMAGES/VENDOR/2025/2/6/11c42e0d-6ecd-4201-87b0-d76d4145794e_642467.jpg w=400"
};

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  for (const [name, url] of Object.entries(images)) {
    if (!url.startsWith("http")) continue; // khaali ya galat link skip
    const result = await Food.updateOne({ name }, { image: url });
    console.log(result.modifiedCount ? "✅ Updated:" : "ℹ️  No change:", name);
  }

  await mongoose.disconnect();
}

run().catch((e) => {
  console.error("Error:", e.message);
  process.exit(1);
});
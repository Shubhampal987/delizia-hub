require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");
const connectDB = require("./config/db");


if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 20) {
  console.error("❌ SESSION_SECRET .env mein kam se kam 20 characters ka rakho");
  process.exit(1);
}

const app = express();
const isProd = process.env.NODE_ENV === "production";

app.disable("x-powered-by");           // "Express" ka naam chhupao
if (isProd) app.set("trust proxy", 1); // hosting ke peeche HTTPS ke liye

// ---------- Security headers ----------
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' https: http: data:",  // food ki photos kisi bhi link se
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "base-uri 'self'"
    ].join("; ")
  );
  next();
});


app.use(express.json({ limit: "10kb" }));

// Sessions
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,                 // JS cookie nahi padh sakta
      sameSite: "lax",                // dusri site se fake request par cookie nahi jaati
      secure: isProd,                 // live site par sirf HTTPS
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

// Website files
app.use(express.static(path.join(__dirname, "public")));

// ---------- Routes ----------
app.get("/api/health", (req, res) => {
  res.json({ ok: true, app: "Delizia Hub" });
});
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/foods", require("./routes/foodRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Wrong API address
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Not found" });
});


app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request too large" });
  }
  console.error("Server error:", err.message);
  res.status(500).json({ message: "Something went wrong" });
});

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🍽️  Delizia Hub running at http://localhost:${PORT}`);
  });
});
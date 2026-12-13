const express = require("express");
const User = require("../models/user");
const crypto = require("crypto");
const sendMail = require("../config/mailer");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const emailRegex = /^\S+@\S+\.\S+$/;


function isText(value) {
  return typeof value === "string";
}


function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user._id.toString();
      req.session.role = user.role;
      req.session.save((err2) => (err2 ? reject(err2) : resolve()));
    });
  });
}

// ---------- SIGNUP ----------
router.post("/signup",async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!isText(name) || !isText(email) || !isText(password)) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({ message: "Name must be 2 to 50 characters" });
    }
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ message: "Enter a valid email" });
    }
    if (password.length < 6 || password.length > 50) {
      return res.status(400).json({ message: "Password must be 6 to 50 characters" });
    }

    //Already Email exist ?
    const exists = await User.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(409).json({ message: "Email already registered" });
    }

    
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      role: "customer"
    });

    await startSession(req, user);
    res.status(201).json({
      message: "Signup successful",
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- LOGIN (customer) ----------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isText(email) || !isText(password)) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });


    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

   await startSession(req, user);
    res.json({
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- ADMIN LOGIN ----------
router.post("/admin-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isText(email) || !isText(password)) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || user.role !== "admin" || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

   await startSession(req, user);
    res.json({
      message: "Admin login successful",
      user: { id: user._id, name: user.name, role: user.role }
    });
  } catch (err) {
    console.error("Admin login error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- FORGOT PASSWORD ----------
router.post("/forgot-password", async (req, res) => {
  const genericReply = {
    message: "If this email is registered, a reset link has been sent."
  };

  try {
    const { email } = req.body;
    if (!isText(email) || !emailRegex.test(email.trim().toLowerCase())) {
      return res.status(400).json({ message: "Enter a valid email" });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "customer"
    });


    res.json(genericReply);
    if (!user) return;

    // Random token
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minute
    await user.save();

    const base = process.env.BASE_URL || "http://localhost:3000";
    const link = `${base}/reset-password.html?token=${token}`;

    await sendMail(
      user.email,
      "Reset your Delizia Hub password",
      `Hi ${user.name},\n\nClick this link to set a new password (valid for 15 minutes):\n${link}\n\nIf you did not ask for this, ignore this email.`
    );
  } catch (err) {
    console.error("Forgot password error:", err.message);
    if (!res.headersSent) res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- RESET PASSWORD ----------
router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!isText(token) || !/^[a-f0-9]{64}$/.test(token)) {
      return res.status(400).json({ message: "Invalid or expired link" });
    }
    if (!isText(password) || password.length < 6 || password.length > 50) {
      return res.status(400).json({ message: "Password must be 6 to 50 characters" });
    }

    const hashed = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
      role: "customer"
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired link" });
    }

    user.password = password; 
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password updated. Please login." });
  } catch (err) {
    console.error("Reset password error:", err.message);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// ---------- LOGOUT ----------
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out" });
  });
});

// ---------- ME (who is logged?) ----------
router.get("/me", async (req, res) => {
  if (!req.session.userId) {
    return res.json({ user: null });
  }
  const user = await User.findById(req.session.userId).select("name email role");
  res.json({ user: user || null });
});

module.exports = router;
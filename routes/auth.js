const express = require("express");
const bcrypt = require("bcryptjs");
const appointmentService = require("../services/appointmentService");

const router = express.Router();

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

router.get("/register", (req, res) => {
  res.render("register", { clinicName: "16clinick", errors: [], values: {} });
});

router.post("/register", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");
  const errors = [];

  if (name.length < 2) errors.push("Name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Please enter a valid email address.");
  if (password.length < 8) errors.push("Password must be at least 8 characters.");
  if (appointmentService.findUserByEmail(email)) errors.push("An account with this email already exists.");

  if (errors.length) {
    return res.status(400).render("register", { clinicName: "16clinick", errors, values: { name, email } });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = appointmentService.createUser({
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString()
  });
  req.session.user = { id: user.id, name: user.name, email: user.email };
  res.redirect("/my-appointments");
});

router.get("/login", (req, res) => {
  res.render("login", { clinicName: "16clinick", errors: [], values: {} });
});

router.post("/login", async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");
  const user = appointmentService.findUserByEmail(email);
  const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    return res.status(401).render("login", {
      clinicName: "16clinick",
      errors: ["Email or password is incorrect."],
      values: { email }
    });
  }

  req.session.user = { id: user.id, name: user.name, email: user.email };
  res.redirect("/my-appointments");
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

module.exports = router;

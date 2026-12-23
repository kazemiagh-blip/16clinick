const fs = require("node:fs");
const path = require("node:path");

const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const express = require("express");
const session = require("express-session");
const bookingRouter = require("./routes/booking");
const authRouter = require("./routes/auth");
const myAppointmentsRouter = require("./routes/myAppointments");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET || "change-this-development-session-secret",
  resave: false,
  saveUninitialized: false
}));
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.get("/", (req, res) => {
  res.render("index", {
    clinicName: "16clinick",
    tagline: "Expert care, close to home",
    address: "Cluster X, JLT, Dubai",
    phone: "+971 4 555 0161"
  });
});

app.use("/booking", bookingRouter);
app.use(authRouter);
app.use("/my-appointments", myAppointmentsRouter);

app.listen(port, () => {
  console.log(`16clinick is running at http://localhost:${port}`);
});

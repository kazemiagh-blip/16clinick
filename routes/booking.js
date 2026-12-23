const express = require("express");
const appointmentService = require("../services/appointmentService");

const router = express.Router();

const specialties = {
  "General Physician": ["Dr. Sara Ahmed"],
  ENT: ["Dr. Raj Khan"],
  Dentist: ["Dr. Lina Haddad"],
  Cardiologist: ["Dr. Omar Mehta"]
};

const timeSlots = [];
for (let minutes = 9 * 60; minutes <= 21 * 60; minutes += 30) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour >= 12 ? "pm" : "am";
  const displayHour = hour > 12 ? hour - 12 : hour;
  timeSlots.push(`${displayHour}:${String(minute).padStart(2, "0")}${suffix}`);
}

function parseLocalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function validateBooking(body) {
  const errors = [];
  const doctors = specialties[body.specialty];

  if (!doctors) errors.push("Please choose a valid specialty.");
  if (!doctors || !doctors.includes(body.doctor)) errors.push("Please choose a valid doctor.");

  const date = parseLocalDate(body.date);
  if (!date) errors.push("Please choose a valid date.");
  if (date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) errors.push("Date cannot be in the past.");
    if (date.getDay() === 0) errors.push("The clinic is closed on Sundays.");
  }

  if (!timeSlots.includes(body.time)) errors.push("Please choose a valid time slot.");
  if (!body.patientName || body.patientName.trim().length < 2) errors.push("Patient name is required.");
  if (!/^\+?[0-9][0-9 ()-]{7,}$/.test(body.phone || "")) errors.push("Please enter a valid phone number.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email || "")) errors.push("Please enter a valid email address.");

  return errors;
}

router.get("/", (req, res) => {
  res.render("booking", {
    clinicName: "16clinick",
    specialties,
    timeSlots,
    values: req.session.user ? { email: req.session.user.email } : {},
    errors: [],
    confirmed: false
  });
});

router.post("/", (req, res) => {
  const errors = validateBooking(req.body);
  if (errors.length) {
    return res.status(400).render("booking", {
      clinicName: "16clinick",
      specialties,
      timeSlots,
      values: req.body,
      errors,
      confirmed: false
    });
  }

  const timeMatch = req.body.time.match(/^(\d{1,2}):(\d{2})(am|pm)$/);
  let hour = Number(timeMatch[1]);
  if (timeMatch[3] === "pm" && hour !== 12) hour += 12;
  if (timeMatch[3] === "am" && hour === 12) hour = 0;
  const appointmentDateTime = `${req.body.date}T${String(hour).padStart(2, "0")}:${timeMatch[2]}:00`;

  let booking;
  try {
    booking = appointmentService.createBooking({
      specialty: req.body.specialty,
      doctor: req.body.doctor,
      appointmentDateTime,
      patientName: req.body.patientName.trim(),
      patientPhone: req.body.phone.trim(),
      patientEmail: req.body.email.trim(),
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Unable to create booking:", error);
    return res.status(500).render("booking", {
      clinicName: "16clinick",
      specialties,
      timeSlots,
      values: req.body,
      errors: ["Unable to save the booking. Please try again."],
      confirmed: false
    });
  }

  res.render("booking", {
    clinicName: "16clinick",
    specialties,
    timeSlots,
    values: { ...req.body, bookingId: booking.id },
    errors: [],
    confirmed: true
  });
});

module.exports = router;

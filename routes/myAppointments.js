const express = require("express");
const appointmentService = require("../services/appointmentService");

const router = express.Router();

router.use((req, res, next) => {
  if (!req.session.user) return res.redirect("/login");
  next();
});

router.get("/", (req, res) => {
  const appointments = appointmentService.getBookingsByEmail(req.session.user.email);
  res.render("myAppointments", {
    clinicName: "16clinick",
    appointments
  });
});

router.post("/:id/cancel", (req, res) => {
  const appointment = appointmentService.getAppointmentById(Number(req.params.id));
  if (!appointment || appointment.patientEmail.toLowerCase() !== req.session.user.email.toLowerCase()) {
    return res.status(403).send("You can only cancel your own appointments.");
  }

  appointmentService.updateStatus(appointment.id, "Cancelled");
  res.redirect("/my-appointments");
});

module.exports = router;

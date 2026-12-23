const db = require("../data/db");

const createStatement = db.prepare(`
  INSERT INTO appointments
    (specialty, doctor, appointmentDateTime, patientName, patientPhone, patientEmail, createdAt)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const emailStatement = db.prepare(`
  SELECT * FROM appointments
  WHERE lower(patientEmail) = lower(?)
  ORDER BY createdAt DESC
`);

const dateStatement = db.prepare(`
  SELECT * FROM appointments
  WHERE substr(appointmentDateTime, 1, 10) = ?
  ORDER BY appointmentDateTime
`);

const statusStatement = db.prepare(`
  UPDATE appointments SET status = ? WHERE id = ?
`);

const createUserStatement = db.prepare(`
  INSERT INTO users (name, email, passwordHash, createdAt)
  VALUES (?, ?, ?, ?)
`);

const findUserByEmailStatement = db.prepare(`
  SELECT * FROM users WHERE email = ?
`);

function createBooking(booking) {
  const result = createStatement.run(
    booking.specialty,
    booking.doctor,
    booking.appointmentDateTime,
    booking.patientName,
    booking.patientPhone,
    booking.patientEmail,
    booking.createdAt
  );

  return db.prepare("SELECT * FROM appointments WHERE id = ?").get(result.lastInsertRowid);
}

function getBookingsByEmail(email) {
  return emailStatement.all(email);
}

function getBookingsByDate(date) {
  return dateStatement.all(date);
}

function updateStatus(id, status) {
  const result = statusStatement.run(status, id);
  return result.changes > 0;
}

function createUser(user) {
  const result = createUserStatement.run(
    user.name,
    user.email,
    user.passwordHash,
    user.createdAt
  );
  return db.prepare("SELECT id, name, email, createdAt FROM users WHERE id = ?").get(result.lastInsertRowid);
}

function findUserByEmail(email) {
  return findUserByEmailStatement.get(email);
}

function getAppointmentById(id) {
  return db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
}

module.exports = {
  createBooking,
  getBookingsByEmail,
  getBookingsByDate,
  updateStatus,
  createUser,
  findUserByEmail,
  getAppointmentById
};

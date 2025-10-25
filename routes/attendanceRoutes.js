// routes/attendance.js
const express = require("express");
const router = express.Router();
const { addAttendance, getAttendance } = require("../controllers/attendanceController");


// GET all records
router.get("/", async (req, res) => {
  const records = await Attendance.find();
  res.json(records);
});

// POST new record
router.post("/", async (req, res) => {
  const newRecord = new Attendance(req.body);
  await newRecord.save();
  res.json(newRecord);
});

// PUT update record
router.put("/:id", async (req, res) => {
  const updated = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

// DELETE record
router.delete("/:id", async (req, res) => {
  await Attendance.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;  // ✅ Correct for CommonJS

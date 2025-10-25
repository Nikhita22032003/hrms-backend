const mongoose = require("mongoose");

const payrollSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
  month: String, // Format: YYYY-MM
  salary: Number,
  presentDays: Number,
  totalDays: Number,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Payroll", payrollSchema);

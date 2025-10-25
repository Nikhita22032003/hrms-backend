const express = require("express");
const router = express.Router();
const {
  createPayroll,
  getAllPayrolls,
  updatePayroll,
  deletePayroll,
  calculatePayroll
} = require("../controllers/payrollController");

// CRUD Endpoints
router.post("/", createPayroll);          // Create manually
router.get("/", getAllPayrolls);          // Fetch all
router.put("/:id", updatePayroll);        // Update
router.delete("/:id", deletePayroll);     // Delete

// Auto Payroll Calculation
router.get("/:empId/:month", calculatePayroll);

module.exports = router;

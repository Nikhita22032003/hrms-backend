const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  department: String,
  designation: String,
  joiningDate: { type: Date, default: Date.now },
  role: { 
    type: String, 
    enum: ["Admin", "HR", "Manager", "Employee"], 
    default: "Employee" 
  },
  baseSalary: { type: Number, default: 30000 },
  performanceScore: { type: Number, default: 0 },
});

module.exports = mongoose.model("Employee", employeeSchema);

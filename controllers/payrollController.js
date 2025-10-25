const Payroll = require("../models/Payroll");
const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");

// 1️⃣ Create Payroll Record (Manual Entry)
exports.createPayroll = async (req, res) => {
  try {
    const payroll = new Payroll(req.body);
    await payroll.save();
    res.status(201).json(payroll);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// 2️⃣ Get All Payroll Records
exports.getAllPayrolls = async (req, res) => {
  try {
    const records = await Payroll.find().sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3️⃣ Update Payroll Record
exports.updatePayroll = async (req, res) => {
  try {
    const updated = await Payroll.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// 4️⃣ Delete Payroll Record
exports.deletePayroll = async (req, res) => {
  try {
    await Payroll.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5️⃣ Auto Payroll Calculation (based on attendance)
exports.calculatePayroll = async (req, res) => {
  try {
    const { empId, month } = req.params;

    const employee = await Employee.findById(empId);
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const attendanceRecords = await Attendance.find({
      employeeId: empId,
      date: { $gte: startDate, $lt: endDate },
    });

    const presentDays = attendanceRecords.filter(a => a.status === "Present").length;
    const totalDays = attendanceRecords.length || 30;
    const salary = (employee.baseSalary / totalDays) * presentDays;

    // Optionally save to Payroll collection
    const payroll = new Payroll({
      employeeId: empId,
      month,
      salary,
      presentDays,
      totalDays
    });
    await payroll.save();

    res.json({ employee: employee.name, month, salary, presentDays, totalDays });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const express = require("express");
const admin = require("../firebase/firebaseAdmin");
const router = express.Router();

const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid token" });
  }
};

router.get("/profile", verifyToken, (req, res) => {
  res.json({ message: `Welcome ${req.user.email}`, uid: req.user.uid });
});

module.exports = router;

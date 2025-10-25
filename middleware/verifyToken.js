// backend/middleware/verifyToken.js
const { admin } = require('../config/firebaseAdmin');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Authorization header missing' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Bearer token missing' });

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded; // uid, email, claims...
    next();
  } catch (err) {
    console.error('verifyToken error', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = verifyToken;

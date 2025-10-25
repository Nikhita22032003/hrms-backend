// backend/firebaseConfig.js
const admin = require("firebase-admin");
const dotenv = require("dotenv");
dotenv.config();

// If you're using a Firebase service account key JSON file:
const serviceAccount = require("./serviceAccountKey.json");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { db, auth };

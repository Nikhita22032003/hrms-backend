// backend/firebase/firebaseAdmin.js

const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

let serviceAccount;

// ✅ 1️⃣ Prefer environment variables (safe for production)
if (
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  process.env.FIREBASE_PRIVATE_KEY
) {
  serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  };
  console.log("✅ Firebase Admin initialized using environment variables");
} else {
  // ✅ 2️⃣ Fallback: check if serviceAccountKey.json exists locally
  const localPath = path.join(__dirname, "serviceAccountKey.json");
  const rootPath = path.join(__dirname, "../serviceAccountKey.json");
  let jsonPath = null;

  if (fs.existsSync(localPath)) {
    jsonPath = localPath;
  } else if (fs.existsSync(rootPath)) {
    jsonPath = rootPath;
  }

  if (jsonPath) {
    serviceAccount = require(jsonPath);
    console.log(`✅ Firebase Admin initialized using ${jsonPath}`);
  } else {
    console.warn("⚠️ No Firebase credentials found! Please add .env vars or serviceAccountKey.json");
  }
}

// ✅ 3️⃣ Initialize Firebase Admin only once
if (!admin.apps.length && serviceAccount) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL:
      process.env.FIREBASE_DATABASE_URL ||
      "https://<YOUR_PROJECT_ID>.firebaseio.com",
  });
}

// ✅ 4️⃣ Initialize Firestore
const db = admin.firestore();

// ✅ 5️⃣ Export for global use
module.exports = { admin, db };

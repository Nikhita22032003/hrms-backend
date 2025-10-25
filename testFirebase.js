// testFirebase.js
const admin = require("./firebase/firebaseAdmin");

async function testFirebase() {
  try {
    const firestore = admin.firestore();

    // Test: create or update a doc in 'testCollection'
    const docRef = firestore.collection("testCollection").doc("testDoc");
    await docRef.set({
      message: "Firebase Admin is connected successfully!",
      timestamp: new Date().toISOString(),
    });

    console.log("✅ Successfully connected to Firebase!");
  } catch (error) {
    console.error("❌ Firebase test failed:", error);
  }
}

testFirebase();

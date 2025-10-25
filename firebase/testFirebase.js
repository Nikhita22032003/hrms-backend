// testFirebase.js
require("dotenv").config();
const admin = require("./firebase/firebaseAdmin");

admin
  .auth()
  .listUsers(1)
  .then((res) => console.log("Firebase connected ✅"))
  .catch((err) => console.error("Error ❌", err));

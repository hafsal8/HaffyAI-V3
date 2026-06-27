require("dotenv").config();

const { initializeApp, cert } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");

const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
    credential: cert(serviceAccount),
    databaseURL: "https://smart-home-2d66c-default-rtdb.firebaseio.com/"
});

const db = getDatabase();

async function updateDevices(intent) {

    for (const [key, value] of Object.entries(intent)) {

        if (key.startsWith("relay")) {

            await db.ref(key).set(value);

const snapshot = await db.ref(key).get();

console.log(`${key} → ${value}`);
console.log("Firebase says:", snapshot.val());
        }
    }
}

module.exports = {
    updateDevices
};
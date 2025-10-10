const admin = require("firebase-admin");
const path = require("path");

// Đường dẫn đến file service account JSON
const serviceAccountPath = path.join(
  __dirname,
  "../../unitel-logistics-da16e-firebase-adminsdk-fbsvc-21f0e4dfd1.json"
);

// Khởi tạo Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccountPath),
    projectId: "unitel-logistics-da16e",
  });
}

const messaging = admin.messaging();

module.exports = {
  admin,
  messaging,
};

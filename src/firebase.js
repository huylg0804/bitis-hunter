const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const {
  FIREBASE_SERVICE_ACCOUNT_PATH,
  FIREBASE_SERVICE_ACCOUNT_JSON,
  GOOGLE_APPLICATION_CREDENTIALS,
  FIREBASE_DATABASE_URL,
} = process.env;

function initFirebase() {
  if (admin.apps.length) {
    return admin.app();
  }

  if (FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(FIREBASE_SERVICE_ACCOUNT_JSON);
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: FIREBASE_DATABASE_URL,
    });
  }

  if (FIREBASE_SERVICE_ACCOUNT_PATH) {
    const serviceAccountPath = path.resolve(FIREBASE_SERVICE_ACCOUNT_PATH);
    if (!fs.existsSync(serviceAccountPath)) {
      throw new Error(`Firebase service account file not found: ${serviceAccountPath}`);
    }
    const serviceAccount = require(serviceAccountPath);
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: FIREBASE_DATABASE_URL,
    });
  }

  if (GOOGLE_APPLICATION_CREDENTIALS) {
    return admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      databaseURL: FIREBASE_DATABASE_URL,
    });
  }

  throw new Error('Missing Firebase credentials. Set FIREBASE_SERVICE_ACCOUNT_PATH, FIREBASE_SERVICE_ACCOUNT_JSON, or GOOGLE_APPLICATION_CREDENTIALS.');
}

function getFirestore() {
  initFirebase();
  return admin.firestore();
}

async function savePacket(db, payload) {
  const timestamp = new Date().toISOString();
  const packet = {
    ...payload,
    receivedAt: timestamp,
  };

  const latestDoc = db.collection('patient_status').doc('latest');
  const logCollection = db.collection('patient_logs');

  await Promise.all([
    logCollection.add(packet),
    latestDoc.set(packet, { merge: true }),
  ]);

  return packet;
}

async function getLatestPacket(db) {
  const doc = await db.collection('patient_status').doc('latest').get();
  return doc.exists ? doc.data() : null;
}

module.exports = {
  getFirestore,
  savePacket,
  getLatestPacket,
};
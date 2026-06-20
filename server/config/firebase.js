import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const initializeFirebase = () => {
  try {
    if (getApps().length === 0) {
      if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        // Option 1: Parse from a single JSON string in FIREBASE_SERVICE_ACCOUNT
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        initializeApp({
          credential: cert(serviceAccount)
        });
        console.log("✅ Firebase Admin initialized with service account JSON");
      } else if (process.env.FIREBASE_PROJECT_ID) {
        // Option 2: Individual variables
        initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          })
        });
        console.log("✅ Firebase Admin initialized with individual environment variables");
      } else {
        console.warn("⚠️ Firebase credentials not found. Using default application credentials if available.");
        initializeApp(); // Will work in GCP environments or with GOOGLE_APPLICATION_CREDENTIALS
      }
    }
  } catch (error) {
    console.error("❌ Firebase Admin initialization failed:", error.message);
  }
};

initializeFirebase();

const db = getFirestore();

export { db };

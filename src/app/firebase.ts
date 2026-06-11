
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Replace this with your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyBeNSO0svw4TGVEFlvJRx76x7wjzKag-AI",
  authDomain: "gpa-tracker-app-version-2.firebaseapp.com",
  projectId: "gpa-tracker-app-version-2",
  storageBucket: "gpa-tracker-app-version-2.firebasestorage.app",
  messagingSenderId: "294846038508",
  appId: "1:294846038508:web:13116839e9005c896d00c9",
  measurementId: "G-82W93BP5DD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);



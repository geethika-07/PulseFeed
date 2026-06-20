import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBm4D0Z2eVR2PLJT4Sn6VAQiW3VJlMgYuk",
  authDomain: "ai-news-platform-bec50.firebaseapp.com",
  projectId: "ai-news-platform-bec50",
  storageBucket: "ai-news-platform-bec50.firebasestorage.app",
  messagingSenderId: "451648512572",
  appId: "1:451648512572:web:bc10fb9fbe667826b5d939",
  measurementId: "G-MD7K8RE99C"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
export default app;
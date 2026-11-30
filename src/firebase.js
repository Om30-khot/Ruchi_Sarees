import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCE8Po48nzx4YLYzyxUlCX0YRb7Bu8kN4",
  authDomain: "://firebaseapp.com",
  projectId: "ruchi-sarees-6b7d8",
  storageBucket: "ruchi-sarees-6b7d8.firebasestorage.app",
  messagingSenderId: "971037705285",
  appId: "1:971037705285:web:c315640d1dc2bab35f4f2c",
  measurementId: "G-D2LKYWCYCB"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

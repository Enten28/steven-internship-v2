import { getApp, getApps, initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDXARLiTOJXsprMHlAz82P6q0fA93cGEUU",
  authDomain: "steven-internship-v2.firebaseapp.com",
  projectId: "steven-internship-v2",
  storageBucket: "steven-internship-v2.firebasestorage.app",
  messagingSenderId: "842260996068",
  appId: "1:842260996068:web:fec1b37848b51c1926b1f1",
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
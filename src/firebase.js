import { initializeApp } from "firebase/app";

import { getAuth , GoogleAuthProvider , signInWithPopup , signOut,
    signInWithEmailAndPassword, createUserWithEmailAndPassword
 } from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyASIiMgXGOXcYr_GEhub5FCc5-TyW3xgb4",
  authDomain: "test1-b9667.firebaseapp.com",
  projectId: "test1-b9667",
  storageBucket: "test1-b9667.firebasestorage.app",
  messagingSenderId: "919413044199",
  appId: "1:919413044199:web:9f6c58ee5ac1d01ac90342"
};
const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

//login with google service
const provider = new GoogleAuthProvider()

export const loginWithGoogle = ()=> signInWithPopup(auth,provider)
export const logout = ()=> signOut(auth)

//login with email and password

export const registerWithEmail = 
(email,password)=> createUserWithEmailAndPassword(auth, email,password)

export const loginWithEmail = 
(email,password)=> signInWithEmailAndPassword(auth,email,password)
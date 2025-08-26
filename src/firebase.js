
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBR1dHN9XkNFv3-sUPk6pp2bWlFae2ROOk",
  authDomain: "job-tracker-14066.firebaseapp.com",
  projectId: "job-tracker-14066",
storageBucket: "job-tracker-14066.appspot.com",
  messagingSenderId: "487395767161", 
  appId: "1:487395767161:web:06a000be4323889e17b5a8"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

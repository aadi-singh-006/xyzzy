import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyDFJGb-iQEuh4tbDIwcNm4eHGZnc3kIFt0",
    authDomain: "gym-website-4d492.firebaseapp.com",
    projectId: "gym-website-4d492",
    storageBucket: "gym-website-4d492.firebasestorage.app",
    appId: "1:370809750931:web:c0c999d20c3c5851681466",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

window.gymFirebaseAuth = auth;
window.gymOnAuthStateChanged = (callback) => onAuthStateChanged(auth, callback);
window.gymSignOut = () => signOut(auth);

export { app, auth, db, storage, firebaseConfig };

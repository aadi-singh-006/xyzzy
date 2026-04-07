import {
    addDoc,
    deleteDoc,
    setDoc,
    updateDoc,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getFirebaseErrorMessage } from "./ui-feedback.js";

export async function safeAddDoc(collectionRef, data, fallbackMessage) {
    try {
        return await addDoc(collectionRef, data);
    } catch (error) {
        console.error(error);
        throw new Error(getFirebaseErrorMessage(error, fallbackMessage));
    }
}

export async function safeUpdateDoc(docRef, data, fallbackMessage) {
    try {
        await updateDoc(docRef, data);
    } catch (error) {
        console.error(error);
        throw new Error(getFirebaseErrorMessage(error, fallbackMessage));
    }
}

export async function safeDeleteDoc(docRef, fallbackMessage) {
    try {
        await deleteDoc(docRef);
    } catch (error) {
        console.error(error);
        throw new Error(getFirebaseErrorMessage(error, fallbackMessage));
    }
}

export async function safeSetDoc(docRef, data, options, fallbackMessage) {
    try {
        await setDoc(docRef, data, options);
    } catch (error) {
        console.error(error);
        throw new Error(getFirebaseErrorMessage(error, fallbackMessage));
    }
}

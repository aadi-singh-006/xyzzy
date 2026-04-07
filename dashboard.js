import { auth, db, storage } from "./firebase.js";
import { safeAddDoc } from "./firebase-operations.js";
import { getFirebaseErrorMessage } from "./ui-feedback.js";
import {
    collection,
    serverTimestamp,
    Timestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
    getDownloadURL,
    ref,
    uploadBytes,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024;

function sanitizeFilename(filename) {
    return filename.replace(/[^a-zA-Z0-9._-]/g, "-");
}

export function validateProfileImage(file) {
    if (!file) {
        return "";
    }

    if (!file.type.startsWith("image/")) {
        return "Only image files are allowed.";
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
        return "Profile image must be smaller than 2MB.";
    }

    return "";
}

export async function createMemberWithProfileImage(memberData, file) {
    const currentUser = auth.currentUser;

    if (!currentUser) {
        throw new Error("You must be logged in to upload member images.");
    }

    let imageUrl = "";
    let uploadWarning = "";

    if (file) {
        const validationError = validateProfileImage(file);

        if (validationError) {
            uploadWarning = validationError;
        } else {
            try {
                const safeFilename = `${Date.now()}-${sanitizeFilename(file.name)}`;
                const storageRef = ref(storage, `members/${currentUser.uid}/${safeFilename}`);

                await uploadBytes(storageRef, file, {
                    contentType: file.type,
                });

                imageUrl = await getDownloadURL(storageRef);
            } catch (error) {
                console.error(error);
                uploadWarning = getFirebaseErrorMessage(
                    error,
                    "Image upload failed. Member was saved without an image."
                );
            }
        }
    }

    const memberRecord = {
        ...memberData,
        imageUrl,
        userId: currentUser.uid,
        paymentAmount: Number(memberData.paymentAmount ?? memberData.monthlyFee ?? memberData.fees) || 0,
        paymentDate: memberData.paymentDate || null,
        planDuration: Math.max(1, Number(memberData.planDuration) || 30),
        nextDueDate: memberData.nextDueDate || Timestamp.fromDate(new Date(Date.now() + (Math.max(1, Number(memberData.planDuration) || 30) * 24 * 60 * 60 * 1000))),
        paymentStatus: memberData.paymentStatus === "paid" ? "paid" : "due",
        outstandingBalance: Number(memberData.outstandingBalance ?? memberData.paymentAmount ?? memberData.monthlyFee ?? memberData.fees) || 0,
        subscriptionState: memberData.subscriptionState || "Active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    const memberDoc = await safeAddDoc(
        collection(db, "members"),
        memberRecord,
        "Failed to save member data. Check your internet and try again."
    );

    return {
        id: memberDoc.id,
        imageUrl,
        hasImage: Boolean(imageUrl),
        uploadWarning,
        memberRecord,
    };
}

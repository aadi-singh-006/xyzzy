let toastElement = null;
let hideTimer = null;
let activeLoadingCount = 0;
let lastLoadingMessage = "Saving changes...";
let networkListenersBound = false;

function ensureToastElement() {
    if (toastElement || !document.body) {
        return toastElement;
    }

    toastElement = document.createElement("div");
    toastElement.className = "settings-toast";
    toastElement.setAttribute("role", "status");
    toastElement.setAttribute("aria-live", "polite");
    toastElement.setAttribute("aria-atomic", "true");
    document.body.appendChild(toastElement);
    return toastElement;
}

function clearHideTimer() {
    if (!hideTimer) {
        return;
    }

    window.clearTimeout(hideTimer);
    hideTimer = null;
}

function hideToast() {
    const toast = ensureToastElement();

    if (!toast) {
        return;
    }

    clearHideTimer();
    toast.classList.remove("is-visible", "is-success", "is-error", "is-loading");
    toast.textContent = "";
    toast.dataset.tone = "";
}

function showToast(message, tone = "success", options = {}) {
    const toast = ensureToastElement();

    if (!toast || !message) {
        return;
    }

    const duration = options.duration ?? 3200;
    const persistent = Boolean(options.persistent);

    clearHideTimer();
    toast.textContent = message;
    toast.dataset.tone = tone;
    toast.classList.remove("is-success", "is-error", "is-loading");
    toast.classList.add("is-visible");

    if (tone === "success") {
        toast.classList.add("is-success");
    }

    if (tone === "error") {
        toast.classList.add("is-error");
    }

    if (tone === "loading") {
        toast.classList.add("is-loading");
    }

    if (!persistent) {
        hideTimer = window.setTimeout(() => {
            if (activeLoadingCount === 0) {
                hideToast();
            }
        }, duration);
    }
}

export function showError(message) {
    showToast(message, "error", { duration: 4800 });
}

export function showSuccess(message) {
    showToast(message, "success", { duration: 3200 });
}

export function showLoading(message = "Saving changes...") {
    activeLoadingCount += 1;
    lastLoadingMessage = message;
    showToast(lastLoadingMessage, "loading", { persistent: true });
}

export function hideLoading() {
    activeLoadingCount = Math.max(0, activeLoadingCount - 1);

    if (activeLoadingCount === 0 && toastElement?.dataset.tone === "loading") {
        hideToast();
        return;
    }

    if (activeLoadingCount > 0) {
        showToast(lastLoadingMessage, "loading", { persistent: true });
    }
}

export function getFirebaseErrorMessage(error, fallbackMessage = "Something went wrong. Please try again.") {
    if (!navigator.onLine) {
        return "You are offline. Check your internet connection and try again.";
    }

    const code = error?.code || "";

    if (code === "permission-denied") {
        return "You do not have permission to do that.";
    }

    if (code === "unavailable" || code === "deadline-exceeded") {
        return "Firebase is not responding right now. Please try again in a moment.";
    }

    if (code === "cancelled") {
        return "The request was cancelled. Please try again.";
    }

    if (code === "unauthenticated") {
        return "Your session has expired. Please log in again.";
    }

    return fallbackMessage;
}

export function initializeFeedback() {
    ensureToastElement();

    if (networkListenersBound) {
        return;
    }

    networkListenersBound = true;

    window.addEventListener("offline", () => {
        showError("You are offline. Changes cannot be saved right now.");
    });

    window.addEventListener("online", () => {
        showSuccess("Back online. You can save changes again.");
    });

    if (!navigator.onLine) {
        showError("You are offline. Changes cannot be saved right now.");
    }
}

import { auth } from "./firebase.js";
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const errorMessage = document.getElementById("errorMessage");
    const statusMessage = document.getElementById("statusMessage");
    const loginButton = document.getElementById("loginButton");
    const loginTitle = document.getElementById("login-title");
    const loginSubtitle = document.getElementById("loginSubtitle");
    const togglePasswordButton = document.getElementById("togglePassword");
    const forgotPasswordLink = document.getElementById("forgotPasswordLink");
    const authModeToggle = document.getElementById("authModeToggle");
    const authModePrompt = document.getElementById("authModePrompt");
    const buttonText = loginButton?.querySelector(".button-text");

    const state = {
        isProcessing: false,
        mode: "login",
    };

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function setError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
        }

        if (statusMessage) {
            statusMessage.textContent = "";
        }
    }

    function setStatus(message) {
        if (statusMessage) {
            statusMessage.textContent = message;
        }

        if (errorMessage) {
            errorMessage.textContent = "";
        }
    }

    function clearMessages() {
        if (errorMessage) {
            errorMessage.textContent = "";
        }

        if (statusMessage) {
            statusMessage.textContent = "";
        }
    }

    function setLoadingState(isLoading) {
        state.isProcessing = isLoading;

        if (!loginButton) {
            return;
        }

        loginButton.classList.toggle("is-loading", isLoading);
        loginButton.disabled = isLoading;

        if (buttonText) {
            buttonText.textContent = isLoading
                ? state.mode === "signup" ? "Creating Account..." : "Logging In..."
                : state.mode === "signup" ? "Create Account" : "Log In";
        }
    }

    function getFriendlyErrorMessage(error) {
        switch (error?.code) {
            case "auth/email-already-in-use":
                return "An account already exists for that email.";
            case "auth/invalid-credential":
            case "auth/user-not-found":
            case "auth/wrong-password":
                return "Invalid email or password.";
            case "auth/invalid-email":
                return "Enter a valid email address.";
            case "auth/missing-password":
                return "Enter your password.";
            case "auth/weak-password":
                return "Password must be at least 6 characters.";
            case "auth/too-many-requests":
                return "Too many attempts. Try again in a moment.";
            default:
                return error?.message || "Something went wrong. Try again.";
        }
    }

    function validateCredentials() {
        const email = emailInput?.value.trim() || "";
        const password = passwordInput?.value || "";

        if (!email || !password) {
            setError("Enter both email and password.");
            return null;
        }

        if (!isValidEmail(email)) {
            setError("Enter a valid email address.");
            return null;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return null;
        }

        return { email, password };
    }

    function syncModeUI() {
        const isSignup = state.mode === "signup";

        if (loginTitle) {
            loginTitle.textContent = isSignup ? "Create Admin Account" : "Admin Access";
        }

        if (loginSubtitle) {
            loginSubtitle.textContent = isSignup
                ? "Create your admin account to manage memberships, schedules, trainers, and facility operations."
                : "Sign in to manage memberships, schedules, trainers, and facility operations.";
        }

        if (passwordInput) {
            passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
        }

        if (forgotPasswordLink) {
            forgotPasswordLink.hidden = isSignup;
        }

        if (authModePrompt) {
            authModePrompt.textContent = isSignup ? "Already have an account?" : "Need access?";
        }

        if (authModeToggle) {
            authModeToggle.textContent = isSignup ? "Log In" : "Create Account";
        }

        setLoadingState(false);
        clearMessages();
    }

    async function handleLogin(credentials) {
        setStatus("Verifying credentials...");
        await signInWithEmailAndPassword(auth, credentials.email, credentials.password);
        window.location.href = "dashboard.html";
    }

    async function handleSignup(credentials) {
        await createUserWithEmailAndPassword(auth, credentials.email, credentials.password);
        await signOut(auth);
        state.mode = "login";
        syncModeUI();
        loginForm.reset();

        if (emailInput) {
            emailInput.value = credentials.email;
        }

        setStatus("Account created successfully. Please log in.");
    }

    async function handlePasswordReset(event) {
        event.preventDefault();

        if (state.isProcessing) {
            return;
        }

        const email = emailInput?.value.trim() || "";

        clearMessages();

        if (!email) {
            setError("Enter your email address to reset your password.");
            return;
        }

        if (!isValidEmail(email)) {
            setError("Enter a valid email address.");
            return;
        }

        setLoadingState(true);

        try {
            await sendPasswordResetEmail(auth, email);
            setStatus("Reset email sent.");
        } catch (error) {
            setError(getFriendlyErrorMessage(error));
        } finally {
            setLoadingState(false);
        }
    }

    function togglePasswordVisibility() {
        if (!passwordInput || !togglePasswordButton) {
            return;
        }

        const shouldShowPassword = passwordInput.type === "password";
        passwordInput.type = shouldShowPassword ? "text" : "password";
        togglePasswordButton.textContent = shouldShowPassword ? "Hide" : "Show";
        togglePasswordButton.setAttribute("aria-label", shouldShowPassword ? "Hide password" : "Show password");
        togglePasswordButton.setAttribute("aria-pressed", String(shouldShowPassword));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (state.isProcessing) {
            return;
        }

        clearMessages();

        const credentials = validateCredentials();

        if (!credentials) {
            return;
        }

        setLoadingState(true);

        try {
            if (state.mode === "signup") {
                await handleSignup(credentials);
            } else {
                await handleLogin(credentials);
            }
        } catch (error) {
            setError(getFriendlyErrorMessage(error));
        } finally {
            setLoadingState(false);
        }
    }

    function handleModeToggle(event) {
        event.preventDefault();

        if (state.isProcessing) {
            return;
        }

        state.mode = state.mode === "login" ? "signup" : "login";
        syncModeUI();
    }

    loginForm.addEventListener("submit", handleSubmit);
    togglePasswordButton?.addEventListener("click", togglePasswordVisibility);
    forgotPasswordLink?.addEventListener("click", handlePasswordReset);
    authModeToggle?.addEventListener("click", handleModeToggle);

    [emailInput, passwordInput].forEach((input) => {
        input?.addEventListener("input", clearMessages);
    });

    onAuthStateChanged(auth, (user) => {
        if (user && state.mode === "login") {
            window.location.href = "dashboard.html";
        }
    });

    syncModeUI();
}

export async function logoutUser() {
    await signOut(auth);
}

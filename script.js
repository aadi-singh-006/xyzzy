const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const errorMessage = document.getElementById("errorMessage");
const statusMessage = document.getElementById("statusMessage");
const loginButton = document.getElementById("loginButton");
const togglePasswordButton = document.getElementById("togglePassword");
const logoutButton = document.getElementById("logoutButton");

const addClientButton = document.getElementById("addClientButton");
const exportClientsButton = document.getElementById("exportClientsButton");
const clientModal = document.getElementById("clientModal");
const closeClientModalButton = document.getElementById("closeClientModal");
const cancelClientModalButton = document.getElementById("cancelClientModal");
const clientForm = document.getElementById("clientForm");
const clientModalTitle = document.getElementById("client-modal-title");
const clientFormSubmitButton = document.getElementById("clientFormSubmit");
const clientFormError = document.getElementById("clientFormError");
const clientNameInput = document.getElementById("clientName");
const clientPhoneInput = document.getElementById("clientPhone");
const clientTrainerInput = document.getElementById("clientTrainer");
const clientFeeInput = document.getElementById("clientFee");
const clientSearchInput = document.getElementById("clientSearchInput");
const clientFilterButtons = document.querySelectorAll("[data-filter]");
const clientsTableBody = document.getElementById("clientsTableBody");
const clientsCardList = document.getElementById("clientsCardList");

const paymentHistoryModal = document.getElementById("paymentHistoryModal");
const closePaymentHistoryModalButton = document.getElementById("closePaymentHistoryModal");
const paymentHistoryForm = document.getElementById("paymentHistoryForm");
const paymentDateInput = document.getElementById("paymentDate");
const paymentAmountInput = document.getElementById("paymentAmount");
const paymentTypeInput = document.getElementById("paymentType");
const paymentHistoryError = document.getElementById("paymentHistoryError");
const paymentHistoryList = document.getElementById("paymentHistoryList");
const paymentHistoryClientName = document.getElementById("paymentHistoryClientName");

const addPaymentButton = document.getElementById("addPaymentButton");
const paymentModal = document.getElementById("paymentModal");
const closePaymentModalButton = document.getElementById("closePaymentModal");
const cancelPaymentModalButton = document.getElementById("cancelPaymentModal");
const paymentForm = document.getElementById("paymentForm");
const paymentClientSelect = document.getElementById("paymentClient");
const paymentRecordAmountInput = document.getElementById("paymentRecordAmount");
const paymentDueDateInput = document.getElementById("paymentDueDate");
const paymentRecordStatusInput = document.getElementById("paymentRecordStatus");
const paymentFormError = document.getElementById("paymentFormError");
const paymentFilterButtons = document.querySelectorAll("[data-payment-filter]");
const paymentsTableBody = document.getElementById("paymentsTableBody");
const paymentsCardList = document.getElementById("paymentsCardList");
const paymentsMonthlyRevenue = document.getElementById("paymentsMonthlyRevenue");
const paymentsPendingCount = document.getElementById("paymentsPendingCount");
const settingsForm = document.getElementById("settingsForm");
const gymNameInput = document.getElementById("gymName");
const ownerNameInput = document.getElementById("ownerName");
const contactNumberInput = document.getElementById("contactNumber");
const gymAddressInput = document.getElementById("gymAddress");
const defaultMonthlyFeeInput = document.getElementById("defaultMonthlyFee");
const trainerFeeInput = document.getElementById("trainerFee");
const themeToggleInput = document.getElementById("themeToggle");
const themeToggleLabel = document.getElementById("themeToggleLabel");
const autoSaveToggleInput = document.getElementById("autoSaveToggle");
const autoSaveToggleLabel = document.getElementById("autoSaveToggleLabel");
const currencySelect = document.getElementById("currencySelect");
const settingsMessage = document.getElementById("settingsMessage");
const saveAllButton = document.getElementById("saveAllButton");
const settingsToast = document.getElementById("settingsToast");
const autosaveStatusText = document.getElementById("autosaveStatusText");
const saveStateText = document.getElementById("saveStateText");

const revenueChartCanvas = document.getElementById("revenueChart");
const statusChartCanvas = document.getElementById("statusChart");
const paymentsStatusChartCanvas = document.getElementById("paymentsStatusChart");
const statValues = document.querySelectorAll("[data-stat]");

const appSidebar = document.getElementById("appSidebar");
const mobileMenuButton = document.getElementById("mobileMenuButton");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");

const ADMIN_EMAIL = "admin@gym.com";
const ADMIN_PASSWORD = "1234";
const LOGIN_STATE_KEY = "gymAdminLoggedIn";
const CLIENTS_STORAGE_KEY = "gymAdminClients";
const PAYMENTS_STORAGE_KEY = "gymAdminPayments";
const SETTINGS_STORAGE_KEY = "gymAdminSettings";
const THEME_STORAGE_KEY = "theme";

let dashboardData = null;
let clientsData = [];
let paymentsData = [];
let settingsData = null;
let editingClientId = null;
let activeClientFilter = "all";
let activePaymentFilter = "all";
let activeHistoryClientId = null;
let dashboardRevenueChart = null;
let dashboardStatusChart = null;
let paymentsStatusChart = null;
let settingsAutoSaveTimer = null;
let settingsToastTimer = null;
let settingsDirty = false;

const defaultClients = [
    {
        id: 1,
        name: "Aarav Mehta",
        phone: "+1 (555) 104-2311",
        trainer: "Coach Daniel",
        monthlyFee: 85,
        paymentStatus: "Paid",
        paymentHistory: [
            { date: "2026-03-01", amount: 85, paymentType: "online" },
            { date: "2026-02-01", amount: 85, paymentType: "cash" },
        ],
    },
    {
        id: 2,
        name: "Sophia Carter",
        phone: "+1 (555) 298-4410",
        trainer: "Coach Elena",
        monthlyFee: 95,
        paymentStatus: "Pending",
        paymentHistory: [
            { date: "2026-02-06", amount: 95, paymentType: "online" },
        ],
    },
    {
        id: 3,
        name: "Marcus Reed",
        phone: "+1 (555) 661-0902",
        trainer: "Coach Daniel",
        monthlyFee: 110,
        paymentStatus: "Paid",
        paymentHistory: [
            { date: "2026-03-05", amount: 110, paymentType: "online" },
        ],
    },
    {
        id: 4,
        name: "Nina Patel",
        phone: "+1 (555) 771-3208",
        trainer: "Coach Maya",
        monthlyFee: 90,
        paymentStatus: "Pending",
        paymentHistory: [],
    },
];

const defaultSettings = {
    gymName: "ForgeFit Performance Club",
    ownerName: "Jordan Reed",
    contactNumber: "+1 (555) 230-8800",
    address: "123 Fitness Avenue, Downtown",
    defaultMonthlyFee: 95,
    trainerFee: 35,
    theme: "dark",
    autoSave: true,
    currency: "USD",
};

function isLoggedIn() {
    return localStorage.getItem(LOGIN_STATE_KEY) === "true";
}

function setLoginState(isAuthenticated) {
    localStorage.setItem(LOGIN_STATE_KEY, String(isAuthenticated));
}

function clearLoginState() {
    localStorage.removeItem(LOGIN_STATE_KEY);
}

function isProtectedPage() {
    return document.body.classList.contains("dashboard-body");
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function loadSettingsFromStorage() {
    const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    if (!storedSettings) {
        const initialSettings = {
            ...defaultSettings,
            theme: storedTheme === "light" ? "light" : defaultSettings.theme,
        };

        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(initialSettings));
        return initialSettings;
    }

    try {
        const parsedSettings = JSON.parse(storedSettings);

        return {
            ...defaultSettings,
            ...parsedSettings,
            defaultMonthlyFee: Number(parsedSettings.defaultMonthlyFee) || defaultSettings.defaultMonthlyFee,
            trainerFee: parsedSettings.trainerFee === "" ? "" : Number(parsedSettings.trainerFee) || defaultSettings.trainerFee,
            theme: storedTheme === "light" || (storedTheme !== "dark" && parsedSettings.theme === "light") ? "light" : "dark",
            autoSave: parsedSettings.autoSave !== false,
            currency: ["USD", "INR", "EUR", "GBP"].includes(parsedSettings.currency) ? parsedSettings.currency : defaultSettings.currency,
        };
    } catch {
        const fallbackSettings = {
            ...defaultSettings,
            theme: storedTheme === "light" ? "light" : defaultSettings.theme,
        };

        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(fallbackSettings));
        return fallbackSettings;
    }
}

function saveSettingsToStorage(settings) {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

function getStoredTheme() {
    const explicitTheme = localStorage.getItem(THEME_STORAGE_KEY);

    if (explicitTheme === "light" || explicitTheme === "dark") {
        return explicitTheme;
    }

    const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);

    if (storedSettings) {
        try {
            const parsedSettings = JSON.parse(storedSettings);

            if (parsedSettings?.theme === "light" || parsedSettings?.theme === "dark") {
                return parsedSettings.theme;
            }
        } catch {
            // Ignore malformed settings and use the default theme.
        }
    }

    return defaultSettings.theme;
}

function syncThemeIntoSettings(theme) {
    const storedSettings = loadSettingsFromStorage();

    if (storedSettings.theme === theme) {
        return;
    }

    saveSettingsToStorage({
        ...storedSettings,
        theme,
    });
}

function getCurrencyFormatter() {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: settingsData?.currency || defaultSettings.currency,
        maximumFractionDigits: 0,
    });
}

function formatCurrency(amount) {
    return getCurrencyFormatter().format(Number(amount) || 0);
}

function escapeCsvValue(value) {
    const stringValue = String(value ?? "");
    return `"${stringValue.replace(/"/g, '""')}"`;
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getTodayDateString() {
    return formatDate(new Date());
}

function applyTheme(theme) {
    const nextTheme = theme === "light" ? "light" : "dark";

    document.body.classList.remove("light-theme", "dark-theme");
    document.body.classList.add(`${nextTheme}-theme`);
    document.documentElement.style.colorScheme = nextTheme;
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    syncThemeIntoSettings(nextTheme);

    if (themeToggleInput) {
        themeToggleInput.checked = nextTheme === "light";
    }
    if (themeToggleLabel) {
        themeToggleLabel.textContent = nextTheme === "light" ? "Light Mode" : "Dark Mode";
    }
}

function applySettings(settings) {
    settingsData = {
        ...defaultSettings,
        ...settings,
        theme: getStoredTheme(),
    };

    applyTheme(settingsData.theme);
}

function rerenderForSettingsChange() {
    if (statValues.length && dashboardData) {
        renderDashboardStats(dashboardData);
    }

    if (clientsTableBody || clientsCardList) {
        renderClients();
    }

    if (paymentsTableBody || paymentsCardList) {
        renderPayments();
        renderPaymentsStats(paymentsData);
        buildPaymentsChart(paymentsData);
    }

    if (activeHistoryClientId) {
        renderPaymentHistory();
    }

    if (revenueChartCanvas || statusChartCanvas) {
        buildDashboardCharts(loadClientsFromStorage());
    }
}

function showError(message) {
    if (!errorMessage || !statusMessage) {
        return;
    }

    errorMessage.textContent = message;
    statusMessage.textContent = "";
}

function clearError() {
    if (errorMessage) {
        errorMessage.textContent = "";
    }
}

function showStatus(message) {
    if (statusMessage) {
        statusMessage.textContent = message;
    }
}

function showSettingsMessage(message, tone = "neutral") {
    if (!settingsMessage) {
        return;
    }

    settingsMessage.textContent = message;
    settingsMessage.classList.remove("is-success", "is-error", "is-warning");

    if (tone === "success") {
        settingsMessage.classList.add("is-success");
    } else if (tone === "error") {
        settingsMessage.classList.add("is-error");
    } else if (tone === "warning") {
        settingsMessage.classList.add("is-warning");
    }
}

function showSettingsToast(message) {
    if (!settingsToast) {
        return;
    }

    settingsToast.textContent = message;
    settingsToast.classList.add("is-visible");
    window.clearTimeout(settingsToastTimer);
    settingsToastTimer = window.setTimeout(() => {
        settingsToast.classList.remove("is-visible");
    }, 2200);
}

function updateAutoSaveUI(isEnabled) {
    if (autoSaveToggleLabel) {
        autoSaveToggleLabel.textContent = isEnabled ? "Enabled" : "Manual";
    }

    if (autosaveStatusText) {
        autosaveStatusText.textContent = isEnabled ? "Auto-save on" : "Manual save";
    }
}

function setSaveStateText(message) {
    if (saveStateText) {
        saveStateText.textContent = message;
    }
}

function setSectionStatus(sectionName, message = "", tone = "neutral") {
    const target = document.querySelector(`[data-section-status="${sectionName}"]`);

    if (!target) {
        return;
    }

    target.textContent = message;
    target.classList.remove("is-success", "is-error", "is-neutral");
    target.classList.add(
        tone === "success"
            ? "is-success"
            : tone === "error"
                ? "is-error"
                : "is-neutral"
    );
}

function setButtonLoading(button, isLoading) {
    if (!button) {
        return;
    }

    button.classList.toggle("is-loading", isLoading);
    button.disabled = isLoading;
}

function getSettingsFieldElements() {
    return Array.from(document.querySelectorAll(".premium-field"));
}

function syncFieldPresentation(input) {
    const field = input.closest(".premium-field");

    if (!field) {
        return;
    }

    const hasValue = input.type === "checkbox"
        ? input.checked
        : String(input.value || "").trim() !== "";

    field.classList.toggle("is-filled", hasValue);
}

function setFieldState(input, tone = "neutral", message = "") {
    const field = input.closest(".premium-field");

    if (!field) {
        return;
    }

    const feedback = field.querySelector(".field-feedback");
    field.classList.remove("is-valid", "is-invalid");

    if (tone === "valid") {
        field.classList.add("is-valid");
    } else if (tone === "invalid") {
        field.classList.add("is-invalid");
    }

    if (feedback) {
        feedback.textContent = message;
    }
}

function clearSettingsAutoSaveTimer() {
    window.clearTimeout(settingsAutoSaveTimer);
    settingsAutoSaveTimer = null;
}


function clearStatus() {
    if (statusMessage) {
        statusMessage.textContent = "";
    }
}

function setLoadingState(isLoading) {
    if (!loginButton) {
        return;
    }

    loginButton.classList.toggle("is-loading", isLoading);
    loginButton.disabled = isLoading;
}

function loadClientsFromStorage() {
    const storedClients = localStorage.getItem(CLIENTS_STORAGE_KEY);

    if (!storedClients) {
        localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(defaultClients));
        return [...defaultClients];
    }

    try {
        const parsedClients = JSON.parse(storedClients);
        return Array.isArray(parsedClients)
            ? parsedClients.map((client) => ({
                ...client,
                paymentHistory: Array.isArray(client.paymentHistory) ? client.paymentHistory : [],
            }))
            : [...defaultClients];
    } catch {
        localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(defaultClients));
        return [...defaultClients];
    }
}

function saveClientsToStorage(clients) {
    localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(clients));
}

function buildDefaultPayments(clients) {
    let nextId = 1000;

    return clients.flatMap((client, index) => {
        const paidRecords = (client.paymentHistory || []).map((entry) => ({
            id: nextId++,
            clientId: client.id,
            clientName: client.name,
            clientPhone: client.phone,
            amount: Number(entry.amount) || client.monthlyFee,
            dueDate: entry.date || getTodayDateString(),
            status: "Paid",
            paymentType: entry.paymentType || "online",
        }));

        if (client.paymentStatus === "Paid") {
            return paidRecords;
        }

        const dueDate = new Date();
        dueDate.setDate(Math.min(28, 8 + index * 4));

        if (index % 2 === 0) {
            dueDate.setMonth(dueDate.getMonth() - 1);
        }

        return [
            ...paidRecords,
            {
                id: nextId++,
                clientId: client.id,
                clientName: client.name,
                clientPhone: client.phone,
                amount: Number(client.monthlyFee) || 0,
                dueDate: formatDate(dueDate),
                status: "Pending",
                paymentType: "online",
            },
        ];
    });
}

function loadPaymentsFromStorage(baseClients = loadClientsFromStorage()) {
    const storedPayments = localStorage.getItem(PAYMENTS_STORAGE_KEY);

    if (!storedPayments) {
        const seededPayments = buildDefaultPayments(baseClients);
        localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(seededPayments));
        return seededPayments;
    }

    try {
        const parsedPayments = JSON.parse(storedPayments);

        if (!Array.isArray(parsedPayments)) {
            throw new Error("Invalid payments payload.");
        }

        const normalizedPayments = parsedPayments.map((payment, index) => {
            const client = baseClients.find((item) => Number(item.id) === Number(payment.clientId));

            return {
                id: Number(payment.id) || Date.now() + index,
                clientId: Number(payment.clientId) || null,
                clientName: client ? client.name : payment.clientName || "Former Client",
                clientPhone: client ? client.phone : payment.clientPhone || "--",
                amount: Number(payment.amount) || 0,
                dueDate: payment.dueDate || getTodayDateString(),
                status: payment.status === "Paid" ? "Paid" : "Pending",
                paymentType: payment.paymentType || "online",
            };
        });

        localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(normalizedPayments));
        return normalizedPayments;
    } catch {
        const seededPayments = buildDefaultPayments(baseClients);
        localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(seededPayments));
        return seededPayments;
    }
}

function savePaymentsToStorage(payments) {
    localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(payments));
}

function isPaymentOverdue(payment) {
    return payment.status !== "Paid" && payment.dueDate < getTodayDateString();
}

function getPaymentDisplayStatus(payment) {
    return isPaymentOverdue(payment) ? "Overdue" : payment.status;
}

function getPaymentStatusClass(payment) {
    return getPaymentDisplayStatus(payment).toLowerCase();
}

function getPaymentClientDetails(payment) {
    const client = clientsData.find((item) => item.id === Number(payment.clientId));

    return {
        name: client ? client.name : payment.clientName || "Former Client",
        phone: client ? client.phone : payment.clientPhone || "--",
    };
}

function getPaymentsMetrics(payments) {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const monthlyRevenue = payments.reduce((sum, payment) => {
        if (payment.status !== "Paid") {
            return sum;
        }

        const dueDate = new Date(`${payment.dueDate}T00:00:00`);
        const isCurrentMonth = dueDate.getFullYear() === currentYear && dueDate.getMonth() === currentMonth;

        return isCurrentMonth ? sum + Number(payment.amount || 0) : sum;
    }, 0);

    const paidCount = payments.filter((payment) => payment.status === "Paid").length;
    const unpaidCount = payments.filter((payment) => payment.status !== "Paid").length;

    return {
        monthlyRevenue,
        paidCount,
        unpaidCount,
    };
}

function syncClientsWithPayments(payments) {
    const storedClients = loadClientsFromStorage();

    const nextClients = storedClients.map((client) => {
        const clientPayments = payments.filter((payment) => Number(payment.clientId) === Number(client.id));

        if (!clientPayments.length) {
            return client;
        }

        const paymentHistory = clientPayments
            .filter((payment) => payment.status === "Paid")
            .sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate))
            .map((payment) => ({
                date: payment.dueDate,
                amount: Number(payment.amount) || 0,
                paymentType: payment.paymentType || "online",
            }));

        const hasUnpaidRecord = clientPayments.some((payment) => payment.status !== "Paid");

        return {
            ...client,
            paymentStatus: hasUnpaidRecord ? "Pending" : "Paid",
            paymentHistory,
        };
    });

    saveClientsToStorage(nextClients);
    clientsData = nextClients;
}

function syncPaymentSnapshotsWithClients(clients) {
    const storedPayments = localStorage.getItem(PAYMENTS_STORAGE_KEY);

    if (!storedPayments) {
        return;
    }

    try {
        const parsedPayments = JSON.parse(storedPayments);

        if (!Array.isArray(parsedPayments)) {
            return;
        }

        const nextPayments = parsedPayments.map((payment) => {
            const client = clients.find((item) => Number(item.id) === Number(payment.clientId));

            return client
                ? {
                    ...payment,
                    clientName: client.name,
                    clientPhone: client.phone,
                }
                : payment;
        });

        localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(nextPayments));
        paymentsData = nextPayments;
    } catch {
        // Ignore malformed legacy payment snapshots.
    }
}

function commitPayments(nextPayments) {
    paymentsData = nextPayments
        .map((payment) => ({
            ...payment,
            amount: Number(payment.amount) || 0,
            clientId: Number(payment.clientId) || null,
            status: payment.status === "Paid" ? "Paid" : "Pending",
            paymentType: payment.paymentType || "online",
        }))
        .sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));

    savePaymentsToStorage(paymentsData);
    syncClientsWithPayments(paymentsData);

    if (clientsTableBody || clientsCardList) {
        renderClients();
    }

    if (activeHistoryClientId) {
        renderPaymentHistory();
    }

    if (paymentsTableBody || paymentsCardList) {
        renderPayments();
        renderPaymentsStats(paymentsData);
        buildPaymentsChart(paymentsData);
    }
}

function createPaymentRecord(client, details) {
    return {
        id: Date.now() + Math.floor(Math.random() * 1000),
        clientId: client.id,
        clientName: client.name,
        clientPhone: client.phone,
        amount: Number(details.amount) || 0,
        dueDate: details.dueDate || getTodayDateString(),
        status: details.status === "Paid" ? "Paid" : "Pending",
        paymentType: details.paymentType || "online",
    };
}

function setClientPrimaryPaymentStatus(clientId, nextStatus) {
    const targetClient = clientsData.find((client) => client.id === clientId);

    if (!targetClient) {
        return;
    }

    const nextPayments = [...loadPaymentsFromStorage(clientsData)];
    const matchingIndexes = nextPayments
        .map((payment, index) => ({ payment, index }))
        .filter(({ payment }) => Number(payment.clientId) === clientId)
        .sort((a, b) => new Date(b.payment.dueDate) - new Date(a.payment.dueDate));

    if (matchingIndexes.length) {
        const latestIndex = matchingIndexes[0].index;
        nextPayments[latestIndex] = {
            ...nextPayments[latestIndex],
            status: nextStatus,
        };
    } else {
        nextPayments.unshift(createPaymentRecord(targetClient, {
            amount: targetClient.monthlyFee,
            dueDate: getTodayDateString(),
            status: nextStatus,
        }));
    }

    commitPayments(nextPayments);
}

function upsertPrimaryPendingPayment(client) {
    const nextPayments = [...loadPaymentsFromStorage(clientsData)];
    const matchingIndexes = nextPayments
        .map((payment, index) => ({ payment, index }))
        .filter(({ payment }) => Number(payment.clientId) === Number(client.id))
        .sort((a, b) => new Date(b.payment.dueDate) - new Date(a.payment.dueDate));

    const latestUnpaidMatch = matchingIndexes.find(({ payment }) => payment.status !== "Paid");

    if (latestUnpaidMatch) {
        nextPayments[latestUnpaidMatch.index] = {
            ...nextPayments[latestUnpaidMatch.index],
            clientName: client.name,
            clientPhone: client.phone,
            amount: Number(client.monthlyFee) || 0,
        };
    } else {
        nextPayments.unshift(createPaymentRecord(client, {
            amount: client.monthlyFee,
            dueDate: getTodayDateString(),
            status: "Pending",
        }));
    }

    commitPayments(nextPayments);
}

function initializeLoginPage() {
    if (!loginForm || !emailInput || !passwordInput || !togglePasswordButton) {
        return;
    }

    if (isLoggedIn()) {
        window.location.href = "dashboard.html";
        return;
    }

    togglePasswordButton.addEventListener("click", () => {
        const shouldShowPassword = passwordInput.type === "password";

        passwordInput.type = shouldShowPassword ? "text" : "password";
        togglePasswordButton.textContent = shouldShowPassword ? "Hide" : "Show";
        togglePasswordButton.setAttribute("aria-label", shouldShowPassword ? "Hide password" : "Show password");
        togglePasswordButton.setAttribute("aria-pressed", String(shouldShowPassword));
    });

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        clearStatus();
        setLoadingState(false);

        if (!email || !password) {
            showError("Enter both email and password.");
            return;
        }

        if (!isValidEmail(email)) {
            showError("Enter a valid email address.");
            return;
        }

        clearError();
        showStatus("Verifying credentials...");
        setLoadingState(true);

        window.setTimeout(() => {
            if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
                setLoginState(true);
                showStatus("Login successful. Redirecting...");
                window.location.href = "dashboard.html";
                return;
            }

            clearLoginState();
            setLoadingState(false);
            showError("Invalid email or password.");
        }, 1600);
    });

    [emailInput, passwordInput].forEach((input) => {
        input.addEventListener("input", () => {
            clearError();
            clearStatus();
        });
    });
}

function animateValue(element, endValue, format, duration = 1200) {
    const startTime = performance.now();
    const isCurrency = format === "currency";

    function update(currentTime) {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const currentValue = Math.floor(endValue * progress);
        element.textContent = isCurrency
            ? formatCurrency(currentValue)
            : currentValue.toLocaleString();

        if (progress < 1) {
            window.requestAnimationFrame(update);
        }
    }

    window.requestAnimationFrame(update);
}

function createDashboardStore(initialData) {
    return new Proxy({ ...initialData }, {
        set(target, property, value) {
            target[property] = value;
            renderDashboardStats(target);
            return true;
        },
    });
}

function getDashboardMetrics(clients) {
    const paidClients = clients.filter((client) => client.paymentStatus === "Paid").length;
    const pendingClients = clients.filter((client) => client.paymentStatus === "Pending").length;
    const totalRevenue = clients.reduce(
        (sum, client) => sum + (client.paymentHistory || []).reduce((subtotal, payment) => subtotal + Number(payment.amount || 0), 0),
        0
    );

    return {
        totalClients: clients.length,
        paidClients,
        pendingClients,
        monthlyRevenue: totalRevenue,
    };
}

function renderDashboardStats(data) {
    statValues.forEach((element) => {
        const statKey = element.dataset.stat;
        const format = element.dataset.format || "number";
        const nextValue = Number(data[statKey] || 0);
        const currentValue = Number(element.dataset.value || 0);

        if (currentValue === nextValue) {
            element.textContent = format === "currency"
                ? formatCurrency(nextValue)
                : nextValue.toLocaleString();
            return;
        }

        element.dataset.value = String(nextValue);
        animateValue(element, nextValue, format);
    });
}

function updateDashboardData(updates) {
    if (!dashboardData) {
        return;
    }

    Object.entries(updates).forEach(([key, value]) => {
        dashboardData[key] = value;
    });
}

function destroyDashboardCharts() {
    if (dashboardRevenueChart) {
        dashboardRevenueChart.destroy();
        dashboardRevenueChart = null;
    }

    if (dashboardStatusChart) {
        dashboardStatusChart.destroy();
        dashboardStatusChart = null;
    }
}

function buildDashboardCharts(clients) {
    if (typeof Chart === "undefined") {
        return;
    }

    destroyDashboardCharts();

    const revenueByClient = clients.map((client) => ({
        label: client.name,
        value: (client.paymentHistory || []).reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
    }));

    if (revenueChartCanvas) {
        dashboardRevenueChart = new Chart(revenueChartCanvas, {
            type: "bar",
            data: {
                labels: revenueByClient.map((item) => item.label),
                datasets: [
                    {
                        label: "Revenue",
                        data: revenueByClient.map((item) => item.value),
                        backgroundColor: "rgba(116, 255, 92, 0.7)",
                        borderColor: "rgba(116, 255, 92, 1)",
                        borderWidth: 1,
                        borderRadius: 10,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false,
                    },
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#a7b1a8",
                        },
                        grid: {
                            display: false,
                        },
                    },
                    y: {
                        ticks: {
                            color: "#a7b1a8",
                            callback(value) {
                                return formatCurrency(value);
                            },
                        },
                        grid: {
                            color: "rgba(255, 255, 255, 0.06)",
                        },
                    },
                },
            },
        });
    }

    const metrics = getDashboardMetrics(clients);

    if (statusChartCanvas) {
        dashboardStatusChart = new Chart(statusChartCanvas, {
            type: "doughnut",
            data: {
                labels: ["Paid", "Pending"],
                datasets: [
                    {
                        data: [metrics.paidClients, metrics.pendingClients],
                        backgroundColor: [
                            "rgba(137, 255, 120, 0.85)",
                            "rgba(255, 102, 102, 0.82)",
                        ],
                        borderColor: [
                            "rgba(137, 255, 120, 1)",
                            "rgba(255, 102, 102, 1)",
                        ],
                        borderWidth: 1,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: "#f4f8f5",
                        },
                    },
                },
                cutout: "62%",
            },
        });
    }
}

function destroyPaymentsChart() {
    if (paymentsStatusChart) {
        paymentsStatusChart.destroy();
        paymentsStatusChart = null;
    }
}

function buildPaymentsChart(payments) {
    if (!paymentsStatusChartCanvas || typeof Chart === "undefined") {
        return;
    }

    destroyPaymentsChart();

    const metrics = getPaymentsMetrics(payments);

    paymentsStatusChart = new Chart(paymentsStatusChartCanvas, {
        type: "doughnut",
        data: {
            labels: ["Paid", "Pending"],
            datasets: [
                {
                    data: [metrics.paidCount, metrics.unpaidCount],
                    backgroundColor: [
                        "rgba(137, 255, 120, 0.85)",
                        "rgba(255, 209, 102, 0.82)",
                    ],
                    borderColor: [
                        "rgba(137, 255, 120, 1)",
                        "rgba(255, 209, 102, 1)",
                    ],
                    borderWidth: 1,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#f4f8f5",
                    },
                },
            },
            cutout: "62%",
        },
    });
}

function handleLogout() {
    const shouldLogout = window.confirm("Are you sure you want to log out?");

    if (!shouldLogout) {
        return;
    }

    clearLoginState();
    window.location.href = "index.html";
}

function setSidebarOpen(isOpen) {
    document.body.classList.toggle("sidebar-open", isOpen);

    if (mobileMenuButton) {
        mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    }
}

function closeSidebar() {
    setSidebarOpen(false);
}

function initializeMobileSidebar() {
    if (!appSidebar || !mobileMenuButton || !sidebarBackdrop) {
        return;
    }

    mobileMenuButton.addEventListener("click", () => {
        setSidebarOpen(!document.body.classList.contains("sidebar-open"));
    });

    sidebarBackdrop.addEventListener("click", closeSidebar);

    appSidebar.querySelectorAll(".nav-item").forEach((link) => {
        link.addEventListener("click", closeSidebar);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 1024) {
            closeSidebar();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && document.body.classList.contains("sidebar-open")) {
            closeSidebar();
        }
    });
}

function initializeProtectedPages() {
    if (isProtectedPage() && !isLoggedIn()) {
        window.location.href = "index.html";
        return false;
    }

    if (logoutButton) {
        logoutButton.addEventListener("click", handleLogout);
    }

    initializeMobileSidebar();
    return true;
}

function renderClients() {
    if (!clientsTableBody || !clientsCardList) {
        return;
    }

    clientsTableBody.innerHTML = "";
    clientsCardList.innerHTML = "";

    const searchQuery = clientSearchInput ? clientSearchInput.value.trim().toLowerCase() : "";
    const visibleClients = clientsData.filter((client) => {
        const matchesSearch = !searchQuery
            || client.name.toLowerCase().includes(searchQuery)
            || client.phone.toLowerCase().includes(searchQuery);
        const matchesFilter = activeClientFilter === "all" || client.paymentStatus === activeClientFilter;

        return matchesSearch && matchesFilter;
    });

    if (!visibleClients.length) {
        const emptyMarkup = '<div class="empty-state">No clients match the current search or payment filter.</div>';
        clientsCardList.innerHTML = emptyMarkup;
        clientsTableBody.innerHTML = `<tr><td colspan="6"><div class="empty-state">No clients match the current search or payment filter.</div></td></tr>`;
        return;
    }

    visibleClients.forEach((client) => {
        const statusClass = client.paymentStatus.toLowerCase();
        const toggleLabel = client.paymentStatus === "Paid" ? "Mark Pending" : "Mark Paid";

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
                <div class="client-name">
                    <strong>${client.name}</strong>
                    <span class="client-subtext">Active gym member</span>
                </div>
            </td>
            <td>${client.phone}</td>
            <td>${client.trainer}</td>
            <td><span class="fee-value">${formatCurrency(client.monthlyFee)}</span></td>
            <td><span class="status-pill ${statusClass}">${client.paymentStatus}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-button" type="button" data-action="history" data-id="${client.id}">History</button>
                    <button class="action-button status-button ${statusClass}" type="button" data-action="toggle-status" data-id="${client.id}">${toggleLabel}</button>
                    <button class="action-button edit-button" type="button" data-action="edit" data-id="${client.id}">Edit</button>
                    <button class="action-button delete-button" type="button" data-action="delete" data-id="${client.id}">Delete</button>
                </div>
            </td>
        `;
        clientsTableBody.appendChild(row);

        const card = document.createElement("article");
        card.className = "client-card";
        card.innerHTML = `
            <div class="client-card-header">
                <div class="client-name">
                    <strong>${client.name}</strong>
                    <span class="client-subtext">${client.phone}</span>
                </div>
                <span class="status-pill ${statusClass}">${client.paymentStatus}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Trainer</span>
                <span class="client-card-value">${client.trainer}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Monthly Fee</span>
                <span class="client-card-value fee-value">${formatCurrency(client.monthlyFee)}</span>
            </div>
            <div class="client-card-actions action-buttons">
                <button class="action-button" type="button" data-action="history" data-id="${client.id}">History</button>
                <button class="action-button status-button ${statusClass}" type="button" data-action="toggle-status" data-id="${client.id}">${toggleLabel}</button>
                <button class="action-button edit-button" type="button" data-action="edit" data-id="${client.id}">Edit</button>
                <button class="action-button delete-button" type="button" data-action="delete" data-id="${client.id}">Delete</button>
            </div>
        `;
        clientsCardList.appendChild(card);
    });
}

function updateClientData(nextClients) {
    clientsData = nextClients;
    saveClientsToStorage(clientsData);
    syncPaymentSnapshotsWithClients(clientsData);
    renderClients();
}

function openClientModal(client = null) {
    if (!clientModal || !clientForm) {
        return;
    }

    editingClientId = client ? client.id : null;
    clientModalTitle.textContent = client ? "Edit Client" : "Add Client";
    if (clientFormSubmitButton) {
        clientFormSubmitButton.textContent = client ? "Update Client" : "Create Client";
    }
    clientNameInput.value = client ? client.name : "";
    clientPhoneInput.value = client ? client.phone : "";
    clientTrainerInput.value = client ? client.trainer : "";
    clientFeeInput.value = client ? String(client.monthlyFee) : String(settingsData?.defaultMonthlyFee || "");
    clientModal.classList.add("is-open");
    clientModal.setAttribute("aria-hidden", "false");
    clientFormError.textContent = "";
    clientNameInput.focus();
}

function closeClientModal() {
    if (!clientModal || !clientForm) {
        return;
    }

    clientModal.classList.remove("is-open");
    clientModal.setAttribute("aria-hidden", "true");
    clientForm.reset();
    clientFormError.textContent = "";
    editingClientId = null;
    clientModalTitle.textContent = "Add Client";
    if (clientFormSubmitButton) {
        clientFormSubmitButton.textContent = "Create Client";
    }
}

function renderPaymentHistory() {
    if (!paymentHistoryList || !paymentHistoryClientName) {
        return;
    }

    const client = clientsData.find((item) => item.id === activeHistoryClientId);

    if (!client) {
        paymentHistoryClientName.textContent = "Client";
        paymentHistoryList.innerHTML = "";
        return;
    }

    paymentHistoryClientName.textContent = client.name;
    paymentHistoryList.innerHTML = "";

    if (!client.paymentHistory.length) {
        paymentHistoryList.innerHTML = '<div class="payment-history-empty">No payment history yet. Add the first payment record for this client.</div>';
        return;
    }

    [...client.paymentHistory]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach((entry) => {
            const item = document.createElement("article");
            item.className = "payment-history-item";
            item.innerHTML = `
                <div class="payment-history-item-top">
                    <strong>${formatCurrency(entry.amount)}</strong>
                    <span class="payment-history-type">${entry.paymentType}</span>
                </div>
                <div class="payment-history-item-meta">
                    <span class="payment-history-date">${entry.date}</span>
                </div>
            `;
            paymentHistoryList.appendChild(item);
        });
}

function openPaymentHistoryModal(client) {
    if (!paymentHistoryModal || !paymentHistoryForm) {
        return;
    }

    activeHistoryClientId = client.id;
    paymentHistoryModal.classList.add("is-open");
    paymentHistoryModal.setAttribute("aria-hidden", "false");
    paymentHistoryError.textContent = "";
    paymentHistoryForm.reset();
    paymentDateInput.value = getTodayDateString();
    renderPaymentHistory();
}

function closePaymentHistoryModal() {
    if (!paymentHistoryModal || !paymentHistoryForm) {
        return;
    }

    paymentHistoryModal.classList.remove("is-open");
    paymentHistoryModal.setAttribute("aria-hidden", "true");
    paymentHistoryForm.reset();
    paymentHistoryError.textContent = "";
    activeHistoryClientId = null;
}

function exportClientsAsCsv() {
    const headers = ["name", "phone", "trainer", "fee", "payment status"];
    const rows = clientsData.map((client) => [
        client.name,
        client.phone,
        client.trainer,
        client.monthlyFee,
        client.paymentStatus,
    ]);

    const csvContent = [
        headers.map(escapeCsvValue).join(","),
        ...rows.map((row) => row.map(escapeCsvValue).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");

    downloadLink.href = downloadUrl;
    downloadLink.download = "gym-clients.csv";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadUrl);
}

function handleClientAction(event) {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) {
        return;
    }

    const { action, id } = actionButton.dataset;
    const clientId = Number(id);
    const client = clientsData.find((item) => item.id === clientId);

    if (!client) {
        return;
    }

    if (action === "edit") {
        openClientModal(client);
        return;
    }

    if (action === "history") {
        openPaymentHistoryModal(client);
        return;
    }

    if (action === "toggle-status") {
        const nextStatus = client.paymentStatus === "Paid" ? "Pending" : "Paid";
        setClientPrimaryPaymentStatus(clientId, nextStatus);
        return;
    }

    if (action === "delete") {
        const shouldDelete = window.confirm(`Delete ${client.name} from the client list?`);

        if (!shouldDelete) {
            return;
        }

        updateClientData(clientsData.filter((item) => item.id !== clientId));
    }
}

function initializeClientsPage() {
    if (!clientsTableBody || !clientsCardList) {
        return;
    }

    clientsData = loadClientsFromStorage();
    renderClients();

    clientsTableBody.addEventListener("click", handleClientAction);
    clientsCardList.addEventListener("click", handleClientAction);

    if (addClientButton) {
        addClientButton.addEventListener("click", openClientModal);
    }

    if (exportClientsButton) {
        exportClientsButton.addEventListener("click", exportClientsAsCsv);
    }

    if (closeClientModalButton) {
        closeClientModalButton.addEventListener("click", closeClientModal);
    }

    if (cancelClientModalButton) {
        cancelClientModalButton.addEventListener("click", closeClientModal);
    }

    if (clientModal) {
        clientModal.addEventListener("click", (event) => {
            if (event.target === clientModal) {
                closeClientModal();
            }
        });
    }

    if (closePaymentHistoryModalButton) {
        closePaymentHistoryModalButton.addEventListener("click", closePaymentHistoryModal);
    }

    if (paymentHistoryModal) {
        paymentHistoryModal.addEventListener("click", (event) => {
            if (event.target === paymentHistoryModal) {
                closePaymentHistoryModal();
            }
        });
    }

    if (clientForm) {
        clientForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const name = clientNameInput.value.trim();
            const phone = clientPhoneInput.value.trim();
            const trainer = clientTrainerInput.value.trim();
            const monthlyFee = Number(clientFeeInput.value.trim());

            if (!name || !phone || !trainer || !monthlyFee) {
                clientFormError.textContent = "Fill in all client details before submitting.";
                return;
            }

            if (editingClientId) {
                const nextClients = clientsData.map((client) => (
                    client.id === editingClientId
                        ? {
                            ...client,
                            name,
                            phone,
                            trainer,
                            monthlyFee,
                        }
                        : client
                ));

                updateClientData(nextClients);

                const updatedClient = nextClients.find((client) => client.id === editingClientId);

                if (updatedClient) {
                    upsertPrimaryPendingPayment(updatedClient);
                }
            } else {
                const nextClient = {
                    id: Date.now(),
                    name,
                    phone,
                    trainer,
                    monthlyFee,
                    paymentStatus: "Pending",
                    paymentHistory: [],
                };

                updateClientData([nextClient, ...clientsData]);
                upsertPrimaryPendingPayment(nextClient);
            }

            closeClientModal();
        });

        [clientNameInput, clientPhoneInput, clientTrainerInput, clientFeeInput].forEach((input) => {
            input.addEventListener("input", () => {
                if (clientFormError.textContent) {
                    clientFormError.textContent = "";
                }
            });
        });
    }

    if (paymentHistoryForm) {
        paymentHistoryForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const client = clientsData.find((item) => item.id === activeHistoryClientId);
            const paymentDate = paymentDateInput.value.trim();
            const paymentAmount = Number(paymentAmountInput.value.trim());
            const paymentType = paymentTypeInput.value;

            if (!client || !paymentDate || !paymentAmount || !paymentType) {
                paymentHistoryError.textContent = "Fill in all payment details before saving.";
                return;
            }

            const nextPayments = [
                createPaymentRecord(client, {
                    amount: paymentAmount,
                    dueDate: paymentDate,
                    status: "Paid",
                    paymentType,
                }),
                ...loadPaymentsFromStorage(clientsData),
            ];

            commitPayments(nextPayments);
            paymentHistoryForm.reset();
            paymentDateInput.value = getTodayDateString();
            paymentHistoryError.textContent = "";
        });
    }

    if (clientSearchInput) {
        clientSearchInput.addEventListener("input", renderClients);
    }

    clientFilterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeClientFilter = button.dataset.filter || "all";

            clientFilterButtons.forEach((item) => {
                item.classList.toggle("is-active", item === button);
            });

            renderClients();
        });
    });
}

function renderPaymentsStats(payments) {
    if (!paymentsMonthlyRevenue || !paymentsPendingCount) {
        return;
    }

    const metrics = getPaymentsMetrics(payments);
    paymentsMonthlyRevenue.textContent = formatCurrency(metrics.monthlyRevenue);
    paymentsPendingCount.textContent = metrics.unpaidCount.toLocaleString();
}

function renderPayments() {
    if (!paymentsTableBody || !paymentsCardList) {
        return;
    }

    paymentsTableBody.innerHTML = "";
    paymentsCardList.innerHTML = "";

    const visiblePayments = paymentsData.filter((payment) => {
        if (activePaymentFilter === "all") {
            return true;
        }

        return getPaymentDisplayStatus(payment) === activePaymentFilter;
    });

    if (!visiblePayments.length) {
        const emptyMarkup = '<div class="empty-state">No payment records match the selected filter.</div>';
        paymentsCardList.innerHTML = emptyMarkup;
        paymentsTableBody.innerHTML = `<tr><td colspan="6"><div class="empty-state">No payment records match the selected filter.</div></td></tr>`;
        return;
    }

    visiblePayments.forEach((payment) => {
        const client = getPaymentClientDetails(payment);
        const displayStatus = getPaymentDisplayStatus(payment);
        const statusClass = getPaymentStatusClass(payment);
        const toggleLabel = payment.status === "Paid" ? "Mark Pending" : "Mark Paid";

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
                <div class="client-name">
                    <strong>${client.name}</strong>
                    <span class="client-subtext">Billing record</span>
                </div>
            </td>
            <td>${client.phone}</td>
            <td><span class="fee-value">${formatCurrency(payment.amount)}</span></td>
            <td>${payment.dueDate}</td>
            <td><span class="status-pill ${statusClass}">${displayStatus}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-button status-button ${statusClass}" type="button" data-payment-action="toggle-status" data-id="${payment.id}">${toggleLabel}</button>
                    <button class="action-button delete-button" type="button" data-payment-action="delete" data-id="${payment.id}">Delete</button>
                </div>
            </td>
        `;
        paymentsTableBody.appendChild(row);

        const card = document.createElement("article");
        card.className = "payment-card";
        card.innerHTML = `
            <div class="payment-card-header">
                <div class="client-name">
                    <strong>${client.name}</strong>
                    <span class="client-subtext">${client.phone}</span>
                </div>
                <span class="status-pill ${statusClass}">${displayStatus}</span>
            </div>
            <div class="payment-card-row">
                <span class="client-card-label">Amount</span>
                <span class="client-card-value fee-value">${formatCurrency(payment.amount)}</span>
            </div>
            <div class="payment-card-row">
                <span class="client-card-label">Due Date</span>
                <span class="client-card-value">${payment.dueDate}</span>
            </div>
            <div class="payment-card-actions action-buttons">
                <button class="action-button status-button ${statusClass}" type="button" data-payment-action="toggle-status" data-id="${payment.id}">${toggleLabel}</button>
                <button class="action-button delete-button" type="button" data-payment-action="delete" data-id="${payment.id}">Delete</button>
            </div>
        `;
        paymentsCardList.appendChild(card);
    });
}

function populatePaymentClientOptions(selectedClientId = "") {
    if (!paymentClientSelect) {
        return;
    }

    paymentClientSelect.innerHTML = '<option value="">Select a client</option>';

    [...clientsData]
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((client) => {
            const option = document.createElement("option");
            option.value = String(client.id);
            option.textContent = `${client.name} • ${client.phone}`;
            option.selected = String(client.id) === String(selectedClientId);
            paymentClientSelect.appendChild(option);
        });
}

function openPaymentModal() {
    if (!paymentModal || !paymentForm) {
        return;
    }

    paymentModal.classList.add("is-open");
    paymentModal.setAttribute("aria-hidden", "false");
    paymentForm.reset();
    paymentFormError.textContent = "";
    populatePaymentClientOptions();
    paymentDueDateInput.value = getTodayDateString();
    paymentRecordStatusInput.value = "Pending";
    paymentClientSelect.focus();
}

function closePaymentModal() {
    if (!paymentModal || !paymentForm) {
        return;
    }

    paymentModal.classList.remove("is-open");
    paymentModal.setAttribute("aria-hidden", "true");
    paymentForm.reset();
    paymentFormError.textContent = "";
}

function handlePaymentAction(event) {
    const actionButton = event.target.closest("[data-payment-action]");

    if (!actionButton) {
        return;
    }

    const paymentId = Number(actionButton.dataset.id);
    const payment = paymentsData.find((item) => item.id === paymentId);

    if (!payment) {
        return;
    }

    if (actionButton.dataset.paymentAction === "toggle-status") {
        const nextStatus = payment.status === "Paid" ? "Pending" : "Paid";
        commitPayments(paymentsData.map((item) => (
            item.id === paymentId
                ? { ...item, status: nextStatus }
                : item
        )));
        return;
    }

    if (actionButton.dataset.paymentAction === "delete") {
        const client = getPaymentClientDetails(payment);
        const shouldDelete = window.confirm(`Delete the payment record for ${client.name}?`);

        if (!shouldDelete) {
            return;
        }

        commitPayments(paymentsData.filter((item) => item.id !== paymentId));
    }
}

function initializePaymentsPage() {
    if (!paymentsTableBody || !paymentsCardList || !paymentForm) {
        return;
    }

    clientsData = loadClientsFromStorage();
    paymentsData = loadPaymentsFromStorage(clientsData);
    syncClientsWithPayments(paymentsData);
    populatePaymentClientOptions();
    renderPayments();
    renderPaymentsStats(paymentsData);
    buildPaymentsChart(paymentsData);

    if (addPaymentButton) {
        addPaymentButton.addEventListener("click", openPaymentModal);
    }

    if (closePaymentModalButton) {
        closePaymentModalButton.addEventListener("click", closePaymentModal);
    }

    if (cancelPaymentModalButton) {
        cancelPaymentModalButton.addEventListener("click", closePaymentModal);
    }

    if (paymentModal) {
        paymentModal.addEventListener("click", (event) => {
            if (event.target === paymentModal) {
                closePaymentModal();
            }
        });
    }

    paymentsTableBody.addEventListener("click", handlePaymentAction);
    paymentsCardList.addEventListener("click", handlePaymentAction);

    paymentFilterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activePaymentFilter = button.dataset.paymentFilter || "all";

            paymentFilterButtons.forEach((item) => {
                item.classList.toggle("is-active", item === button);
            });

            renderPayments();
        });
    });

    if (paymentForm) {
        paymentForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const clientId = Number(paymentClientSelect.value);
            const amount = Number(paymentRecordAmountInput.value.trim());
            const dueDate = paymentDueDateInput.value.trim();
            const status = paymentRecordStatusInput.value;
            const client = clientsData.find((item) => item.id === clientId);

            if (!client || !amount || !dueDate || !status) {
                paymentFormError.textContent = "Select a client and fill in every payment field.";
                return;
            }

            const nextPayments = [
                createPaymentRecord(client, {
                    amount,
                    dueDate,
                    status,
                }),
                ...paymentsData,
            ];

            commitPayments(nextPayments);
            closePaymentModal();
        });

        [paymentClientSelect, paymentRecordAmountInput, paymentDueDateInput, paymentRecordStatusInput].forEach((input) => {
            input.addEventListener("input", () => {
                paymentFormError.textContent = "";
            });

            input.addEventListener("change", () => {
                paymentFormError.textContent = "";
            });
        });
    }
}

const settingsSectionFields = {
    profile: ["gymName", "ownerName", "contactNumber", "gymAddress"],
    billing: ["defaultMonthlyFee", "trainerFee"],
    experience: ["themeToggle", "autoSaveToggle", "currencySelect"],
};

function getSettingsDraft() {
    return {
        gymName: gymNameInput?.value.trim() || "",
        ownerName: ownerNameInput?.value.trim() || "",
        contactNumber: contactNumberInput?.value.trim() || "",
        address: gymAddressInput?.value.trim() || "",
        defaultMonthlyFee: defaultMonthlyFeeInput?.value.trim() || "",
        trainerFee: trainerFeeInput?.value.trim() || "",
        theme: themeToggleInput?.checked ? "light" : "dark",
        autoSave: autoSaveToggleInput ? autoSaveToggleInput.checked : true,
        currency: currencySelect?.value || defaultSettings.currency,
    };
}

function getSettingsFieldByName(fieldName) {
    const inputMap = {
        gymName: gymNameInput,
        ownerName: ownerNameInput,
        contactNumber: contactNumberInput,
        gymAddress: gymAddressInput,
        defaultMonthlyFee: defaultMonthlyFeeInput,
        trainerFee: trainerFeeInput,
        currencySelect,
    };

    return inputMap[fieldName] || null;
}

function validateSettingsField(fieldName, draft) {
    switch (fieldName) {
        case "gymName":
            return draft.gymName
                ? { tone: "valid", message: "Brand name is ready." }
                : { tone: "invalid", message: "Enter the gym name." };
        case "ownerName":
            return draft.ownerName
                ? { tone: "valid", message: "Owner name looks good." }
                : { tone: "invalid", message: "Enter the owner name." };
        case "contactNumber":
            return draft.contactNumber.length >= 7
                ? { tone: "valid", message: "Contact number looks valid." }
                : { tone: "invalid", message: "Enter a valid contact number." };
        case "gymAddress":
            return draft.address
                ? { tone: "valid", message: "Address added." }
                : { tone: "invalid", message: "Enter the gym address." };
        case "defaultMonthlyFee":
            return draft.defaultMonthlyFee !== "" && Number(draft.defaultMonthlyFee) >= 0
                ? { tone: "valid", message: "Default fee is set." }
                : { tone: "invalid", message: "Enter a monthly fee." };
        case "trainerFee":
            if (draft.trainerFee === "") {
                return { tone: "neutral", message: "" };
            }

            return Number(draft.trainerFee) >= 0
                ? { tone: "valid", message: "Trainer fee is set." }
                : { tone: "invalid", message: "Trainer fee must be 0 or more." };
        case "currencySelect":
            return draft.currency
                ? { tone: "valid", message: "Currency applied." }
                : { tone: "invalid", message: "Choose a currency." };
        default:
            return { tone: "neutral", message: "" };
    }
}

function validateSettingsSection(sectionName) {
    const draft = getSettingsDraft();
    const sectionFields = settingsSectionFields[sectionName] || [];
    let isValid = true;

    sectionFields.forEach((fieldName) => {
        const input = getSettingsFieldByName(fieldName);

        if (!input) {
            return;
        }

        const result = validateSettingsField(fieldName, draft);
        setFieldState(input, result.tone, result.message);

        if (result.tone === "invalid") {
            isValid = false;
        }
    });

    return {
        isValid,
        draft,
        requiresPasswordConfirmation: false,
    };
}

function validateAllSettings() {
    const results = Object.keys(settingsSectionFields).map((sectionName) => ({
        sectionName,
        ...validateSettingsSection(sectionName),
    }));

    return {
        isValid: results.every((result) => result.isValid),
        results,
        draft: results[0]?.draft || getSettingsDraft(),
        requiresPasswordConfirmation: false,
    };
}

function buildSettingsPayload(sectionName, draft) {
    const currentSettings = loadSettingsFromStorage();
    const nextSettings = { ...currentSettings };

    if (!sectionName || sectionName === "profile") {
        nextSettings.gymName = draft.gymName;
        nextSettings.ownerName = draft.ownerName;
        nextSettings.contactNumber = draft.contactNumber;
        nextSettings.address = draft.address;
    }

    if (!sectionName || sectionName === "billing") {
        nextSettings.defaultMonthlyFee = Number(draft.defaultMonthlyFee) || defaultSettings.defaultMonthlyFee;
        nextSettings.trainerFee = draft.trainerFee === "" ? "" : Math.max(0, Number(draft.trainerFee) || 0);
    }

    if (!sectionName || sectionName === "experience") {
        nextSettings.theme = draft.theme;
        nextSettings.autoSave = draft.autoSave;
        nextSettings.currency = draft.currency;
    }

    return nextSettings;
}

function markSettingsDirty(sectionName) {
    settingsDirty = true;
    showSettingsMessage("Unsaved changes are ready to sync.", "warning");
    setSaveStateText("You have pending changes.");

    if (sectionName) {
        setSectionStatus(sectionName, "Unsaved changes", "neutral");
    }
}

function markSettingsSaved(sectionName, message) {
    settingsDirty = false;
    showSettingsMessage(message, "success");
    setSaveStateText(`Last saved at ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`);

    if (sectionName) {
        setSectionStatus(sectionName, "Saved", "success");
    } else {
        Object.keys(settingsSectionFields).forEach((name) => {
            setSectionStatus(name, "Saved", "success");
        });
    }
}

function commitSettingsSave(sectionName, draft, source = "manual") {
    const nextSettings = buildSettingsPayload(sectionName, draft);

    saveSettingsToStorage(nextSettings);
    applySettings(nextSettings);
    rerenderForSettingsChange();
    updateAutoSaveUI(nextSettings.autoSave);

    const successMessage = source === "auto"
        ? `${sectionName ? sectionName.charAt(0).toUpperCase() + sectionName.slice(1) : "Settings"} auto-saved.`
        : "Settings saved.";

    markSettingsSaved(sectionName || null, successMessage);
    showSettingsToast(source === "auto" ? "Auto-saved" : "Settings saved");
}

function saveSettings(sectionName = null, options = {}) {
    const { source = "manual", triggerButton = null } = options;
    const validation = sectionName ? validateSettingsSection(sectionName) : validateAllSettings();
    const activeDraft = validation.draft;

    if (!validation.isValid) {
        const targetSection = sectionName
            || validation.results.find((result) => !result.isValid)?.sectionName
            || "profile";

        showSettingsMessage("Fix the highlighted fields before saving.", "error");
        setSaveStateText("Validation needs attention.");
        setSectionStatus(targetSection, "Needs attention", "error");
        return false;
    }

    setButtonLoading(triggerButton, true);

    window.setTimeout(() => {
        commitSettingsSave(sectionName, activeDraft, source);
        setButtonLoading(triggerButton, false);
    }, source === "auto" ? 450 : 700);

    return true;
}

function queueAutoSave(sectionName) {
    if (!autoSaveToggleInput?.checked) {
        return;
    }

    clearSettingsAutoSaveTimer();
    setSaveStateText("Auto-save pending...");

    settingsAutoSaveTimer = window.setTimeout(() => {
        saveSettings(sectionName, { source: "auto" });
    }, 1200);
}

function initializeSettingsPage() {
    if (!settingsForm) {
        return;
    }

    const settings = loadSettingsFromStorage();
    applySettings(settings);

    gymNameInput.value = settings.gymName;
    ownerNameInput.value = settings.ownerName;
    contactNumberInput.value = settings.contactNumber;
    gymAddressInput.value = settings.address;
    defaultMonthlyFeeInput.value = String(settings.defaultMonthlyFee);
    trainerFeeInput.value = settings.trainerFee === "" ? "" : String(settings.trainerFee);
    themeToggleInput.checked = settings.theme === "light";
    if (autoSaveToggleInput) {
        autoSaveToggleInput.checked = settings.autoSave !== false;
    }
    currencySelect.value = settings.currency;
    updateAutoSaveUI(settings.autoSave !== false);
    showSettingsMessage("No unsaved changes.", "neutral");
    setSaveStateText("Changes sync locally in this browser.");

    const interactiveInputs = [
        gymNameInput,
        ownerNameInput,
        contactNumberInput,
        gymAddressInput,
        defaultMonthlyFeeInput,
        trainerFeeInput,
        themeToggleInput,
        autoSaveToggleInput,
        currencySelect,
    ].filter(Boolean);

    getSettingsFieldElements().forEach((field) => {
        const control = field.querySelector("input, select");

        if (!control) {
            return;
        }

        syncFieldPresentation(control);

        control.addEventListener("focus", () => {
            field.classList.add("is-focused");
        });

        control.addEventListener("blur", () => {
            field.classList.remove("is-focused");
            syncFieldPresentation(control);

            const draft = getSettingsDraft();
            const validation = validateSettingsField(field.dataset.field, draft);
            setFieldState(control, validation.tone, validation.message);
        });
    });

    interactiveInputs.forEach((input) => {
        const sectionName = input.closest("[data-section]")?.dataset.section || null;
        const eventName = input.tagName === "SELECT" ? "change" : "input";

        input.addEventListener(eventName, () => {
            if (input === themeToggleInput) {
                applyTheme(themeToggleInput.checked ? "light" : "dark");
            }

            if (input === autoSaveToggleInput) {
                updateAutoSaveUI(autoSaveToggleInput.checked);
            }

            syncFieldPresentation(input);
            markSettingsDirty(sectionName);

            const draft = getSettingsDraft();
            const validation = validateSettingsField(input.id, draft);
            setFieldState(input, validation.tone, validation.message);

            if (sectionName) {
                queueAutoSave(sectionName);
            }
        });

        if (eventName !== "change") {
            input.addEventListener("change", () => {
                markSettingsDirty(sectionName);
                queueAutoSave(sectionName);
            });
        }
    });

    document.querySelectorAll("[data-save-section]").forEach((button) => {
        button.addEventListener("click", () => {
            clearSettingsAutoSaveTimer();
            saveSettings(button.dataset.saveSection || null, {
                source: "manual",
                triggerButton: button,
            });
        });
    });

    settingsForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearSettingsAutoSaveTimer();
        saveSettings(null, {
            source: "manual",
            triggerButton: saveAllButton,
        });
    });
}

function initializeDashboardPage() {
    if (!statValues.length) {
        return;
    }

    const analyticsClients = loadClientsFromStorage();
    const metrics = getDashboardMetrics(analyticsClients);

    dashboardData = createDashboardStore(metrics);
    renderDashboardStats(dashboardData);
    buildDashboardCharts(analyticsClients);
    window.updateDashboardData = updateDashboardData;
}

applySettings(loadSettingsFromStorage());
initializeLoginPage();

if (initializeProtectedPages()) {
    initializeDashboardPage();
    initializeClientsPage();
    initializePaymentsPage();
    initializeSettingsPage();
}

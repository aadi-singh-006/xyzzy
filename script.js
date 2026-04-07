import { auth, db } from "./firebase.js";
import { createMemberWithProfileImage } from "./dashboard.js";
import {
    safeAddDoc,
    safeDeleteDoc,
    safeSetDoc,
    safeUpdateDoc,
} from "./firebase-operations.js";
import {
    getFirebaseErrorMessage,
    hideLoading,
    initializeFeedback,
    showError,
    showLoading,
    showSuccess,
} from "./ui-feedback.js";
import {
    collection,
    doc,
    onSnapshot,
    query,
    serverTimestamp,
    Timestamp,
    where,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
    EmailAuthProvider,
    onAuthStateChanged,
    reauthenticateWithCredential,
    updateEmail,
    updatePassword,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const BILLING_CYCLE_DAYS = 30;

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
const clientNameError = document.getElementById("clientNameError");
const clientPhoneInput = document.getElementById("clientPhone");
const clientPhoneError = document.getElementById("clientPhoneError");
const clientTrainerInput = document.getElementById("clientTrainer");
const clientFeeInput = document.getElementById("clientFee");
const clientFeeError = document.getElementById("clientFeeError");
const clientPlanDurationInput = document.getElementById("clientPlanDuration");
const clientJoinDateInput = document.getElementById("clientJoinDate");
const profileImageInput = document.getElementById("profileImage");
const clientSearchInput = document.getElementById("clientSearchInput");
const clientFilterButtons = document.querySelectorAll("[data-filter]");
const membersFetchState = document.getElementById("membersFetchState");
const clientsTableBody = document.getElementById("clientsTableBody");
const clientsCardList = document.getElementById("clientsCardList");

const paymentHistoryModal = document.getElementById("paymentHistoryModal");
const closePaymentHistoryModalButton = document.getElementById("closePaymentHistoryModal");
const paymentHistoryForm = document.getElementById("paymentHistoryForm");
const paymentHistorySubmitButton = paymentHistoryForm?.querySelector('button[type="submit"]') || null;
const paymentDateInput = document.getElementById("paymentDate");
const paymentAmountInput = document.getElementById("paymentAmount");
const paymentMonthsInput = document.getElementById("paymentMonths");
const paymentTypeInput = document.getElementById("paymentType");
const paymentHistoryError = document.getElementById("paymentHistoryError");
const paymentHistoryList = document.getElementById("paymentHistoryList");
const paymentHistoryClientName = document.getElementById("paymentHistoryClientName");
const paymentHistorySummary = document.getElementById("paymentHistorySummary");
const exportPaymentHistoryButton = document.getElementById("exportPaymentHistoryButton");

const addPaymentButton = document.getElementById("addPaymentButton");
const paymentModal = document.getElementById("paymentModal");
const closePaymentModalButton = document.getElementById("closePaymentModal");
const cancelPaymentModalButton = document.getElementById("cancelPaymentModal");
const paymentForm = document.getElementById("paymentForm");
const paymentFormSubmitButton = paymentForm?.querySelector('button[type="submit"]') || null;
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
const paymentsTransactionFeed = document.getElementById("paymentsTransactionFeed");

const settingsForm = document.getElementById("settingsForm");
const settingsSubmitButton = settingsForm?.querySelector('button[type="submit"]') || null;
const gymNameInput = document.getElementById("gymName");
const ownerNameInput = document.getElementById("ownerName");
const contactNumberInput = document.getElementById("contactNumber");
const gymAddressInput = document.getElementById("gymAddress");
const defaultMonthlyFeeInput = document.getElementById("defaultMonthlyFee");
const trainerFeeInput = document.getElementById("trainerFee");
const themeToggleInput = document.getElementById("themeToggle");
const themeToggleLabel = document.getElementById("themeToggleLabel");
const currencySelect = document.getElementById("currencySelect");
const settingsMessage = document.getElementById("settingsMessage");
const adminEmailInput = document.getElementById("adminEmail");
const currentAdminPasswordInput = document.getElementById("currentAdminPassword");
const newAdminPasswordInput = document.getElementById("newAdminPassword");
const confirmAdminPasswordInput = document.getElementById("confirmAdminPassword");

const revenueChartCanvas = document.getElementById("revenueChart");
const statusChartCanvas = document.getElementById("statusChart");
const paymentsStatusChartCanvas = document.getElementById("paymentsStatusChart");
const statValues = document.querySelectorAll("[data-stat]");
const logoutButton = document.getElementById("logoutButton");
const appSidebar = document.getElementById("appSidebar");
const mobileMenuButton = document.getElementById("menuBtn") || document.getElementById("mobileMenuButton");
const sidebarBackdrop = document.getElementById("overlay") || document.getElementById("sidebarBackdrop");

const defaultSettings = {
    gymName: "ForgeFit Performance Club",
    ownerName: "Jordan Reed",
    contactNumber: "+91 98765 43210",
    address: "123 Fitness Avenue, Downtown",
    defaultMonthlyFee: 1500,
    trainerFee: 35,
    theme: "dark",
    currency: "INR",
};

let membersData = [];
let settingsData = { ...defaultSettings };
let editingClientId = null;
let activeClientFilter = "all";
let activePaymentFilter = "all";
let activeHistoryClientId = null;
let membersUnsubscribe = null;
let paymentsUnsubscribe = null;
let settingsUnsubscribe = null;
let protectedPagesBooted = false;
let dashboardRevenueChart = null;
let dashboardStatusChart = null;
let paymentsStatusChart = null;
let paymentsData = [];
let expirySyncInFlight = new Set();
let membersLoading = true;
let membersError = "";
let activeUserId = "";

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getTodayDateString() {
    return formatDate(new Date());
}

function parseDateInput(value) {
    return new Date(`${value}T00:00:00`);
}

function toDate(value) {
    if (!value) {
        return null;
    }

    if (value instanceof Date) {
        return value;
    }

    if (typeof value?.toDate === "function") {
        return value.toDate();
    }

    if (typeof value === "string") {
        return new Date(value.includes("T") ? value : `${value}T00:00:00`);
    }

    return null;
}

function toDateString(value, fallback = getTodayDateString()) {
    const date = toDate(value);

    if (!date || Number.isNaN(date.getTime())) {
        return fallback;
    }

    return formatDate(date);
}

function addDays(value, days) {
    const date = typeof value === "string" ? parseDateInput(value) : new Date(value);
    date.setDate(date.getDate() + days);
    return formatDate(date);
}

function getCurrencyFormatter() {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: settingsData.currency || defaultSettings.currency,
        maximumFractionDigits: 0,
    });
}

function formatCurrency(amount) {
    return getCurrencyFormatter().format(Number(amount) || 0);
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function escapeCsvValue(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function applyTheme(theme) {
    const nextTheme = theme === "light" ? "light" : "dark";
    document.body.classList.remove("light-theme", "dark-theme");
    document.body.classList.add(`${nextTheme}-theme`);
    document.documentElement.style.colorScheme = nextTheme;

    if (themeToggleInput) {
        themeToggleInput.checked = nextTheme === "light";
    }

    if (themeToggleLabel) {
        themeToggleLabel.textContent = nextTheme === "light" ? "Light Mode" : "Dark Mode";
    }
}

function normalizeMember(member) {
    const joinDate = toDateString(member.joinDate);
    const planDuration = Math.max(1, Number(member.planDuration) || BILLING_CYCLE_DAYS);
    const nextDueDate = toDateString(member.nextDueDate, addDays(joinDate, planDuration));
    const paymentDate = member.paymentDate ? toDateString(member.paymentDate, "") : "";
    const monthlyFee = Number(member.monthlyFee ?? member.fees) || settingsData.defaultMonthlyFee;
    const paymentAmount = Number(member.paymentAmount ?? member.outstandingBalance ?? member.monthlyFee ?? member.fees) || monthlyFee;
    const storedStatus = member.paymentStatus === "paid" ? "paid" : "due";
    const isOverdue = nextDueDate < getTodayDateString();
    const paymentStatus = isOverdue ? "due" : storedStatus;
    const storedSubscriptionState = ["Paused", "Left", "Inactive"].includes(member.subscriptionState)
        ? member.subscriptionState
        : "Active";
    const needsAutoInactive = isOverdue && storedSubscriptionState === "Active";
    const subscriptionState = needsAutoInactive
        ? "Inactive"
        : storedSubscriptionState;
    const isExpired = subscriptionState === "Inactive";

    return {
        id: member.id,
        name: member.name || "",
        phone: member.phone || member.email || "",
        trainer: member.trainer || member.plan || "",
        monthlyFee,
        paymentAmount,
        paymentDate,
        planDuration,
        joinDate,
        nextDueDate,
        paymentStatus,
        isExpired,
        needsAutoInactive,
        outstandingBalance: paymentStatus === "due"
            ? paymentAmount
            : 0,
        subscriptionState,
        imageUrl: member.imageUrl || "",
        userId: member.userId || "",
    };
}

function getMemberStatusLabel(member) {
    if (member.subscriptionState === "Inactive") {
        return "Expired";
    }

    return member.paymentStatus === "paid" ? "Paid" : "Due";
}

function getActiveMembers() {
    return membersData.filter((member) => !["Left", "Inactive"].includes(member.subscriptionState));
}

function getDashboardMetrics(members) {
    const paidClients = members.filter((member) => member.paymentStatus === "paid").length;
    const pendingClients = members.filter((member) => member.paymentStatus === "due").length;
    const monthlyRevenue = paymentsData.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

    return {
        totalClients: members.length,
        paidClients,
        pendingClients,
        monthlyRevenue,
    };
}

function normalizePaymentRecord(payment) {
    return {
        id: payment.id,
        memberId: payment.memberId,
        memberName: payment.memberName || "",
        memberPhone: payment.memberPhone || "",
        amount: Number(payment.amount) || 0,
        date: toDateString(payment.date),
        paymentType: payment.paymentType || "membership",
        monthsCovered: Math.max(1, Number(payment.monthsCovered) || 1),
        source: "payment",
        status: "paid",
    };
}

function getDuePaymentRecords() {
    return membersData
        .filter((member) => ["Active", "Inactive"].includes(member.subscriptionState) && member.paymentStatus === "due")
        .map((member) => ({
            id: `due-${member.id}`,
            memberId: member.id,
            memberName: member.name,
            memberPhone: member.phone,
            amount: Number(member.paymentAmount || member.monthlyFee) || 0,
            date: member.nextDueDate,
            paymentType: "membership",
            monthsCovered: 1,
            source: "member-due",
            status: "due",
        }));
}

async function syncExpiredMembers() {
    if (!auth.currentUser) {
        return;
    }

    const expiredMembers = membersData.filter((member) => (
        member.needsAutoInactive
        && !expirySyncInFlight.has(member.id)
    ));

    expiredMembers.forEach((member) => {
        expirySyncInFlight.add(member.id);

        void (async () => {
            try {
                await safeUpdateDoc(doc(db, "members", member.id), {
                    subscriptionState: "Inactive",
                    paymentStatus: "due",
                    outstandingBalance: Number(member.paymentAmount) || Number(member.monthlyFee) || 0,
                    updatedAt: serverTimestamp(),
                }, `Failed to sync expired membership for ${member.name}.`);
            } catch (error) {
                showError(error.message || `Failed to sync expired membership for ${member.name}.`);
            } finally {
                expirySyncInFlight.delete(member.id);
            }
        })();
    });
}

function getPaymentsFromMembers() {
    return [
        ...paymentsData.map((payment) => normalizePaymentRecord(payment)),
        ...getDuePaymentRecords(),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
}

function setClientFormMessage(message, tone = "error") {
    if (!clientFormError) {
        return;
    }

    clientFormError.textContent = message;
    clientFormError.classList.toggle("is-success", tone === "success");
}

function setFormStatusMessage(element, message, tone = "error") {
    if (!element) {
        return;
    }

    element.textContent = message;
    element.classList.toggle("is-success", tone === "success");
}

function setFieldError(input, errorElement, message) {
    if (!input || !errorElement) {
        return;
    }

    input.closest(".input-group")?.classList.toggle("is-invalid", Boolean(message));
    errorElement.textContent = message;
}

function clearClientFieldErrors() {
    setFieldError(clientNameInput, clientNameError, "");
    setFieldError(clientPhoneInput, clientPhoneError, "");
    setFieldError(clientFeeInput, clientFeeError, "");
}

function validateClientFormFields() {
    const name = clientNameInput.value.trim();
    const phone = clientPhoneInput.value.trim();
    const feeText = clientFeeInput.value.trim();
    const digitsOnlyPhone = phone.replace(/\D/g, "");
    const monthlyFee = Number(feeText);

    let isValid = true;

    if (!name) {
        setFieldError(clientNameInput, clientNameError, "Name is required.");
        isValid = false;
    } else {
        setFieldError(clientNameInput, clientNameError, "");
    }

    if (digitsOnlyPhone.length !== 10) {
        setFieldError(clientPhoneInput, clientPhoneError, "Enter a valid 10-digit phone number.");
        isValid = false;
    } else {
        setFieldError(clientPhoneInput, clientPhoneError, "");
    }

    if (!feeText || !Number.isFinite(monthlyFee) || monthlyFee <= 0) {
        setFieldError(clientFeeInput, clientFeeError, "Fee must be a positive number.");
        isValid = false;
    } else {
        setFieldError(clientFeeInput, clientFeeError, "");
    }

    return {
        isValid,
        name,
        phone: digitsOnlyPhone,
        monthlyFee,
    };
}

function setSettingsMessage(message, tone = "neutral") {
    if (!settingsMessage) {
        return;
    }

    settingsMessage.textContent = message;
    settingsMessage.classList.remove("is-success", "is-error");

    if (tone === "success") {
        settingsMessage.classList.add("is-success");
    }

    if (tone === "error") {
        settingsMessage.classList.add("is-error");
    }
}

function resetProtectedPageState() {
    if (membersUnsubscribe) {
        membersUnsubscribe();
        membersUnsubscribe = null;
    }

    if (paymentsUnsubscribe) {
        paymentsUnsubscribe();
        paymentsUnsubscribe = null;
    }

    if (settingsUnsubscribe) {
        settingsUnsubscribe();
        settingsUnsubscribe = null;
    }

    activeUserId = "";
    membersData = [];
    paymentsData = [];
    expirySyncInFlight = new Set();
    membersLoading = false;
    membersError = "";
    editingClientId = null;
    activeHistoryClientId = null;
    renderMembers([]);
    fillSettingsForm();
}

function renderMembersFetchState() {
    if (!membersFetchState) {
        return;
    }

    const isVisible = membersLoading || Boolean(membersError);
    membersFetchState.classList.toggle("is-visible", isVisible);
    membersFetchState.classList.toggle("is-loading", membersLoading);
    membersFetchState.classList.toggle("is-error", Boolean(membersError));
    membersFetchState.textContent = membersLoading
        ? "Loading members from Firebase..."
        : membersError;
}

function setButtonLoading(button, isLoading) {
    if (!button) {
        return;
    }

    button.disabled = isLoading;
    button.classList.toggle("is-loading", isLoading);
}

async function runFirebaseAction(action, options = {}) {
    const {
        loadingMessage = "Saving changes...",
        successMessage = "",
        errorMessage = "Something went wrong. Please try again.",
        onError,
    } = options;

    showLoading(loadingMessage);

    try {
        const result = await action();

        if (successMessage) {
            showSuccess(successMessage);
        }

        return result ?? true;
    } catch (error) {
        console.error(error);
        const message = error?.message || getFirebaseErrorMessage(error, errorMessage);
        onError?.(message, error);
        showError(message);
        return null;
    } finally {
        hideLoading();
    }
}

function animateValue(element, endValue, format, duration = 800) {
    const startValue = Number(element.dataset.value || 0);
    const startTime = performance.now();

    function update(currentTime) {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const value = startValue + ((endValue - startValue) * progress);
        element.textContent = format === "currency"
            ? formatCurrency(Math.round(value))
            : Math.round(value).toLocaleString();

        if (progress < 1) {
            window.requestAnimationFrame(update);
        }
    }

    element.dataset.value = String(endValue);
    window.requestAnimationFrame(update);
}

function renderDashboardStats(metrics) {
    statValues.forEach((element) => {
        const key = element.dataset.stat;
        const format = element.dataset.format || "number";
        animateValue(element, Number(metrics[key] || 0), format);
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

function destroyPaymentsChart() {
    if (paymentsStatusChart) {
        paymentsStatusChart.destroy();
        paymentsStatusChart = null;
    }
}

function buildDashboardCharts(members) {
    if (typeof Chart === "undefined") {
        return;
    }

    destroyDashboardCharts();

    if (revenueChartCanvas) {
        dashboardRevenueChart = new Chart(revenueChartCanvas, {
            type: "bar",
            data: {
                labels: members.map((member) => member.name),
                datasets: [{
                    label: "Revenue",
                    data: members.map((member) => (
                        paymentsData
                            .filter((payment) => payment.memberId === member.id)
                            .reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
                    )),
                    backgroundColor: "rgba(116, 255, 92, 0.7)",
                    borderColor: "rgba(116, 255, 92, 1)",
                    borderWidth: 1,
                    borderRadius: 10,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
            },
        });
    }

    if (statusChartCanvas) {
        const metrics = getDashboardMetrics(members);
        dashboardStatusChart = new Chart(statusChartCanvas, {
            type: "doughnut",
            data: {
                labels: ["Paid", "Due"],
                datasets: [{
                    data: [metrics.paidClients, metrics.pendingClients],
                    backgroundColor: ["rgba(137, 255, 120, 0.85)", "rgba(255, 102, 102, 0.82)"],
                    borderWidth: 1,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "62%",
                plugins: {
                    legend: {
                        labels: {
                            color: "#f4f8f5",
                        },
                    },
                },
            },
        });
    }
}

function buildPaymentsChart(payments) {
    if (!paymentsStatusChartCanvas || typeof Chart === "undefined") {
        return;
    }

    destroyPaymentsChart();

    const paidCount = payments.filter((payment) => payment.status === "Paid").length;
    const unpaidCount = payments.filter((payment) => payment.status !== "Paid").length;

    paymentsStatusChart = new Chart(paymentsStatusChartCanvas, {
        type: "doughnut",
        data: {
            labels: ["Paid", "Due"],
            datasets: [{
                data: [paidCount, unpaidCount],
                backgroundColor: ["rgba(137, 255, 120, 0.85)", "rgba(255, 209, 102, 0.82)"],
                borderWidth: 1,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "62%",
            plugins: {
                legend: {
                    labels: {
                        color: "#f4f8f5",
                    },
                },
            },
        },
    });
}

function renderDashboard() {
    if (!statValues.length) {
        return;
    }

    const activeMembers = getActiveMembers();
    renderDashboardStats(getDashboardMetrics(activeMembers));
    buildDashboardCharts(activeMembers);
}

function renderMembers(members) {
    membersData = members.map((member) => normalizeMember(member));
    void syncExpiredMembers();
    renderDashboard();
    renderClients();
    renderPaymentHistory();
    renderPayments();
    populatePaymentClientOptions();
}

function renderClients() {
    if (!clientsTableBody || !clientsCardList) {
        return;
    }

    renderMembersFetchState();

    if (membersLoading) {
        const loadingMarkup = '<div class="empty-state">Loading members...</div>';
        clientsTableBody.innerHTML = `<tr><td colspan="6">${loadingMarkup}</td></tr>`;
        clientsCardList.innerHTML = loadingMarkup;
        return;
    }

    if (membersError) {
        const errorMarkup = `<div class="empty-state">${escapeHtml(membersError)}</div>`;
        clientsTableBody.innerHTML = `<tr><td colspan="6">${errorMarkup}</td></tr>`;
        clientsCardList.innerHTML = errorMarkup;
        return;
    }

    const query = clientSearchInput?.value.trim().toLowerCase() || "";
    const visibleMembers = membersData.filter((member) => {
        const matchesSearch = !query
            || member.name.toLowerCase().includes(query)
            || member.phone.toLowerCase().includes(query);
        const matchesFilter = activeClientFilter === "all" || member.paymentStatus === activeClientFilter;
        return matchesSearch && matchesFilter;
    });

    clientsTableBody.innerHTML = "";
    clientsCardList.innerHTML = "";

    if (!visibleMembers.length) {
        const emptyMarkup = '<div class="empty-state">No clients match the current search or payment filter.</div>';
        clientsCardList.innerHTML = emptyMarkup;
        clientsTableBody.innerHTML = `<tr><td colspan="6">${emptyMarkup}</td></tr>`;
        return;
    }

    visibleMembers.forEach((member) => {
        const statusClass = member.subscriptionState === "Inactive"
            ? "inactive"
            : member.paymentStatus.toLowerCase();
        const showPayButton = member.paymentStatus === "due";
        const membershipLabel = member.subscriptionState === "Active" ? "Pause Member" : "Resume Member";

        const row = document.createElement("tr");
        row.classList.toggle("member-due", member.paymentStatus === "due" || member.subscriptionState === "Inactive");
        row.innerHTML = `
            <td>
                <div class="client-name">
                    <strong>${escapeHtml(member.name)}</strong>
                    <span class="client-subtext">Joined ${escapeHtml(member.joinDate)} • ${escapeHtml(member.subscriptionState)}</span>
                </div>
            </td>
            <td>${escapeHtml(member.phone)}</td>
            <td>${escapeHtml(member.trainer)}</td>
            <td>
                <div class="client-fee-meta">
                    <span class="fee-value">${formatCurrency(member.monthlyFee)}</span>
                    <span class="client-subtext">Current ${formatCurrency(member.paymentAmount)} • Next ${escapeHtml(member.nextDueDate)}</span>
                </div>
            </td>
            <td><span class="status-pill ${statusClass}">${escapeHtml(getMemberStatusLabel(member))}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-button" type="button" data-action="history" data-id="${member.id}">History</button>
                    ${showPayButton ? `<button class="action-button status-button ${statusClass}" type="button" data-action="mark-paid" data-id="${member.id}">Mark as Paid</button>` : ""}
                    <button class="action-button" type="button" data-action="toggle-membership" data-id="${member.id}">${membershipLabel}</button>
                    <button class="action-button" type="button" data-action="increase-fee" data-id="${member.id}">+ Fee</button>
                    <button class="action-button" type="button" data-action="decrease-fee" data-id="${member.id}">- Fee</button>
                    <button class="action-button" type="button" data-action="add-months" data-id="${member.id}">+ Months</button>
                    <button class="action-button edit-button" type="button" data-action="edit" data-id="${member.id}">Edit</button>
                    <button class="action-button delete-button" type="button" data-action="delete" data-id="${member.id}">Delete</button>
                </div>
            </td>
        `;
        clientsTableBody.appendChild(row);

        const card = document.createElement("article");
        card.className = "client-card";
        card.classList.toggle("member-due", member.paymentStatus === "due" || member.subscriptionState === "Inactive");
        card.innerHTML = `
            <div class="client-card-header">
                <div class="client-name">
                    <strong>${escapeHtml(member.name)}</strong>
                    <span class="client-subtext">${escapeHtml(member.phone)} • Joined ${escapeHtml(member.joinDate)} • ${escapeHtml(member.subscriptionState)}</span>
                </div>
                <span class="status-pill ${statusClass}">${escapeHtml(getMemberStatusLabel(member))}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Trainer</span>
                <span class="client-card-value">${escapeHtml(member.trainer)}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Monthly Fee</span>
                <span class="client-card-value fee-value">${formatCurrency(member.monthlyFee)}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Payment Amount</span>
                <span class="client-card-value">${formatCurrency(member.paymentAmount)}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Next Due Date</span>
                <span class="client-card-value">${escapeHtml(member.nextDueDate)}</span>
            </div>
            <div class="client-card-row">
                <span class="client-card-label">Membership</span>
                <span class="client-card-value">${escapeHtml(member.subscriptionState)}</span>
            </div>
            <div class="client-card-actions action-buttons">
                <button class="action-button" type="button" data-action="history" data-id="${member.id}">History</button>
                ${showPayButton ? `<button class="action-button status-button ${statusClass}" type="button" data-action="mark-paid" data-id="${member.id}">Mark as Paid</button>` : ""}
                <button class="action-button" type="button" data-action="toggle-membership" data-id="${member.id}">${membershipLabel}</button>
                <button class="action-button" type="button" data-action="increase-fee" data-id="${member.id}">+ Fee</button>
                <button class="action-button" type="button" data-action="decrease-fee" data-id="${member.id}">- Fee</button>
                <button class="action-button" type="button" data-action="add-months" data-id="${member.id}">+ Months</button>
                <button class="action-button edit-button" type="button" data-action="edit" data-id="${member.id}">Edit</button>
                <button class="action-button delete-button" type="button" data-action="delete" data-id="${member.id}">Delete</button>
            </div>
        `;
        clientsCardList.appendChild(card);
    });
}

function renderPaymentHistory() {
    if (!paymentHistoryList || !paymentHistoryClientName) {
        return;
    }

    const member = membersData.find((item) => item.id === activeHistoryClientId);

    if (!member) {
        paymentHistoryClientName.textContent = "Client";
        paymentHistoryList.innerHTML = "";
        if (paymentHistorySummary) {
            paymentHistorySummary.innerHTML = "";
        }
        return;
    }

    paymentHistoryClientName.textContent = member.name;
    paymentHistoryList.innerHTML = "";

    if (paymentHistorySummary) {
        paymentHistorySummary.innerHTML = `
            <div class="payment-history-summary-item"><span>Phone</span><strong>${escapeHtml(member.phone)}</strong></div>
            <div class="payment-history-summary-item"><span>Joined</span><strong>${escapeHtml(member.joinDate)}</strong></div>
            <div class="payment-history-summary-item"><span>Next Due Date</span><strong>${escapeHtml(member.nextDueDate)}</strong></div>
            <div class="payment-history-summary-item"><span>Membership</span><strong>${escapeHtml(member.subscriptionState)}</strong></div>
            <div class="payment-history-summary-item"><span>Status</span><strong>${escapeHtml(getMemberStatusLabel(member))}</strong></div>
        `;
    }

    const memberPayments = paymentsData
        .filter((payment) => payment.memberId === member.id)
        .map((payment) => normalizePaymentRecord(payment));

    if (!memberPayments.length) {
        paymentHistoryList.innerHTML = '<div class="payment-history-empty">No payment history yet. Add the first payment record for this client.</div>';
        return;
    }

    memberPayments
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach((entry) => {
            const item = document.createElement("article");
            item.className = "payment-history-item";
            item.innerHTML = `
                <div class="payment-history-item-top">
                    <strong>${formatCurrency(entry.amount)}</strong>
                    <span class="payment-history-type">paid</span>
                </div>
                <div class="payment-history-item-meta">
                    <span class="payment-history-date">${escapeHtml(entry.date)}</span>
                    <span class="payment-history-date">${escapeHtml(member.name)} • ${escapeHtml(member.phone)}</span>
                </div>
            `;
            paymentHistoryList.appendChild(item);
        });
}

function getPaymentDisplayStatus(payment) {
    return payment.status === "paid" ? "Paid" : "Due";
}

function getPaymentStatusClass(payment) {
    return getPaymentDisplayStatus(payment).toLowerCase();
}

function renderPayments() {
    if (!paymentsTableBody || !paymentsCardList) {
        return;
    }

    const payments = getPaymentsFromMembers();
    const visiblePayments = payments.filter((payment) => (
        activePaymentFilter === "all" || getPaymentDisplayStatus(payment) === activePaymentFilter
    ));

    paymentsTableBody.innerHTML = "";
    paymentsCardList.innerHTML = "";

    if (paymentsMonthlyRevenue && paymentsPendingCount) {
        const monthlyRevenue = payments
            .filter((payment) => payment.status === "paid")
            .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
        const pendingCount = payments.filter((payment) => payment.status !== "paid").length;

        paymentsMonthlyRevenue.textContent = formatCurrency(monthlyRevenue);
        paymentsPendingCount.textContent = pendingCount.toLocaleString();
    }

    if (paymentsTransactionFeed) {
        paymentsTransactionFeed.innerHTML = payments.length
            ? ""
            : '<div class="payment-history-empty">No transactions recorded yet.</div>';

        payments.forEach((payment) => {
            const statusClass = getPaymentStatusClass(payment);
            const transaction = document.createElement("article");
            transaction.className = `transaction-item ${statusClass}`;
            transaction.innerHTML = `
                <div class="transaction-item-main">
                    <div>
                        <strong>${escapeHtml(payment.memberName)}</strong>
                        <p>${escapeHtml(payment.memberPhone)} • ${escapeHtml(payment.paymentType)} • ${payment.monthsCovered} month${payment.monthsCovered > 1 ? "s" : ""}</p>
                    </div>
                    <div class="transaction-item-amount">
                        <strong>${formatCurrency(payment.amount)}</strong>
                        <span class="status-pill ${statusClass}">${escapeHtml(getPaymentDisplayStatus(payment))}</span>
                    </div>
                </div>
                <div class="transaction-item-meta">
                    <span>${escapeHtml(payment.date)}</span>
                    <span>${payment.status === "paid" ? "Paid" : "Due"} ${escapeHtml(payment.date)}</span>
                </div>
            `;
            paymentsTransactionFeed.appendChild(transaction);
        });
    }

    if (!visiblePayments.length) {
        const emptyMarkup = '<div class="empty-state">No payment records match the selected filter.</div>';
        paymentsCardList.innerHTML = emptyMarkup;
        paymentsTableBody.innerHTML = `<tr><td colspan="6">${emptyMarkup}</td></tr>`;
        buildPaymentsChart(payments);
        return;
    }

    visiblePayments.forEach((payment) => {
        const statusClass = getPaymentStatusClass(payment);
        const displayStatus = getPaymentDisplayStatus(payment);
        const showPayButton = payment.status === "due";

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
                <div class="client-name">
                    <strong>${escapeHtml(payment.memberName)}</strong>
                    <span class="client-subtext">Billing record</span>
                </div>
            </td>
            <td>${escapeHtml(payment.memberPhone)}</td>
            <td><span class="fee-value">${formatCurrency(payment.amount)}</span></td>
            <td>${escapeHtml(payment.date)}</td>
            <td><span class="status-pill ${statusClass}">${escapeHtml(displayStatus)}</span></td>
            <td>
                <div class="action-buttons">
                    ${showPayButton ? `<button class="action-button status-button ${statusClass}" type="button" data-payment-action="mark-paid" data-id="${payment.id}">Mark as Paid</button>` : ""}
                    ${payment.source === "payment" ? `<button class="action-button delete-button" type="button" data-payment-action="delete" data-id="${payment.id}">Delete</button>` : ""}
                </div>
            </td>
        `;
        paymentsTableBody.appendChild(row);

        const card = document.createElement("article");
        card.className = "payment-card";
        card.innerHTML = `
            <div class="payment-card-header">
                <div class="client-name">
                    <strong>${escapeHtml(payment.memberName)}</strong>
                    <span class="client-subtext">${escapeHtml(payment.memberPhone)}</span>
                </div>
                <span class="status-pill ${statusClass}">${escapeHtml(displayStatus)}</span>
            </div>
            <div class="payment-card-row">
                <span class="client-card-label">Amount</span>
                <span class="client-card-value fee-value">${formatCurrency(payment.amount)}</span>
            </div>
            <div class="payment-card-row">
                <span class="client-card-label">Due Date</span>
                <span class="client-card-value">${escapeHtml(payment.date)}</span>
            </div>
            <div class="payment-card-actions action-buttons">
                ${showPayButton ? `<button class="action-button status-button ${statusClass}" type="button" data-payment-action="mark-paid" data-id="${payment.id}">Mark as Paid</button>` : ""}
                ${payment.source === "payment" ? `<button class="action-button delete-button" type="button" data-payment-action="delete" data-id="${payment.id}">Delete</button>` : ""}
            </div>
        `;
        paymentsCardList.appendChild(card);
    });

    buildPaymentsChart(payments);
}

function populatePaymentClientOptions(selectedMemberId = "") {
    if (!paymentClientSelect) {
        return;
    }

    paymentClientSelect.innerHTML = '<option value="">Select a client</option>';

    [...membersData]
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((member) => {
            const option = document.createElement("option");
            option.value = member.id;
            option.textContent = `${member.name} • ${member.phone}`;
            option.selected = member.id === selectedMemberId;
            paymentClientSelect.appendChild(option);
        });
}

function openClientModal(member = null) {
    if (!clientModal || !clientForm) {
        return;
    }

    editingClientId = member ? member.id : null;
    clientModalTitle.textContent = member ? "Edit Client" : "Add Client";
    clientFormSubmitButton.textContent = member ? "Update Client" : "Create Client";
    clientNameInput.value = member?.name || "";
    clientPhoneInput.value = member?.phone || "";
    clientTrainerInput.value = member?.trainer || "";
    clientFeeInput.value = member ? String(member.monthlyFee) : String(settingsData.defaultMonthlyFee);
    if (clientPlanDurationInput) {
        clientPlanDurationInput.value = member ? String(member.planDuration) : String(BILLING_CYCLE_DAYS);
    }
    clientJoinDateInput.value = member?.joinDate || getTodayDateString();
    clearClientFieldErrors();
    setClientFormMessage("");
    clientModal.classList.add("is-open");
    clientModal.setAttribute("aria-hidden", "false");
}

function closeClientModal() {
    if (!clientModal || !clientForm) {
        return;
    }

    editingClientId = null;
    clientForm.reset();
    if (clientPlanDurationInput) {
        clientPlanDurationInput.value = String(BILLING_CYCLE_DAYS);
    }
    clientJoinDateInput.value = getTodayDateString();
    clearClientFieldErrors();
    clientModalTitle.textContent = "Add Client";
    clientFormSubmitButton.textContent = "Create Client";
    setClientFormMessage("");
    clientModal.classList.remove("is-open");
    clientModal.setAttribute("aria-hidden", "true");
}

function openPaymentHistoryModal(member) {
    if (!paymentHistoryModal || !paymentHistoryForm) {
        return;
    }

    activeHistoryClientId = member.id;
    paymentHistoryForm.reset();
    paymentDateInput.value = getTodayDateString();
    paymentAmountInput.value = String(member.monthlyFee);
    if (paymentMonthsInput) {
        paymentMonthsInput.value = "1";
    }
    paymentHistoryError.textContent = "";
    paymentHistoryModal.classList.add("is-open");
    paymentHistoryModal.setAttribute("aria-hidden", "false");
    renderPaymentHistory();
}

function closePaymentHistoryModal() {
    if (!paymentHistoryModal || !paymentHistoryForm) {
        return;
    }

    activeHistoryClientId = null;
    paymentHistoryForm.reset();
    paymentHistoryError.textContent = "";
    paymentHistoryModal.classList.remove("is-open");
    paymentHistoryModal.setAttribute("aria-hidden", "true");
}

function openPaymentModal() {
    if (!paymentModal || !paymentForm) {
        return;
    }

    paymentForm.reset();
    paymentDueDateInput.value = getTodayDateString();
    paymentRecordStatusInput.value = "due";
    paymentFormError.textContent = "";
    populatePaymentClientOptions();
    paymentModal.classList.add("is-open");
    paymentModal.setAttribute("aria-hidden", "false");
}

function closePaymentModal() {
    if (!paymentModal || !paymentForm) {
        return;
    }

    paymentForm.reset();
    paymentFormError.textContent = "";
    paymentModal.classList.remove("is-open");
    paymentModal.setAttribute("aria-hidden", "true");
}

async function saveMemberPayment(member, details) {
    if (!auth.currentUser) {
        throw new Error("You must be logged in to update payments.");
    }

    const amount = Number(details.amount) || Number(member.paymentAmount) || Number(member.monthlyFee) || 0;
    const paidAt = details.paymentDate ? toDate(details.paymentDate) || new Date() : new Date();
    const planDuration = Math.max(1, Number(details.planDuration ?? member.planDuration) || BILLING_CYCLE_DAYS);
    const monthsCovered = Math.max(1, Number(details.monthsCovered) || Math.round(planDuration / Math.max(1, Number(member.planDuration) || BILLING_CYCLE_DAYS)));
    const paymentType = details.paymentType || "membership";
    const nextDueDate = new Date(paidAt);
    nextDueDate.setDate(nextDueDate.getDate() + planDuration);

    await safeUpdateDoc(doc(db, "members", member.id), {
        paymentAmount: amount,
        paymentDate: Timestamp.fromDate(paidAt),
        planDuration,
        nextDueDate: Timestamp.fromDate(nextDueDate),
        paymentStatus: "paid",
        outstandingBalance: 0,
        subscriptionState: "Active",
        updatedAt: serverTimestamp(),
    }, `Failed to update payment status for ${member.name}.`);

    await safeAddDoc(collection(db, "payments"), {
        memberId: member.id,
        memberName: member.name,
        memberPhone: member.phone,
        amount,
        date: Timestamp.fromDate(paidAt),
        paymentType,
        monthsCovered,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
    }, `Failed to save payment record for ${member.name}.`);
}

async function markMemberDue(member, amount, dueDate) {
    if (!auth.currentUser) {
        throw new Error("You must be logged in to update payments.");
    }

    const nextDueDate = toDate(dueDate) || toDate(member.nextDueDate) || new Date();

    await safeUpdateDoc(doc(db, "members", member.id), {
        paymentAmount: Number(amount) || Number(member.monthlyFee) || 0,
        paymentStatus: "due",
        outstandingBalance: Number(amount) || Number(member.monthlyFee) || 0,
        nextDueDate: Timestamp.fromDate(nextDueDate),
        subscriptionState: nextDueDate < new Date() ? "Inactive" : "Active",
        updatedAt: serverTimestamp(),
    }, `Failed to mark ${member.name} as due.`);
}

async function handleClientSubmit(event) {
    event.preventDefault();

    const validation = validateClientFormFields();
    const name = validation.name;
    const phone = validation.phone;
    const trainer = clientTrainerInput.value.trim();
    const monthlyFee = validation.monthlyFee;
    const planDuration = Math.max(1, Number(clientPlanDurationInput?.value.trim() || BILLING_CYCLE_DAYS));
    const joinDate = clientJoinDateInput.value || getTodayDateString();
    const profileImageFile = profileImageInput?.files?.[0] || null;

    if (!validation.isValid) {
        setClientFormMessage("Fix the highlighted fields before submitting.");
        return;
    }

    setButtonLoading(clientFormSubmitButton, true);
    setClientFormMessage("");
    const successMessage = editingClientId
        ? "Client updated successfully."
        : "Member added successfully.";
    const loadingMessage = editingClientId
        ? "Updating client..."
        : "Saving client...";

    const result = await runFirebaseAction(async () => {
        if (editingClientId) {
            await safeUpdateDoc(doc(db, "members", editingClientId), {
                name,
                phone,
                trainer,
                monthlyFee,
                paymentAmount: monthlyFee,
                planDuration,
                joinDate,
                updatedAt: serverTimestamp(),
            }, "Failed to update client details. Check your internet and try again.");

            return { uploadWarning: "" };
        }

        return createMemberWithProfileImage({
            name,
            phone,
            trainer,
            email: phone,
            plan: trainer,
            monthlyFee,
            fees: monthlyFee,
            joinDate,
            paymentAmount: monthlyFee,
            planDuration,
            nextDueDate: Timestamp.fromDate(parseDateInput(addDays(joinDate, planDuration))),
            paymentStatus: "due",
            outstandingBalance: monthlyFee,
            subscriptionState: "Active",
        }, profileImageFile);
    }, {
        loadingMessage,
        successMessage,
        errorMessage: "Unable to save the member right now.",
        onError: (message) => {
            setClientFormMessage(message);
        },
    });

    if (result) {
        setClientFormMessage(
            result.uploadWarning
                ? `${successMessage} ${result.uploadWarning}`
                : successMessage,
            "success"
        );
        window.setTimeout(closeClientModal, 600);
    }

    setButtonLoading(clientFormSubmitButton, false);
}

async function handleClientAction(event) {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) {
        return;
    }

    const member = membersData.find((item) => item.id === actionButton.dataset.id);

    if (!member) {
        return;
    }

    if (actionButton.dataset.action === "edit") {
        openClientModal(member);
        return;
    }

    if (actionButton.dataset.action === "history") {
        openPaymentHistoryModal(member);
        return;
    }

    if (actionButton.dataset.action === "mark-paid") {
        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => saveMemberPayment(member, {
            amount: member.paymentAmount || member.monthlyFee,
            paymentDate: new Date(),
            planDuration: member.planDuration,
        }), {
            loadingMessage: "Recording payment...",
            successMessage: `Payment recorded for ${member.name}.`,
            errorMessage: `Failed to record payment for ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
        return;
    }

    if (actionButton.dataset.action === "toggle-membership") {
        const nextState = member.subscriptionState === "Active" ? "Paused" : "Active";
        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => safeUpdateDoc(doc(db, "members", member.id), {
            subscriptionState: nextState,
            updatedAt: serverTimestamp(),
        }, `Failed to update membership status for ${member.name}.`), {
            loadingMessage: "Updating membership...",
            successMessage: `${member.name} is now ${nextState}.`,
            errorMessage: `Failed to update membership status for ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
        return;
    }

    if (actionButton.dataset.action === "increase-fee" || actionButton.dataset.action === "decrease-fee") {
        const entered = window.prompt(
            `Enter the amount to ${actionButton.dataset.action === "increase-fee" ? "add to" : "subtract from"} ${member.name}'s monthly fee.`,
            "0"
        );
        const adjustment = Number(entered);

        if (!entered || !Number.isFinite(adjustment) || adjustment <= 0) {
            return;
        }

        const nextFee = actionButton.dataset.action === "increase-fee"
            ? member.monthlyFee + adjustment
            : Math.max(1, member.monthlyFee - adjustment);

        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => safeUpdateDoc(doc(db, "members", member.id), {
            monthlyFee: nextFee,
            paymentAmount: nextFee,
            outstandingBalance: member.paymentStatus === "due" ? nextFee : 0,
            updatedAt: serverTimestamp(),
        }, `Failed to update the fee for ${member.name}.`), {
            loadingMessage: "Updating monthly fee...",
            successMessage: `Monthly fee updated for ${member.name}.`,
            errorMessage: `Failed to update the fee for ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
        return;
    }

    if (actionButton.dataset.action === "add-months") {
        const enteredMonths = window.prompt(`How many future months do you want to add for ${member.name}?`, "1");
        const months = Number(enteredMonths);

        if (!enteredMonths || !Number.isInteger(months) || months <= 0) {
            return;
        }

        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => saveMemberPayment(member, {
            amount: member.monthlyFee * months,
            paymentDate: new Date(),
            planDuration: member.planDuration * months,
        }), {
            loadingMessage: "Extending membership...",
            successMessage: `${months} month${months > 1 ? "s" : ""} added for ${member.name}.`,
            errorMessage: `Failed to extend membership for ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
        return;
    }

    if (actionButton.dataset.action === "delete") {
        if (!window.confirm(`Delete ${member.name}? This action cannot be undone.`)) {
            return;
        }

        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => safeDeleteDoc(
            doc(db, "members", member.id),
            `Failed to delete ${member.name}.`
        ), {
            loadingMessage: "Deleting client...",
            successMessage: `${member.name} was deleted.`,
            errorMessage: `Failed to delete ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
    }
}

async function handlePaymentHistorySubmit(event) {
    event.preventDefault();

    const member = membersData.find((item) => item.id === activeHistoryClientId);
    const paymentDate = paymentDateInput.value.trim();
    const amount = Number(paymentAmountInput.value.trim());
    const monthsCovered = Math.max(1, Number(paymentMonthsInput?.value || 1));
    const planDuration = monthsCovered * member.planDuration;
    const paymentType = paymentTypeInput?.value || "membership";

    if (!member || !paymentDate || !amount) {
        paymentHistoryError.textContent = "Fill in all payment details before saving.";
        return;
    }

    setButtonLoading(paymentHistorySubmitButton, true);

    const result = await runFirebaseAction(() => saveMemberPayment(member, {
        amount,
        paymentDate,
        planDuration,
        monthsCovered,
        paymentType,
    }), {
        loadingMessage: "Saving payment history...",
        successMessage: `Payment saved for ${member.name}.`,
        errorMessage: `Failed to save payment for ${member.name}.`,
        onError: (message) => {
            setFormStatusMessage(paymentHistoryError, message);
        },
    });

    if (!result) {
        setButtonLoading(paymentHistorySubmitButton, false);
        return;
    }

    paymentHistoryForm.reset();
    paymentDateInput.value = getTodayDateString();
    paymentAmountInput.value = String(member.monthlyFee);
    if (paymentMonthsInput) {
        paymentMonthsInput.value = "1";
    }

    setFormStatusMessage(paymentHistoryError, "Payment saved successfully.", "success");
    setButtonLoading(paymentHistorySubmitButton, false);
}

async function handlePaymentSubmit(event) {
    event.preventDefault();

    const member = membersData.find((item) => item.id === paymentClientSelect.value);
    const amount = Number(paymentRecordAmountInput.value.trim());
    const dueDate = paymentDueDateInput.value.trim();
    const status = paymentRecordStatusInput.value;

    if (!member || !amount || !dueDate || !status) {
        paymentFormError.textContent = "Select a client and fill in every payment field.";
        return;
    }

    setButtonLoading(paymentFormSubmitButton, true);

    if (status === "paid") {
        const result = await runFirebaseAction(() => saveMemberPayment(member, {
            amount,
            paymentDate: dueDate,
            planDuration: member.planDuration,
            paymentType: "manual",
        }), {
            loadingMessage: "Saving payment...",
            successMessage: `Payment saved for ${member.name}.`,
            errorMessage: `Failed to save payment for ${member.name}.`,
            onError: (message) => {
                setFormStatusMessage(paymentFormError, message);
            },
        });

        if (!result) {
            setButtonLoading(paymentFormSubmitButton, false);
            return;
        }
    } else {
        const result = await runFirebaseAction(() => markMemberDue(member, amount, dueDate), {
            loadingMessage: "Updating due payment...",
            successMessage: `${member.name} was marked due.`,
            errorMessage: `Failed to mark ${member.name} as due.`,
            onError: (message) => {
                setFormStatusMessage(paymentFormError, message);
            },
        });

        if (!result) {
            setButtonLoading(paymentFormSubmitButton, false);
            return;
        }
    }

    setFormStatusMessage(paymentFormError, "Payment updated successfully.", "success");
    closePaymentModal();
    setButtonLoading(paymentFormSubmitButton, false);
}

async function handlePaymentAction(event) {
    const actionButton = event.target.closest("[data-payment-action]");

    if (!actionButton) {
        return;
    }

    const payment = getPaymentsFromMembers().find((item) => item.id === actionButton.dataset.id);

    if (!payment) {
        return;
    }

    const member = membersData.find((item) => item.id === payment.memberId);

    if (!member) {
        return;
    }

    if (actionButton.dataset.paymentAction === "mark-paid" && payment.source === "member-due") {
        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => saveMemberPayment(member, {
            amount: payment.amount,
            paymentDate: new Date(),
            planDuration: member.planDuration,
            paymentType: payment.paymentType,
            monthsCovered: payment.monthsCovered,
        }), {
            loadingMessage: "Recording payment...",
            successMessage: `Payment recorded for ${member.name}.`,
            errorMessage: `Failed to record payment for ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
        return;
    }

    if (!window.confirm(`Delete the payment record for ${member.name}?`)) {
        return;
    }

    if (payment.source === "payment") {
        setButtonLoading(actionButton, true);
        await runFirebaseAction(() => safeDeleteDoc(
            doc(db, "payments", payment.id),
            `Failed to delete the payment record for ${member.name}.`
        ), {
            loadingMessage: "Deleting payment record...",
            successMessage: `Payment record deleted for ${member.name}.`,
            errorMessage: `Failed to delete the payment record for ${member.name}.`,
        });
        setButtonLoading(actionButton, false);
        return;
    }

    setButtonLoading(actionButton, true);
    await runFirebaseAction(() => markMemberDue(member, payment.amount, payment.date), {
        loadingMessage: "Restoring due payment...",
        successMessage: `${member.name} was marked due.`,
        errorMessage: `Failed to restore due status for ${member.name}.`,
    });
    setButtonLoading(actionButton, false);
}

function exportClientsAsCsv() {
    const headers = ["name", "phone", "trainer", "monthly fee", "joined on", "next renewal", "balance due", "payment status"];
    const rows = membersData.map((member) => [
        member.name,
        member.phone,
        member.trainer,
        member.monthlyFee,
        member.joinDate,
        member.nextDueDate,
        member.paymentAmount,
        getMemberStatusLabel(member),
    ]);
    const csv = [headers.map(escapeCsvValue).join(","), ...rows.map((row) => row.map(escapeCsvValue).join(","))].join("\n");
    downloadBlob("gym-members.csv", csv, "text/csv;charset=utf-8;");
}

function exportPaymentsHistory() {
    const headers = ["member name", "phone", "date", "amount", "status", "payment type", "months covered"];
    const rows = getPaymentsFromMembers().map((payment) => [
        payment.memberName,
        payment.memberPhone,
        payment.paidOn || payment.dueDate,
        payment.amount,
        payment.status,
        payment.paymentType,
        payment.monthsCovered,
    ]);
    const csv = [headers.map(escapeCsvValue).join(","), ...rows.map((row) => row.map(escapeCsvValue).join(","))].join("\n");
    downloadBlob("gym-payments.csv", csv, "text/csv;charset=utf-8;");
}

function exportClientPaymentHistory(member) {
    const headers = ["member name", "phone", "date", "amount", "payment type", "months covered"];
    const rows = paymentsData.filter((payment) => payment.memberId === member.id).map((entry) => [
        member.name,
        member.phone,
        toDateString(entry.date),
        entry.amount,
        "paid",
        1,
    ]);
    const csv = [headers.map(escapeCsvValue).join(","), ...rows.map((row) => row.map(escapeCsvValue).join(","))].join("\n");
    downloadBlob(`${member.name.toLowerCase().replace(/\s+/g, "-")}-payments.csv`, csv, "text/csv;charset=utf-8;");
}

function initializeMobileSidebar() {
    if (!appSidebar || !mobileMenuButton || !sidebarBackdrop) {
        return;
    }

    const setSidebarOpen = (isOpen) => {
        document.body.classList.toggle("menu-open", isOpen);
        mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
        sidebarBackdrop.setAttribute("aria-hidden", String(!isOpen));
    };

    mobileMenuButton.addEventListener("click", () => {
        setSidebarOpen(!document.body.classList.contains("menu-open"));
    });

    sidebarBackdrop.addEventListener("click", () => {
        setSidebarOpen(false);
    });
}

function initializeClientsPage() {
    if (!clientsTableBody || !clientsCardList) {
        return;
    }

    clientsTableBody.addEventListener("click", (event) => {
        void handleClientAction(event);
    });
    clientsCardList.addEventListener("click", (event) => {
        void handleClientAction(event);
    });
    addClientButton?.addEventListener("click", () => openClientModal());
    exportClientsButton?.addEventListener("click", () => {
        exportClientsAsCsv();
        exportPaymentsHistory();
    });
    closeClientModalButton?.addEventListener("click", closeClientModal);
    cancelClientModalButton?.addEventListener("click", closeClientModal);
    clientModal?.addEventListener("click", (event) => {
        if (event.target === clientModal) {
            closeClientModal();
        }
    });
    clientForm?.addEventListener("submit", (event) => {
        void handleClientSubmit(event);
    });
    [clientNameInput, clientPhoneInput, clientFeeInput].forEach((input) => {
        input?.addEventListener("input", () => {
            validateClientFormFields();

            if (clientFormError?.textContent === "Fix the highlighted fields before submitting.") {
                setClientFormMessage("");
            }
        });
    });
    clientSearchInput?.addEventListener("input", renderClients);
    clientFilterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeClientFilter = button.dataset.filter || "all";
            clientFilterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
            renderClients();
        });
    });
    closePaymentHistoryModalButton?.addEventListener("click", closePaymentHistoryModal);
    paymentHistoryModal?.addEventListener("click", (event) => {
        if (event.target === paymentHistoryModal) {
            closePaymentHistoryModal();
        }
    });
    paymentHistoryForm?.addEventListener("submit", (event) => {
        void handlePaymentHistorySubmit(event);
    });
    exportPaymentHistoryButton?.addEventListener("click", () => {
        const member = membersData.find((item) => item.id === activeHistoryClientId);
        if (member) {
            exportClientPaymentHistory(member);
        }
    });
}

function initializePaymentsPage() {
    if (!paymentsTableBody || !paymentsCardList || !paymentForm) {
        return;
    }

    addPaymentButton?.addEventListener("click", openPaymentModal);
    closePaymentModalButton?.addEventListener("click", closePaymentModal);
    cancelPaymentModalButton?.addEventListener("click", closePaymentModal);
    paymentModal?.addEventListener("click", (event) => {
        if (event.target === paymentModal) {
            closePaymentModal();
        }
    });
    paymentsTableBody.addEventListener("click", (event) => {
        void handlePaymentAction(event);
    });
    paymentsCardList.addEventListener("click", (event) => {
        void handlePaymentAction(event);
    });
    paymentForm.addEventListener("submit", (event) => {
        void handlePaymentSubmit(event);
    });
    paymentFilterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activePaymentFilter = button.dataset.paymentFilter || "all";
            paymentFilterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
            renderPayments();
        });
    });
}

function subscribeToPayments(userId) {
    if (paymentsUnsubscribe) {
        paymentsUnsubscribe();
    }

    const paymentsQuery = query(
        collection(db, "payments"),
        where("userId", "==", userId),
    );

    paymentsUnsubscribe = onSnapshot(
        paymentsQuery,
        (snapshot) => {
            paymentsData = snapshot.docs.map((paymentDoc) => ({
                id: paymentDoc.id,
                ...paymentDoc.data(),
            }));
            renderDashboard();
            renderPaymentHistory();
            renderPayments();
        },
        () => {
            paymentsData = [];
            showError("We couldn't load payment data right now. Please check your connection.");
            renderDashboard();
            renderPaymentHistory();
            renderPayments();
        }
    );
}

function fillSettingsForm() {
    if (!settingsForm) {
        return;
    }

    gymNameInput.value = settingsData.gymName;
    ownerNameInput.value = settingsData.ownerName;
    contactNumberInput.value = settingsData.contactNumber;
    gymAddressInput.value = settingsData.address;
    defaultMonthlyFeeInput.value = String(settingsData.defaultMonthlyFee);
    trainerFeeInput.value = String(settingsData.trainerFee);
    currencySelect.value = settingsData.currency;
    adminEmailInput.value = auth.currentUser?.email || "";
    if (currentAdminPasswordInput) {
        currentAdminPasswordInput.value = "";
    }
    if (newAdminPasswordInput) {
        newAdminPasswordInput.value = "";
    }
    if (confirmAdminPasswordInput) {
        confirmAdminPasswordInput.value = "";
    }
    applyTheme(settingsData.theme);
}

async function handleSettingsSubmit(event) {
    event.preventDefault();

    if (!auth.currentUser) {
        setSettingsMessage("You must be logged in to update settings.", "error");
        return;
    }

    const nextSettings = {
        gymName: gymNameInput.value.trim() || defaultSettings.gymName,
        ownerName: ownerNameInput.value.trim() || defaultSettings.ownerName,
        contactNumber: contactNumberInput.value.trim() || defaultSettings.contactNumber,
        address: gymAddressInput.value.trim() || defaultSettings.address,
        defaultMonthlyFee: Number(defaultMonthlyFeeInput.value) || defaultSettings.defaultMonthlyFee,
        trainerFee: Number(trainerFeeInput.value) || 0,
        theme: themeToggleInput.checked ? "light" : "dark",
        currency: currencySelect.value || defaultSettings.currency,
        updatedAt: serverTimestamp(),
    };

    try {
        showLoading("Saving settings...");
        setButtonLoading(settingsSubmitButton, true);

        await safeSetDoc(
            doc(db, "settings", auth.currentUser.uid),
            nextSettings,
            { merge: true },
            "Failed to save settings. Check your internet and try again."
        );

        const newEmail = adminEmailInput.value.trim();
        const newPassword = newAdminPasswordInput.value;
        const confirmPassword = confirmAdminPasswordInput.value;
        const currentPassword = currentAdminPasswordInput.value;

        if ((newEmail && newEmail !== auth.currentUser.email) || newPassword) {
            if (!currentPassword) {
                throw new Error("Enter your current password to update admin credentials.");
            }

            const credential = EmailAuthProvider.credential(auth.currentUser.email || "", currentPassword);
            await reauthenticateWithCredential(auth.currentUser, credential);

            if (newEmail && newEmail !== auth.currentUser.email) {
                await updateEmail(auth.currentUser, newEmail);
            }

            if (newPassword) {
                if (newPassword !== confirmPassword) {
                    throw new Error("New password and confirm password must match.");
                }

                await updatePassword(auth.currentUser, newPassword);
            }
        }

        setSettingsMessage("Settings saved successfully.", "success");
        showSuccess("Settings saved successfully.");
    } catch (error) {
        console.error(error);
        const message = error?.message || getFirebaseErrorMessage(error, "Unable to save settings.");
        setSettingsMessage(message, "error");
        showError(message);
    } finally {
        hideLoading();
        setButtonLoading(settingsSubmitButton, false);
    }
}

function initializeSettingsPage() {
    if (!settingsForm) {
        return;
    }

    fillSettingsForm();
    themeToggleInput?.addEventListener("change", () => {
        applyTheme(themeToggleInput.checked ? "light" : "dark");
    });
    settingsForm.addEventListener("submit", (event) => {
        void handleSettingsSubmit(event);
    });
}

async function handleLogout() {
    if (typeof window.gymSignOut === "function") {
        await window.gymSignOut();
    }
    window.location.href = "index.html";
}

function subscribeToMembers(userId) {
    if (membersUnsubscribe) {
        membersUnsubscribe();
    }

    membersLoading = true;
    membersError = "";
    renderClients();

    const membersQuery = query(
        collection(db, "members"),
        where("userId", "==", userId),
    );

    membersUnsubscribe = onSnapshot(
        membersQuery,
        (snapshot) => {
            membersLoading = false;
            membersError = "";

            const members = snapshot.docs.map((memberDoc) => ({
                id: memberDoc.id,
                ...memberDoc.data(),
            }));

            renderMembers(members);
        },
        () => {
            membersLoading = false;
            membersError = "We couldn't load members right now. Please check your connection and try again.";
            showError(membersError);
            renderClients();
        }
    );
}

function subscribeToSettings(userId) {
    if (settingsUnsubscribe) {
        settingsUnsubscribe();
    }

    settingsUnsubscribe = onSnapshot(
        doc(db, "settings", userId),
        (snapshot) => {
            settingsData = snapshot.exists()
                ? { ...defaultSettings, ...snapshot.data() }
                : { ...defaultSettings };
            applyTheme(settingsData.theme);

            if (settingsForm) {
                fillSettingsForm();
            }
        },
        () => {
            showError("We couldn't load settings right now. Please check your connection.");
        }
    );
}

function bootProtectedPages(user) {
    if (!protectedPagesBooted) {
        protectedPagesBooted = true;
        logoutButton?.addEventListener("click", () => {
            void handleLogout();
        });
        initializeMobileSidebar();
        initializeClientsPage();
        initializePaymentsPage();
        initializeSettingsPage();
    }

    if (activeUserId === user.uid) {
        return;
    }

    activeUserId = user.uid;
    subscribeToMembers(user.uid);
    subscribeToPayments(user.uid);
    subscribeToSettings(user.uid);
}

function isProtectedPage() {
    return document.body.classList.contains("dashboard-body");
}

window.renderMembers = renderMembers;
initializeFeedback();

onAuthStateChanged(auth, (user) => {
    if (isProtectedPage()) {
        if (!user) {
            resetProtectedPageState();
            window.location.href = "index.html";
            return;
        }

        bootProtectedPages(user);
        return;
    }

    applyTheme(settingsData.theme);
});

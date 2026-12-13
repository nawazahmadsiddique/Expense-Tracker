
import { getExpenses, saveExpenses } from "./storage.js";

import {
    updateDashboard,
    displayExpenses,
    displayCategorySummary
} from "./ui.js";

import {
    fetchSampleExpenses,
    createApiExpense,
    updateApiExpense,
    deleteApiExpense
} from "./api.js";

let expenses = getExpenses();

const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const expenseIdInput = document.getElementById("expenseId");

const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEdit");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

const expenseList = document.getElementById("expenseList");

const loadApiButton = document.getElementById("loadApiButton");
const apiStatus = document.getElementById("apiStatus");
const apiResults = document.getElementById("apiResults");

// Set today's date by default.
dateInput.value = new Date().toISOString().split("T")[0];

// Generate unique expense ID.
function generateId() {
    return globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random()}`;
}

// Save and refresh the dashboard.
function refreshDashboard() {
    saveExpenses(expenses);

    updateDashboard(expenses);
    displayCategorySummary(expenses);
    filterAndDisplayExpenses();
}

// Search and filter expenses.
function filterAndDisplayExpenses() {
    const search = searchInput.value.toLowerCase();
    const category = filterCategory.value;

    const filtered = expenses.filter(expense => {
        const matchesSearch =
            expense.title.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || expense.category === category;

        return matchesSearch && matchesCategory;
    });

    displayExpenses(filtered);
}

// Reset the form.
function resetForm() {
    form.reset();
    expenseIdInput.value = "";
    dateInput.value = new Date().toISOString().split("T")[0];

    submitButton.textContent = "Add Expense";
    cancelEditButton.hidden = true;

    document.getElementById("formHeading").textContent =
        "Add New Expense";
}

// Add or update an expense.
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;
    const id = expenseIdInput.value;

    if (!title || title.length > 60) {
        alert("Enter a valid expense name (maximum 60 characters).");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Amount must be greater than zero.");
        return;
    }

    if (amount > 1000000000) {
        alert("Please enter a smaller amount.");
        return;
    }

    if (!category || !date) {
        alert("Please select a category and date.");
        return;
    }

    if (date > new Date().toISOString().split("T")[0]) {
        alert("Expense date cannot be in the future.");
        return;
    }

    const expense = {
        id: id || generateId(),
        title,
        amount,
        category,
        date
    };

    if (id) {
        const oldExpense = expenses.find(item => item.id === id);

        expenses = expenses.map(item =>
            item.id === id ? expense : item
        );

        if (oldExpense?.apiId) {
            expense.apiId = oldExpense.apiId;

            try {
                await updateApiExpense(expense.apiId, expense);
            } catch (error) {
                console.error("API update failed:", error);
            }
        }

        alert("Expense updated successfully!");
    } else {
        expenses.push(expense);
        alert("Expense added successfully!");
    }

    refreshDashboard();
    resetForm();
});

// Edit and delete using event delegation.
expenseList.addEventListener("click", async function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const expense = expenses.find(item => item.id === id);

    if (!expense) return;

    if (action === "edit") {
        expenseIdInput.value = expense.id;
        titleInput.value = expense.title;
        amountInput.value = expense.amount;
        categoryInput.value = expense.category;
        dateInput.value = expense.date;

        submitButton.textContent = "Update Expense";
        cancelEditButton.hidden = false;

        document.getElementById("formHeading").textContent =
            "Edit Expense";

        form.scrollIntoView({ behavior: "smooth" });
    }

    if (action === "delete") {
        const confirmed = confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmed) return;

        expenses = expenses.filter(item => item.id !== id);

        if (expense.apiId) {
            try {
                await deleteApiExpense(expense.apiId);
            } catch (error) {
                console.error("API delete failed:", error);
            }
        }

        refreshDashboard();
        resetForm();
    }
});

// Cancel editing.
cancelEditButton.addEventListener("click", resetForm);

// Search and category filter.
searchInput.addEventListener("input", filterAndDisplayExpenses);
filterCategory.addEventListener("change", filterAndDisplayExpenses);

// Fetch data from external API.
loadApiButton.addEventListener("click", async function() {
    apiStatus.textContent = "Loading API data...";
    apiResults.replaceChildren();
    loadApiButton.disabled = true;

    try {
        const data = await fetchSampleExpenses();

        apiStatus.textContent = "API data loaded successfully!";

        data.forEach(post => {
            const item = document.createElement("div");
            item.className = "api-result";

            const heading = document.createElement("strong");
            heading.textContent = post.title;

            const description = document.createElement("p");
            description.textContent = post.body;

            item.append(heading, description);
            apiResults.appendChild(item);
        });

    } catch (error) {
        apiStatus.textContent =
            `Error loading API data: ${error.message}`;

    } finally {
        loadApiButton.disabled = false;
    }
});

// Initial dashboard display.
refreshDashboard();

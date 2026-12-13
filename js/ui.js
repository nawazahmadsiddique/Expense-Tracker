
export function updateDashboard(expenses) {
    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount, 0
    );

    const now = new Date();

    const monthly = expenses
        .filter(expense => {
            const date = new Date(expense.date + "T00:00:00");
            return date.getMonth() === now.getMonth() &&
                   date.getFullYear() === now.getFullYear();
        })
        .reduce((sum, expense) => sum + expense.amount, 0);

    const categories = {};

    expenses.forEach(expense => {
        categories[expense.category] =
            (categories[expense.category] || 0) + expense.amount;
    });

    const topCategory = Object.entries(categories)
        .sort((a, b) => b[1] - a[1])[0];

    document.getElementById("totalExpenses").textContent =
        `₹${total.toFixed(2)}`;

    document.getElementById("monthlyExpenses").textContent =
        `₹${monthly.toFixed(2)}`;

    document.getElementById("transactionCount").textContent =
        expenses.length;

    document.getElementById("topCategory").textContent =
        topCategory ? topCategory[0] : "None";
}

export function displayExpenses(expenses) {
    const list = document.getElementById("expenseList");
    list.replaceChildren();

    if (expenses.length === 0) {
        list.innerHTML =
            '<p class="empty-message">No expenses found.</p>';
        return;
    }

    expenses.forEach(expense => {
        const item = document.createElement("div");
        item.className = "expense-item";

        const info = document.createElement("div");
        info.className = "expense-info";

        const title = document.createElement("h3");
        title.textContent = expense.title;

        const details = document.createElement("p");
        details.textContent =
            `${expense.category} • ${expense.date}`;

        info.append(title, details);

        const right = document.createElement("div");

        const amount = document.createElement("p");
        amount.className = "expense-amount";
        amount.textContent = `₹${expense.amount.toFixed(2)}`;

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = expense.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = expense.id;

        actions.append(editButton, deleteButton);
        right.append(amount, actions);

        item.append(info, right);
        list.appendChild(item);
    });
}

export function displayCategorySummary(expenses) {
    const container = document.getElementById("categorySummary");
    container.replaceChildren();

    const totals = {};

    expenses.forEach(expense => {
        totals[expense.category] =
            (totals[expense.category] || 0) + expense.amount;
    });

    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount, 0
    );

    if (total === 0) {
        container.textContent = "No category data available.";
        return;
    }

    Object.entries(totals).forEach(([category, amount]) => {
        const item = document.createElement("div");
        item.className = "category-item";

        const info = document.createElement("div");
        info.className = "category-info";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("strong");
        value.textContent = `₹${amount.toFixed(2)}`;

        info.append(name, value);

        const progress = document.createElement("div");
        progress.className = "progress";

        const bar = document.createElement("div");
        bar.className = "progress-bar";
        bar.style.width = `${(amount / total) * 100}%`;

        progress.appendChild(bar);
        item.append(info, progress);
        container.appendChild(item);
    });
}

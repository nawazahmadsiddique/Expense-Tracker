
const API_URL = "https://jsonplaceholder.typicode.com/posts";

export async function fetchSampleExpenses() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("Failed to fetch API data");
    }

    const data = await response.json();

    return data.slice(0, 5);
}

export async function createApiExpense(expense) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(expense)
    });

    if (!response.ok) {
        throw new Error("Failed to create API record");
    }

    return await response.json();
}

export async function updateApiExpense(id, expense) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(expense)
    });

    if (!response.ok) {
        throw new Error("Failed to update API record");
    }

    return await response.json();
}

export async function deleteApiExpense(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        throw new Error("Failed to delete API record");
    }

    return true;
}

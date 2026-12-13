
const STORAGE_KEY = "pocketTrackExpenses";

export function getExpenses() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        console.error("Error reading expenses:", error);
        return [];
    }
}

export function saveExpenses(expenses) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

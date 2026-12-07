function getBudgetAndSpent() {
    const budgetKeys = ["campusMoneyBudget", "monthlyBudget", "budget", "totalBudget"];
    const expenseKeys = ["campusMoneyExpenses", "expenses", "expenseList", "expense_list"];

    let budget = 0;
    for (const key of budgetKeys) {
        const raw = localStorage.getItem(key);
        if (raw !== null) {
            const parsed = JSON.parse(raw);
            if (typeof parsed === "number" && parsed > 0) {
                budget = parsed;
                break;
            }
            if (parsed && typeof parsed === "object") {
                const candidate = Number(parsed.total ?? parsed.budget ?? parsed.monthlyBudget ?? 0);
                if (candidate > 0) {
                    budget = candidate;
                    break;
                }
            }
        }
    }

    let spent = 0;
    for (const key of expenseKeys) {
        const raw = localStorage.getItem(key);
        if (raw !== null) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                spent = parsed.reduce((sum, item) => {
                    if (typeof item === "number") return sum + item;
                    if (item && typeof item === "object") {
                        const amount = Number(item.amount ?? item.price ?? item.cost ?? item.value ?? 0);
                        return sum + (Number.isNaN(amount) ? 0 : amount);
                    }
                    return sum;
                }, 0);
                break;
            }
        }
    }

    return { budget, spent };
}

function ensureProgressElements() {
    let progress = document.getElementById("budgetProgress");
    let result = document.getElementById("usageRate");

    if (!progress || !result) {
        const container = document.createElement("div");
        container.id = "progressWidget";
        container.style.margin = "16px 0";

        if (!progress) {
            progress = document.createElement("progress");
            progress.id = "budgetProgress";
            progress.max = 100;
            progress.value = 0;
            progress.style.width = "100%";
            progress.style.height = "20px";
            container.appendChild(progress);
        }

        if (!result) {
            result = document.createElement("p");
            result.id = "usageRate";
            result.textContent = "생활비 사용률: -";
            container.appendChild(result);
        }

        const target =
            document.querySelector("#expense-list, .expense-list, main, form") || document.body;
        if (target.id === "expense-list") { target.before(container); } else { target.prepend(container); }
    }

    return { progress, result };
}

function renderProgress() {
    const { budget, spent } = getBudgetAndSpent();
    const { progress, result } = ensureProgressElements();

    if (!budget || budget <= 0) {
        progress.value = 0;
        result.textContent = "생활비 사용률: -";
        return;
    }

    const percent = (spent / budget) * 100;
    progress.value = Math.min(Math.max(percent, 0), 100);
    result.textContent = `생활비 사용률: ${percent.toFixed(1)}% (${spent.toLocaleString()}원 / ${budget.toLocaleString()}원)`;
    progress.style.accentColor = percent >= 100 ? "#dc2626" : "#2563eb";
}

document.addEventListener("DOMContentLoaded", renderProgress);
document.addEventListener("input", renderProgress); document.addEventListener("submit", () => setTimeout(renderProgress, 0));
document.addEventListener("click", () => setTimeout(renderProgress, 50));
window.addEventListener("storage", renderProgress);
renderProgress();

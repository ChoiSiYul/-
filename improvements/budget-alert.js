(function () {
    const BUDGET_KEY = "campusMoneyBudget";
    const EXPENSE_KEY = "campusMoneyExpenses";
    const DAYS_KEY = "campusMoneyRemainingDays";

    function readBudget() {
        const total = Number(localStorage.getItem(BUDGET_KEY)) || 0;
        const days = Number(localStorage.getItem(DAYS_KEY)) || 0;

        let expenses = [];

        try {
            expenses = JSON.parse(
                localStorage.getItem(EXPENSE_KEY)
            ) || [];

            if (!Array.isArray(expenses)) {
                expenses = [];
            }
        } catch (error) {
            expenses = [];
        }

        const now = new Date();

        const todayDate = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);

        let previous = 0;
        let today = 0;

        expenses.forEach(expense => {
            const amount = Number(expense.amount);

            if (!Number.isFinite(amount) || amount <= 0) return;

            if (expense.date === todayDate) {
                today += amount;
            } else {
                previous += amount;
            }
        });

        return { total, previous, today, days };
    }

    function createBudgetAlert() {
        let result = document.getElementById("budgetAlert");

        if (result) return result;

        const container = document.createElement("div");
        container.id = "daily-alert-card";
        container.style.marginTop = "16px";
        container.style.padding = "16px";
        container.style.border = "1px solid #cbd5e1";
        container.style.borderRadius = "12px";

        const title = document.createElement("h3");
        title.textContent = "오늘의 소비 상태";

        const detail = document.createElement("p");
        detail.id = "daily-alert-detail";

        result = document.createElement("p");
        result.id = "budgetAlert";
        result.style.fontWeight = "bold";
        result.style.marginTop = "10px";
        result.setAttribute("role", "status");

        container.appendChild(title);
        container.appendChild(detail);
        container.appendChild(result);

        const dailyCard =
            document.getElementById("daily-budget-card");

        const expenseForm =
            document.getElementById("expense-form");

        if (dailyCard) {
            dailyCard.appendChild(container);
        } else if (expenseForm) {
            expenseForm.closest("section")
                .insertAdjacentElement("afterend", container);
        } else {
            return null;
        }

        return result;
    }

    function renderBudgetAlert() {
        const result = createBudgetAlert();

        if (!result) return;

        const data = readBudget();
        const detail =
            document.getElementById("daily-alert-detail");

        if (data.total <= 0 ||
            !Number.isInteger(data.days) ||
            data.days <= 0) {

            detail.textContent = "";
            result.textContent =
                "예산과 남은 일수를 먼저 설정해주세요.";

            result.style.color = "#64748b";
            return;
        }

        const recommended = Math.max(
            0,
            Math.floor(
                (data.total - data.previous) / data.days
            )
        );

        const difference = recommended - data.today;

        detail.textContent =
            "오늘 시작 기준 권장 생활비: " +
            recommended.toLocaleString("ko-KR") +
            "원 / 오늘 지출: " +
            data.today.toLocaleString("ko-KR") + "원";

        if (difference < 0) {
            result.textContent =
                "경고: 오늘 권장 생활비를 " +
                Math.abs(difference).toLocaleString("ko-KR") +
                "원 초과했습니다.";

            result.style.color = "#dc2626";

        } else if (difference === 0) {
            result.textContent =
                "오늘 사용 가능한 생활비가 없습니다.";

            result.style.color = "#d97706";

        } else {
            result.textContent =
                "오늘 사용 가능 금액: " +
                difference.toLocaleString("ko-KR") + "원";

            result.style.color = "#15803d";
        }
    }

    document.addEventListener(
        "DOMContentLoaded", renderBudgetAlert
    );

    document.addEventListener("click", renderBudgetAlert);
    document.addEventListener("submit", renderBudgetAlert);
    window.addEventListener("storage", renderBudgetAlert);
    window.addEventListener("pageshow", renderBudgetAlert);
})();

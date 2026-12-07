// Campus Money - 하루 권장 생활비 계산 기능
(function () {
    const DAILY_DAYS_KEY = "campusMoneyRemainingDays";
    const BUDGET_KEY = "campusMoneyBudget";
    const EXPENSE_KEY = "campusMoneyExpenses";

    function renderDailyBudget() {
        const budget = Number(localStorage.getItem(BUDGET_KEY)) || 0;

        let expenses = [];
        try {
            expenses = JSON.parse(localStorage.getItem(EXPENSE_KEY)) || [];
        } catch (error) {
            expenses = [];
        }

        const totalExpense = expenses.reduce((total, expense) => {
            return total + Number(expense.amount || 0);
        }, 0);

        const remainingBudget = budget - totalExpense;
        const remainingDays = Number(localStorage.getItem(DAILY_DAYS_KEY)) || 0;

        const result = document.getElementById("daily-budget-result");
        if (!result) return;

        if (remainingDays <= 0) {
            result.textContent = "남은 일수를 입력해 주세요.";
        } else if (remainingBudget <= 0) {
            result.textContent = "남은 예산이 없습니다.";
        } else {
            const dailyBudget = Math.floor(remainingBudget / remainingDays);
            result.textContent =
                `하루 권장 생활비: ${dailyBudget.toLocaleString("ko-KR")}원`;
        }
    }

    function createDailyBudgetCard() {
        const summaryGrid = document.querySelector(".summary-grid");
        if (!summaryGrid || document.getElementById("daily-budget-card")) return;

        const card = document.createElement("section");
        card.id = "daily-budget-card";
        card.className = "card";
        card.style.marginTop = "20px";
        card.style.padding = "20px";

        card.innerHTML = `
            <h2>하루 권장 생활비</h2>
            <p>남은 예산과 남은 일수를 기준으로 하루 사용 가능한 금액을 계산합니다.</p>
            <label for="daily-budget-days">남은 일수</label>
            <input
                type="number"
                id="daily-budget-days"
                min="1"
                placeholder="남은 일수 입력"
            >
            <button type="button" id="daily-budget-save" class="btn btn-primary">
                일수 저장
            </button>
            <p id="daily-budget-result">남은 일수를 입력해 주세요.</p>
        `;

        summaryGrid.insertAdjacentElement("afterend", card);

        const daysInput = document.getElementById("daily-budget-days");
        const savedDays = localStorage.getItem(DAILY_DAYS_KEY);

        if (savedDays) {
            daysInput.value = savedDays;
        }

        document.getElementById("daily-budget-save").addEventListener("click", () => {
            const days = Number(daysInput.value);

            if (!Number.isInteger(days) || days <= 0) {
                alert("남은 일수를 1일 이상 입력해 주세요.");
                return;
            }

            localStorage.setItem(DAILY_DAYS_KEY, String(days));
            renderDailyBudget();
        });

        renderDailyBudget();
    }

    document.addEventListener("DOMContentLoaded", () => {
        createDailyBudgetCard();

        const budgetButton = document.getElementById("budget-save-btn");
        if (budgetButton) {
            budgetButton.addEventListener("click", renderDailyBudget);
        }
    });
})();

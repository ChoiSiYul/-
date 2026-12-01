
// ========================================
// Campus Money - 예산 관리 기능
// 담당: feature/budget
// ========================================

// LocalStorage 저장 키
const BUDGET_KEY = "campusMoneyBudget";
const EXPENSE_KEY = "campusMoneyExpenses";

// 예산 불러오기
function getBudget() {
    const budget = localStorage.getItem(BUDGET_KEY);
    return budget ? Number(budget) : 0;
}

// 지출 내역 불러오기
function getExpenses() {
    const data = localStorage.getItem(EXPENSE_KEY);

    if (!data) {
        return [];
    }

    try {
        const expenses = JSON.parse(data);
        return Array.isArray(expenses) ? expenses : [];
    } catch (error) {
        console.error("지출 내역을 불러오지 못했습니다.", error);
        return [];
    }
}

// 예산 저장하기
function saveBudget(budget) {
    localStorage.setItem(BUDGET_KEY, String(budget));
}

// 금액 표시 형식
function formatMoney(amount) {
    return Number(amount).toLocaleString("ko-KR") + "원";
}

// 총지출 계산
function calculateTotalExpense(expenses) {
    return expenses.reduce((total, expense) => {
        return total + Number(expense.amount || 0);
    }, 0);
}

// 대시보드 화면 업데이트
function updateDashboard() {
    const budget = getBudget();
    const expenses = getExpenses();

    const totalExpense = calculateTotalExpense(expenses);
    const remainingBudget = budget - totalExpense;

    const budgetRate = budget > 0
        ? (totalExpense / budget) * 100
        : 0;

    // HTML 요소 가져오기
    const totalBudgetElement = document.getElementById("total-budget");
    const totalExpenseElement = document.getElementById("total-expense");
    const remainingBudgetElement = document.getElementById("remaining-budget");
    const budgetRateElement = document.getElementById("budget-rate");
    const budgetStatusElement = document.getElementById("budget-status");
    const budgetProgressElement = document.getElementById("budget-progress");
    const budgetAlertElement = document.getElementById("budget-alert");

    // 예산 및 지출 금액 표시
    if (totalBudgetElement) {
        totalBudgetElement.textContent = formatMoney(budget);
    }

    if (totalExpenseElement) {
        totalExpenseElement.textContent = formatMoney(totalExpense);
    }

    if (remainingBudgetElement) {
        remainingBudgetElement.textContent = formatMoney(remainingBudget);
    }

    if (budgetRateElement) {
        budgetRateElement.textContent = budgetRate.toFixed(1) + "%";
    }

    // 예산 사용 진행률
    if (budgetProgressElement) {
        budgetProgressElement.style.width =
            Math.min(Math.max(budgetRate, 0), 100) + "%";
    }

    // 예산 상태 표시
    if (budgetStatusElement) {
        if (budget === 0) {
            budgetStatusElement.textContent = "예산을 설정해주세요.";
        } else if (budgetRate >= 100) {
            budgetStatusElement.textContent = "예산을 초과했습니다!";
        } else if (budgetRate >= 80) {
            budgetStatusElement.textContent = "예산을 거의 다 사용했어요.";
        } else {
            budgetStatusElement.textContent = "예산을 잘 관리하고 있어요.";
        }
    }

    // 예산 초과 경고
    if (budgetAlertElement) {
        budgetAlertElement.classList.toggle(
            "hidden",
            budget === 0 || totalExpense <= budget
        );
    }

    // 최근 지출 내역 표시
    renderRecentExpenses(expenses);
}

// 최근 지출 내역 표시
function renderRecentExpenses(expenses) {
    const listElement = document.getElementById("recent-expense-list");

    if (!listElement) {
        return;
    }

    listElement.innerHTML = "";

    if (expenses.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "등록된 지출이 없습니다.";
        listElement.appendChild(message);
        return;
    }

    // 최신 지출 5개 표시
    const recentExpenses = [...expenses]
        .sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        })
        .slice(0, 5);

    recentExpenses.forEach(expense => {
        const item = document.createElement("div");
        item.className = "expense-item";

        const info = document.createElement("div");

        const description = document.createElement("strong");
        description.textContent = expense.description || "지출 내역";

        const detail = document.createElement("p");
        detail.textContent =
            (expense.category || "기타") + " · " + (expense.date || "");

        const amount = document.createElement("strong");
        amount.textContent = formatMoney(expense.amount);

        info.appendChild(description);
        info.appendChild(detail);

        item.appendChild(info);
        item.appendChild(amount);

        listElement.appendChild(item);
    });
}

// 예산 저장 버튼 기능
function handleBudgetSave() {
    const inputElement = document.getElementById("budget-input");

    if (!inputElement) {
        return;
    }

    const budget = Number(inputElement.value);

    if (inputElement.value.trim() === "" || !Number.isFinite(budget) || budget <= 0) {
        alert("0보다 큰 예산 금액을 입력해주세요.");
        return;
    }

    saveBudget(budget);

    alert("예산이 저장되었습니다!");

    inputElement.value = "";

    updateDashboard();
}

// 페이지가 열리면 실행
document.addEventListener("DOMContentLoaded", () => {
    updateDashboard();

    const saveButton = document.getElementById("budget-save-btn");

    if (saveButton) {
        saveButton.addEventListener("click", handleBudgetSave);
    }
});



// ========================================
// Campus Money - 지출 관리
// ========================================

const EXPENSE_KEY = "campusMoneyExpenses";

// 지출 내역 불러오기
function getExpenses() {
    try {
        const data = localStorage.getItem(EXPENSE_KEY);
        const expenses = data ? JSON.parse(data) : [];

        return Array.isArray(expenses) ? expenses : [];
    } catch (error) {
        console.error("지출 내역을 불러오지 못했습니다.", error);
        return [];
    }
}

// 지출 내역 저장하기
function saveExpenses(expenses) {
    localStorage.setItem(EXPENSE_KEY, JSON.stringify(expenses));
}

// 금액 표시
function formatMoney(amount) {
    return Number(amount).toLocaleString("ko-KR") + "원";
}

// 지출 목록 화면에 표시
function renderExpenses() {
    const listElement = document.getElementById("expense-list");
    const countElement = document.getElementById("expense-count");

    const expenses = getExpenses();

    listElement.innerHTML = "";
    countElement.textContent = `총 ${expenses.length}건`;

    if (expenses.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "등록된 지출이 없습니다.";
        listElement.appendChild(message);
        return;
    }

    expenses.forEach(expense => {
        const item = document.createElement("div");
        item.className = "expense-item";

        const info = document.createElement("div");

        const description = document.createElement("strong");
        description.textContent = expense.description;

        const detail = document.createElement("p");
        detail.textContent =
            `${expense.category} · ${expense.date}`;

        const amount = document.createElement("strong");
        amount.textContent = formatMoney(expense.amount);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn-delete";
        deleteButton.textContent = "삭제";

        deleteButton.addEventListener("click", () => {
            deleteExpense(expense.id);
        });

        info.appendChild(description);
        info.appendChild(detail);

        item.appendChild(info);
        item.appendChild(amount);
        item.appendChild(deleteButton);

        listElement.appendChild(item);
    });
}

// 지출 등록하기
function addExpense(event) {
    event.preventDefault();

    const date = document.getElementById("expense-date").value;
    const category = document.getElementById("expense-category").value;
    const description = document.getElementById("expense-description").value.trim();
    const amount = Number(document.getElementById("expense-amount").value);

    if (!date || !category || !description || !Number.isFinite(amount) || amount <= 0) {
        alert("모든 항목을 올바르게 입력해 주세요.");
        return;
    }

    const expenses = getExpenses();

    const newExpense = {
        id: Date.now().toString(),
        date: date,
        category: category,
        description: description,
        amount: amount
    };

    expenses.push(newExpense);
    saveExpenses(expenses);

    document.getElementById("expense-form").reset();

    renderExpenses();

    alert("지출이 등록되었습니다.");
}

// 지출 삭제하기
function deleteExpense(id) {
    if (!confirm("이 지출 내역을 삭제할까요?")) {
        return;
    }

    const expenses = getExpenses();
    const updatedExpenses = expenses.filter(expense => expense.id !== id);

    saveExpenses(updatedExpenses);
    renderExpenses();
}

// 페이지 실행
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("expense-form");

    form.addEventListener("submit", addExpense);

    // 오늘 날짜 기본 설정
    document.getElementById("expense-date").value =
        new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    renderExpenses();
});

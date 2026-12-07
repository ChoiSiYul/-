function renderBudgetAlert() {
    const data = readBudget();
    const result = document.getElementById("budgetAlert");

    result.classList.remove("success", "danger", "neutral");

    if (!data || data.days <= 0) {
        result.textContent = "생활비와 남은 일수를 확인하세요.";
        result.classList.add("neutral");
        return;
    }

    const recommended = Math.max(
        0,
        Math.floor((data.total - data.previous) / data.days)
    );

    const difference = recommended - data.today;

    if (difference < 0) {
        result.textContent =
            "경고: 오늘 권장 생활비를 " +
            Math.abs(difference).toLocaleString() +
            "원 초과했습니다.";

        result.classList.add("danger");

    } else if (difference === 0) {
        result.textContent =
            "오늘 권장 생활비를 모두 사용했습니다.";

        result.classList.add("neutral");

    } else {
        result.textContent =
            "오늘 사용 가능 금액: " +
            difference.toLocaleString() + "원";

        result.classList.add("success");
    }
}

document.addEventListener("input", renderBudgetAlert);
renderBudgetAlert();

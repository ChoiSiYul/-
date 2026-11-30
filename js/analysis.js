/* =========================
   Campus Money
   소비 분석 JavaScript
========================= */


const EXPENSE_KEY = "campusMoneyExpenses";


const categories = [
    "식비",
    "교통",
    "쇼핑",
    "여가",
    "기타"
];


/* 지출 데이터 가져오기 */
function getExpenses() {

    const data =
        localStorage.getItem(EXPENSE_KEY);


    if (!data) {
        return [];
    }


    return JSON.parse(data);
}


/* 금액 표시 */
function formatMoney(amount) {

    return Number(amount).toLocaleString("ko-KR") + "원";
}


/* 카테고리별 금액 계산 */
function calculateCategoryExpenses(expenses) {

    const result = {};


    categories.forEach(category => {

        result[category] = 0;

    });


    expenses.forEach(expense => {

        if (!result.hasOwnProperty(expense.category)) {

            result[expense.category] = 0;

        }


        result[expense.category] +=
            Number(expense.amount);

    });


    return result;
}


/* 소비 분석 출력 */
function renderAnalysis() {

    const expenses =
        getExpenses();


    const categoryList =
        document.getElementById("category-list");


    const totalElement =
        document.getElementById("analysis-total");


    const topCategoryElement =
        document.getElementById("top-category");


    const messageElement =
        document.getElementById("analysis-message");


    /* 총 지출 */
    const total =
        expenses.reduce(
            (sum, expense) => {

                return sum + Number(expense.amount);

            },
            0
        );


    totalElement.textContent =
        formatMoney(total);


    /* 지출이 없는 경우 */
    if (expenses.length === 0) {

        categoryList.innerHTML = `
            <p class="empty-message">
                등록된 지출이 없습니다.
            </p>
        `;

        topCategoryElement.textContent = "-";

        messageElement.textContent =
            "지출 내역을 등록하면 소비 분석 결과가 표시됩니다.";

        return;
    }


    /* 카테고리별 계산 */
    const categoryExpenses =
        calculateCategoryExpenses(expenses);


    /* 가장 많이 소비한 카테고리 */
    let topCategory = "";
    let topAmount = 0;


    Object.entries(categoryExpenses)
        .forEach(([category, amount]) => {

            if (amount > topAmount) {

                topAmount = amount;
                topCategory = category;

            }

        });


    topCategoryElement.textContent =
        topCategory;


    /* 분석 문장 */
    messageElement.textContent =
        `${topCategory}에서 가장 많은 소비가 발생했습니다. 총 ${formatMoney(topAmount)}을 사용했습니다.`;


    /* 카테고리 목록 */
    categoryList.innerHTML = "";


    Object.entries(categoryExpenses)
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, amount]) => {

            const percentage =
                total === 0
                    ? 0
                    : (amount / total) * 100;


            const item =
                document.createElement("div");


            item.className =
                "category-item";


            item.innerHTML = `

                <div class="category-top">

                    <span class="category-name">
                        ${category}
                    </span>

                    <span class="category-money">
                        ${formatMoney(amount)}
                        (${percentage.toFixed(1)}%)
                    </span>

                </div>


                <div class="category-progress">

                    <div
                        class="category-progress-inner"
                        style="width: ${percentage}%">
                    </div>

                </div>

            `;


            categoryList.appendChild(item);

        });

}


/* 페이지 실행 */
document.addEventListener(
    "DOMContentLoaded",
    renderAnalysis
);

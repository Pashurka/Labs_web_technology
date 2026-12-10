// Отримуємо елементи сторінки
const calculateButton = document.getElementById("calculate");
const clearButton = document.getElementById("clear");
const result = document.getElementById("result");

// Обробник кнопки "Розрахувати"
calculateButton.addEventListener("click", function() {
    // Отримуємо значення параметрів
    const m = document.getElementById("m").value;
    const n = document.getElementById("n").value;
    const x = document.getElementById("x").value;
    const beta = document.getElementById("beta").value;

    // Перевірка заповненості полів
    if (m === "" || n === "" || x === "" || beta === "") {
        result.textContent = "Помилка: заповніть усі поля введення.";
        return;
    }

    // Перетворення введених значень на числа
    const mValue = Number(m);
    const nValue = Number(n);
    const xValue = Number(x);
    const betaValue = Number(beta);

    // Перевірка числового типу та коректності значень
    if (
        !Number.isFinite(mValue) ||
        !Number.isFinite(nValue) ||
        !Number.isFinite(xValue) ||
        !Number.isFinite(betaValue)
    ) {
        result.textContent = "Помилка: введіть коректні числові значення.";
        return;
    }

    // Перевірка допустимих значень параметрів
    if (nValue === 0 || nValue === 1) {
        result.textContent = "Помилка: значення n не повинно дорівнювати 0 або 1.";
        return;
    }

    // Перевірка області визначення арккосинуса
    if (betaValue / nValue < -1 || betaValue / nValue > 1) {
        result.textContent = "Помилка: значення β / n має бути від -1 до 1.";
        return;
    }

    // Обчислення окремих частин виразу
    const sinValue = Math.sin(betaValue);
    const acosValue = Math.acos(betaValue / nValue);

    const denominator =
        (nValue - 1) *
        Math.pow(sinValue, mValue - 1) *
        acosValue;

    const secondDenominator = Math.pow(nValue, 3) - 1;

    // Перевірка ділення на нуль
    if (denominator === 0 || secondDenominator === 0) {
        result.textContent = "Помилка: ділення на нуль.";
        return;
    }

    // Обчислення результату
    const y =
        1 / denominator +
        (mValue + nValue - 2) / secondDenominator;

    // Перевірка отриманого результату
    if (!Number.isFinite(y)) {
        result.textContent = "Помилка: неможливо обчислити вираз.";
        return;
    }

    // Виведення результату на сторінку
    result.textContent = "Результат обчислення: " + y.toFixed(6);
});

// Обробник кнопки "Очистити"
clearButton.addEventListener("click", function() {
    document.getElementById("m").value = "";
    document.getElementById("n").value = "";
    document.getElementById("x").value = "";
    document.getElementById("beta").value = "";

    result.textContent = "";
});

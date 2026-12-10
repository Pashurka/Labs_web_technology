
// API-ключ OpenWeatherMap
const API_KEY ="9c7d2e9625ffeaa2cf093ed981a96019";

// Координати міста Чорноморськ
const lat = 46.30;
const lon = 30.65;

// Адреса API-запиту
const API_URL =
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

// Отримання елементів сторінки
const refreshButton = document.getElementById("refreshButton");
const statusElement = document.getElementById("status");

// Функція отримання даних про якість повітря
function getAirPollution() {
    statusElement.textContent = "Завантаження даних...";
    refreshButton.disabled = true;

    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error(
                    "Помилка сервера: " + response.status
                );
            }

            return response.json();
        })
        .then(data => {
            if (!data.list || data.list.length === 0) {
                throw new Error("Сервер не повернув дані про якість повітря.");
            }

            // Отримання основних показників
            const components = data.list[0].components;
            const aqi = data.list[0].main.aqi;

            // Відображення показників на сторінці
            document.getElementById("pm25").textContent =
                components.pm2_5.toFixed(2);

            document.getElementById("pm10").textContent =
                components.pm10.toFixed(2);

            document.getElementById("co").textContent =
                components.co.toFixed(2);

            document.getElementById("no2").textContent =
                components.no2.toFixed(2);

            document.getElementById("so2").textContent =
                components.so2.toFixed(2);

            document.getElementById("o3").textContent =
                components.o3.toFixed(2);

            // Визначення рівня якості повітря
            const aqiDescriptions = {
                1: "Добра якість повітря",
                2: "Задовільна якість повітря",
                3: "Помірна якість повітря",
                4: "Погана якість повітря",
                5: "Дуже погана якість повітря"
            };

            document.getElementById("aqi").textContent = aqi;
            document.getElementById("aqi-description").textContent =
                aqiDescriptions[aqi] || "Невідомий рівень";

            // Час останнього оновлення
            const currentTime = new Date();

            document.getElementById("updateTime").textContent =
                "Час отримання даних: " +
                currentTime.toLocaleString("uk-UA");

            statusElement.textContent =
                "Дані успішно отримані.";

            console.log("Отримані дані:", data);
        })
        .catch(error => {
            statusElement.textContent =
                "Не вдалося отримати дані: " + error.message;

            console.error("Помилка при отриманні даних:", error);
        })
        .finally(() => {
            refreshButton.disabled = false;
        });
}

// Оновлення даних після натискання кнопки
refreshButton.addEventListener("click", getAirPollution);

// Автоматичне отримання даних після завантаження сторінки
getAirPollution();
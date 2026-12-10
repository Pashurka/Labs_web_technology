
const API_URL = "/api/plc";

// Завантаження та відображення контролерів
async function loadPLC(minInputs = "") {
    try {
        let url = API_URL;

        if (minInputs !== "") {
            url += "?minInputs=" + encodeURIComponent(minInputs);
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Помилка завантаження даних");
        }

        const controllers = await response.json();

        const table = document.getElementById("plcTable");
        table.innerHTML = "";

        controllers.forEach(controller => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${controller.id}</td>
                <td>${controller.model}</td>
                <td>${controller.manufacturer}</td>
                <td>${controller.inputs}</td>
                <td>${controller.outputs}</td>

		<td>
    		  <button onclick="editPLC(${controller.id})">
    		    Редагувати
    		  </button>
    		  <button onclick="deletePLC(${controller.id})">
        	    Видалити
   		  </button>
		</td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Відображення повідомлень
function showMessage(message, isError = false) {
    const element = document.getElementById("message");
    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}

// Додавання контролера
document.getElementById("plcForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const controller = {
        model: document.getElementById("model").value,
        manufacturer: document.getElementById("manufacturer").value,
        inputs: Number(document.getElementById("inputs").value),
        outputs: Number(document.getElementById("outputs").value)
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(controller)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.errors?.join("; ") || result.error);
        }

        showMessage("Контролер успішно додано. ID: " + result.id);
        event.target.reset();
        loadPLC();

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Видалення контролера
async function deletePLC(id) {
    if (!confirm("Ви дійсно хочете видалити цей контролер?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error);
        }

        showMessage("Контролер успішно видалено");
        loadPLC();

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Фільтрація контролерів
document.getElementById("filterButton").addEventListener("click", () => {
    const minInputs = document.getElementById("minInputs").value;

    if (minInputs === "") {
        loadPLC();
    } else {
        loadPLC(minInputs);
    }
});

// Скидання фільтра
document.getElementById("resetButton").addEventListener("click", () => {
    document.getElementById("minInputs").value = "";
    loadPLC();
});


// Редагування контролера
async function editPLC(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const controller = await response.json();

        if (!response.ok) {
            throw new Error(controller.error);
        }

        const model = prompt("Введіть модель:", controller.model);
        if (model === null) return;

        const manufacturer = prompt(
            "Введіть виробника:",
            controller.manufacturer
        );
        if (manufacturer === null) return;

        const inputs = prompt(
            "Введіть кількість входів:",
            controller.inputs
        );
        if (inputs === null) return;

        const outputs = prompt(
            "Введіть кількість виходів:",
            controller.outputs
        );
        if (outputs === null) return;

        const updatedController = {
            model: model,
            manufacturer: manufacturer,
            inputs: Number(inputs),
            outputs: Number(outputs)
        };

        const updateResponse = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedController)
        });

        const result = await updateResponse.json();

        if (!updateResponse.ok) {
            throw new Error(result.errors?.join("; ") || result.error);
        }

        showMessage("Контролер успішно оновлено");
        loadPLC();

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Початкове завантаження даних
loadPLC();

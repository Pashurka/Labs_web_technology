
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Шлях до файлу з даними
const dataFile = path.join(__dirname, "data.json");

// Читання даних
function readData() {
    const data = fs.readFileSync(dataFile, "utf8");
    return JSON.parse(data);
}


// Перевірка даних контролера
function validatePLC(body) {
    const errors = [];

    if (typeof body.model !== "string" || body.model.trim() === "") {
        errors.push("model: обов'язкове текстове поле");
    }

    if (typeof body.manufacturer !== "string" || body.manufacturer.trim() === "") {
        errors.push("manufacturer: обов'язкове текстове поле");
    }

    if (!Number.isInteger(body.inputs) || body.inputs < 0) {
        errors.push("inputs: має бути невід'ємним цілим числом");
    }

    if (!Number.isInteger(body.outputs) || body.outputs < 0) {
        errors.push("outputs: має бути невід'ємним цілим числом");
    }

    return errors;
}


// Запис даних
function writeData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 4));
}

// Головна сторінка
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Отримання всіх контролерів із можливістю фільтрації
app.get("/api/plc", (req, res) => {
    let controllers = readData();

    if (req.query.minInputs !== undefined) {
        const minInputs = Number(req.query.minInputs);

        if (!Number.isInteger(minInputs) || minInputs < 0) {
            return res.status(400).json({
                error: "minInputs має бути невід'ємним цілим числом"
            });
        }

        controllers = controllers.filter(
            controller => controller.inputs >= minInputs
        );
    }

    res.json(controllers);
});

// Редагування контролера
app.put("/api/plc/:id", (req, res) => {
    const errors = validatePLC(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            errors: errors
        });
    }

    const controllers = readData();
    const id = Number(req.params.id);

    const index = controllers.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            error: "Контролер не знайдено"
        });
    }

    controllers[index] = {
        id: id,
        model: req.body.model.trim(),
        manufacturer: req.body.manufacturer.trim(),
        inputs: req.body.inputs,
        outputs: req.body.outputs
    };

    writeData(controllers);

    res.json(controllers[index]);
});


 // Видалення контролера
app.delete("/api/plc/:id", (req, res) => {
    const controllers = readData();
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({
            error: "ID має бути цілим числом"
        });
    }

    const index = controllers.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            error: "Контролер не знайдено"
        });
    }

    const deletedController = controllers.splice(index, 1)[0];

    writeData(controllers);

    res.json({
        message: "Контролер успішно видалено",
        controller: deletedController
    });
});

// Отримання одного контролера за ID
app.get("/api/plc/:id", (req, res) => {
    const controllers = readData();
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({
            error: "ID має бути цілим числом"
        });
    }

    const controller = controllers.find(
        item => item.id === id
    );

    if (!controller) {
        return res.status(404).json({
            error: "Контролер не знайдено"
        });
    }

    res.json(controller);
});

 // Додавання нового контролера
app.post("/api/plc", (req, res) => {
    const errors = validatePLC(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            errors: errors
        });
    }

    const controllers = readData();

    const newController = {
        id: controllers.length > 0
            ? Math.max(...controllers.map(item => item.id)) + 1
            : 1,
        model: req.body.model.trim(),
        manufacturer: req.body.manufacturer.trim(),
        inputs: req.body.inputs,
        outputs: req.body.outputs
    };

    controllers.push(newController);
    writeData(controllers);

    res.status(201).json(newController);
});

app.listen(PORT, () => {
    console.log("Сервер запущено: http://localhost:" + PORT);
});

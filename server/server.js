// AI assistance: ChatGPT
// Prompt: Complete the SpendWise Express.js backend
// with expense CRUD operations and monthly budget management.

const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Validate expense details
function validateExpense(body) {
    const { title, amount, category, date } = body || {};
    const pennies = Math.round(Number(amount) * 100);

    return (
        typeof title === "string" &&
        title.trim().length > 0 &&
        typeof category === "string" &&
        category.trim().length > 0 &&
        typeof date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number.isSafeInteger(pennies) &&
        pennies > 0
    );
}

// Test API connection
app.get("/", (req, res) => {
    res.json({
        message: "SpendWise API is running"
    });
});

// Retrieve all expenses
app.get("/api/expenses", (req, res) => {
    try {
        const expenses = db.prepare(`
            SELECT * FROM expenses
            ORDER BY date DESC, id DESC
        `).all();

        res.json(expenses);
    } catch (error) {
        res.status(500).json({
            error: "Failed to retrieve expenses"
        });
    }
});

// Add a new expense
app.post("/api/expenses", (req, res) => {
    if (!validateExpense(req.body)) {
        return res.status(400).json({
            error: "Please provide valid expense details"
        });
    }

    const { title, amount, category, date } = req.body;
    const pennies = Math.round(Number(amount) * 100);

    try {
        const result = db.prepare(`
            INSERT INTO expenses (title, amount, category, date)
            VALUES (?, ?, ?, ?)
        `).run(
            title.trim(),
            pennies,
            category.trim(),
            date
        );

        res.status(201).json({
            message: "Expense added successfully",
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(500).json({
            error: "Failed to add expense"
        });
    }
});

// Update an existing expense
app.put("/api/expenses/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid expense ID"
        });
    }

    if (!validateExpense(req.body)) {
        return res.status(400).json({
            error: "Please provide valid expense details"
        });
    }

    const { title, amount, category, date } = req.body;
    const pennies = Math.round(Number(amount) * 100);

    try {
        const result = db.prepare(`
            UPDATE expenses
            SET title = ?, amount = ?, category = ?, date = ?
            WHERE id = ?
        `).run(
            title.trim(),
            pennies,
            category.trim(),
            date,
            id
        );

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Expense not found"
            });
        }

        res.json({
            message: "Expense updated successfully"
        });
    } catch (error) {
        res.status(500).json({
            error: "Failed to update expense"
        });
    }
});

// Delete an expense
app.delete("/api/expenses/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid expense ID"
        });
    }

    try {
        const result = db.prepare(`
            DELETE FROM expenses WHERE id = ?
        `).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Expense not found"
            });
        }

        res.json({
            message: "Expense deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            error: "Failed to delete expense"
        });
    }
});

// Retrieve all monthly budgets
app.get("/api/budgets", (req, res) => {
    try {
        const budgets = db.prepare(`
            SELECT * FROM budgets
            ORDER BY month DESC
        `).all();

        res.json(budgets);
    } catch (error) {
        res.status(500).json({
            error: "Failed to retrieve budgets"
        });
    }
});

// Create or update a monthly budget
app.post("/api/budgets", (req, res) => {
    const { month, amount } = req.body || {};
    const pennies = Math.round(Number(amount) * 100);

    if (
        typeof month !== "string" ||
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
        amount === null ||
        amount === undefined ||
        amount === "" ||
        !Number.isSafeInteger(pennies) ||
        pennies < 0
    ) {
        return res.status(400).json({
            error: "Please provide a valid month and budget"
        });
    }

    try {
        db.prepare(`
            INSERT INTO budgets (month, amount)
            VALUES (?, ?)
            ON CONFLICT(month)
            DO UPDATE SET amount = excluded.amount
        `).run(month, pennies);

        res.json({
            message: "Monthly budget saved successfully"
        });
    } catch (error) {
        res.status(500).json({
            error: "Failed to save budget"
        });
    }
});

// Handle unknown API routes
app.use((req, res) => {
    res.status(404).json({
        error: "Endpoint not found"
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`SpendWise server running on port ${PORT}`);
});
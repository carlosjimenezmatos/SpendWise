// AI assistance: ChatGPT
// Prompt: Create a reusable React expense form.

import { useState } from "react";

function ExpenseForm({ expense, onSave, onCancel }) {
    const [form, setForm] = useState({
        title: expense?.title || "",
        amount: expense ? expense.amount / 100 : "",
        category: expense?.category || "Food",
        date: expense?.date ||
            new Date().toISOString().slice(0, 10)
    });

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        onSave({
            ...form,
            amount: Number(form.amount)
        });
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>
                {expense ? "Edit Expense" : "Add Expense"}
            </h2>

            <label>
                Expense name
                <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                />
            </label>

            <label>
                Amount (£)
                <input
                    type="number"
                    name="amount"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleChange}
                    required
                />
            </label>

            <label>
                Category
                <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                >
                    <option>Food</option>
                    <option>Transport</option>
                    <option>Shopping</option>
                    <option>Bills</option>
                    <option>Entertainment</option>
                    <option>Health</option>
                    <option>Other</option>
                </select>
            </label>

            <label>
                Date
                <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                />
            </label>

            <button type="submit">
                Save Expense
            </button>

            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}

export default ExpenseForm;
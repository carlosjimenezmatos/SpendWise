// AI assistance: ChatGPT
// Prompt: Create a SpendWise dashboard with expense management,
// monthly budgets, search, filters and spending charts.

import { useEffect, useState } from "react";
import {
    Wallet,
    LayoutDashboard,
    Receipt,
    Plus,
    Pencil,
    Trash2,
    Search,
    PiggyBank
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import ExpenseForm from "./ExpenseForm";
import "./App.css";

const API = "http://localhost:5000/api";

const COLORS = [
    "#059669",
    "#3b82f6",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#64748b"
];

function App() {
    const [expenses, setExpenses] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [month, setMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );
    const [budgetInput, setBudgetInput] = useState("");

    async function request(endpoint, options = {}) {
        const response = await fetch(`${API}${endpoint}`, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        return data;
    }

    async function loadData() {
        try {
            const [expenseData, budgetData] = await Promise.all([
                request("/expenses"),
                request("/budgets")
            ]);

            setExpenses(expenseData);
            setBudgets(budgetData);
            setError("");
        } catch (error) {
            setError(error.message);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    const formatMoney = (amount) =>
        new Intl.NumberFormat("en-GB", {
            style: "currency",
            currency: "GBP"
        }).format(amount / 100);

    const monthlyExpenses = expenses.filter(
        expense => expense.date.startsWith(month)
    );

    const total = monthlyExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    const currentBudget = budgets.find(
        budget => budget.month === month
    );

    const budgetAmount = currentBudget?.amount ?? 0;
    const remaining = budgetAmount - total;

    const percentage = budgetAmount > 0
        ? (total / budgetAmount) * 100
        : 0;

    const categories = [
        ...new Set(expenses.map(expense => expense.category))
    ];

    const filteredExpenses = monthlyExpenses.filter(expense => {
        const matchesSearch = expense.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            category === "All" ||
            expense.category === category;

        return matchesSearch && matchesCategory;
    });

    const categoryTotals = monthlyExpenses.reduce(
        (result, expense) => {
            result[expense.category] =
                (result[expense.category] || 0) + expense.amount;

            return result;
        },
        {}
    );

    const chartData = Object.entries(categoryTotals).map(
        ([name, amount]) => ({
            name,
            value: amount / 100
        })
    );

    function openAddForm() {
        setEditingExpense(null);
        setShowForm(true);
    }

    function openEditForm(expense) {
        setEditingExpense(expense);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditingExpense(null);
    }

    async function saveExpense(form) {
        try {
            const endpoint = editingExpense
                ? `/expenses/${editingExpense.id}`
                : "/expenses";

            await request(endpoint, {
                method: editingExpense ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form)
            });

            setMonth(form.date.slice(0, 7));
            closeForm();
            await loadData();
        } catch (error) {
            setError(error.message);
        }
    }

    async function deleteExpense(id) {
        if (!window.confirm("Delete this expense?")) {
            return;
        }

        try {
            await request(`/expenses/${id}`, {
                method: "DELETE"
            });

            await loadData();
        } catch (error) {
            setError(error.message);
        }
    }

    async function saveBudget(event) {
        event.preventDefault();

        try {
            await request("/budgets", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    month,
                    amount: Number(budgetInput)
                })
            });

            setBudgetInput("");
            await loadData();
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="brand">
                    <Wallet size={30} />
                    <h1>SpendWise</h1>
                </div>

                <p className="brand-subtitle">
                    Personal Finance
                </p>

                <nav>
                    <a href="#overview">
                        <LayoutDashboard size={20} />
                        Overview
                    </a>

                    <a href="#expenses">
                        <Receipt size={20} />
                        Expenses
                    </a>

                    <a href="#budget">
                        <PiggyBank size={20} />
                        Budget
                    </a>
                </nav>
            </aside>

            <main className="dashboard" id="overview">
                <header className="dashboard-header">
                    <div>
                        <h1>Overview</h1>
                        <p>Take control of your spending.</p>
                    </div>

                    <div className="header-actions">
                        <input
                            type="month"
                            aria-label="Select month"
                            value={month}
                            onChange={event => {
                                setMonth(event.target.value);
                                setBudgetInput("");
                            }}
                            required
                        />

                        <button
                            className="primary-button"
                            onClick={openAddForm}
                        >
                            <Plus size={18} />
                            Add Expense
                        </button>
                    </div>
                </header>

                {error && (
                    <div className="error-message" role="alert">
                        {error}

                        <button onClick={() => setError("")}>
                            Dismiss
                        </button>
                    </div>
                )}

                <section className="summary-grid">
                    <article className="summary-card">
                        <PiggyBank size={24} />
                        <p>Monthly Budget</p>
                        <h2>
                            {currentBudget
                                ? formatMoney(budgetAmount)
                                : "Not set"}
                        </h2>
                    </article>

                    <article className="summary-card">
                        <Receipt size={24} />
                        <p>Total Expenses</p>
                        <h2>{formatMoney(total)}</h2>
                    </article>

                    <article className="summary-card">
                        <Wallet size={24} />
                        <p>Remaining Budget</p>

                        <h2 className={
                            currentBudget && remaining < 0
                                ? "negative"
                                : ""
                        }>
                            {currentBudget
                                ? formatMoney(remaining)
                                : "Not set"}
                        </h2>
                    </article>
                </section>

                <section className="analytics-grid">
                    <article className="chart-panel">
                        <h2>Spending by Category</h2>

                        {chartData.length > 0 ? (
                            <ResponsiveContainer
                                width="100%"
                                height={280}
                            >
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius="45%"
                                        outerRadius="75%"
                                        paddingAngle={3}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={
                                                    COLORS[
                                                        index % COLORS.length
                                                    ]
                                                }
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip
                                        formatter={value =>
                                            `£${Number(value).toFixed(2)}`
                                        }
                                    />

                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p>No expenses for this month.</p>
                        )}
                    </article>

                    <article className="budget-panel" id="budget">
                        <h2>Monthly Budget</h2>

                        <p>
                            {formatMoney(total)} spent
                            {currentBudget
                                ? ` of ${formatMoney(budgetAmount)}`
                                : ""}
                        </p>

                        <div className="budget-progress">
                            <div
                                className="budget-progress-fill"
                                style={{
                                    width: `${Math.min(percentage, 100)}%`,
                                    background:
                                        percentage > 100
                                            ? "#dc2626"
                                            : "#059669"
                                }}
                            />
                        </div>

                        <p>
                            {!currentBudget
                                ? "Set a budget to get started."
                                : budgetAmount === 0
                                    ? total > 0
                                        ? "Budget exceeded"
                                        : "Zero budget set"
                                    : `${percentage.toFixed(1)}% of budget used`}
                        </p>

                        <form
                            className="budget-form"
                            onSubmit={saveBudget}
                        >
                            <label htmlFor="budgetAmount">
                                Set monthly budget (£)
                            </label>

                            <input
                                id="budgetAmount"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Enter amount"
                                value={budgetInput}
                                onChange={event =>
                                    setBudgetInput(event.target.value)
                                }
                                required
                            />

                            <button className="primary-button">
                                Save Budget
                            </button>
                        </form>
                    </article>
                </section>

                <section className="expense-panel" id="expenses">
                    <h2>Expenses</h2>

                    <div className="filter-bar">
                        <div className="search-box">
                            <Search size={18} />

                            <input
                                type="search"
                                aria-label="Search expenses"
                                placeholder="Search expenses..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <select
                            aria-label="Filter by category"
                            value={category}
                            onChange={event =>
                                setCategory(event.target.value)
                            }
                        >
                            <option value="All">
                                All Categories
                            </option>

                            {categories.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Expense</th>
                                    <th>Category</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredExpenses.map(expense => (
                                    <tr key={expense.id}>
                                        <td>{expense.title}</td>

                                        <td>
                                            <span className="category-tag">
                                                {expense.category}
                                            </span>
                                        </td>

                                        <td>{expense.date}</td>

                                        <td>
                                            {formatMoney(expense.amount)}
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="edit-button"
                                                    aria-label={`Edit ${expense.title}`}
                                                    onClick={() =>
                                                        openEditForm(expense)
                                                    }
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    aria-label={`Delete ${expense.title}`}
                                                    onClick={() =>
                                                        deleteExpense(expense.id)
                                                    }
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredExpenses.length === 0 && (
                                    <tr>
                                        <td colSpan="5">
                                            No expenses found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {showForm && (
                    <div className="modal-overlay">
                        <div
                            className="modal"
                            role="dialog"
                            aria-modal="true"
                            aria-label={
                                editingExpense
                                    ? "Edit expense"
                                    : "Add expense"
                            }
                        >
                            <ExpenseForm
                                expense={editingExpense}
                                onSave={saveExpense}
                                onCancel={closeForm}
                            />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
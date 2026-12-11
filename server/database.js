// AI assistance: ChatGPT
// Prompt: Initialise a SQLite database for SpendWise
// with expenses and monthly budget tables.

const Database = require("better-sqlite3");
const path = require("path");

// Connect to the SQLite database
const db = new Database(
    path.join(__dirname, "spendwise.db")
);

// Create expenses table
db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK(amount > 0),
        category TEXT NOT NULL,
        date TEXT NOT NULL
    );
`);

// Create monthly budgets table
db.exec(`
    CREATE TABLE IF NOT EXISTS budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        month TEXT NOT NULL UNIQUE,
        amount INTEGER NOT NULL CHECK(amount >= 0)
    );
`);

console.log("SpendWise database initialised successfully.");

module.exports = db;
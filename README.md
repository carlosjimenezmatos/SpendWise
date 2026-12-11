
# SpendWise

## Overview

SpendWise is a personal finance web application designed to help users manage their daily expenses, create monthly budgets and monitor their spending habits through an interactive dashboard.

## Features

- Add, edit and delete expenses.
- Create and update monthly budgets.
- Calculate total spending and remaining budget.
- Visualise spending through interactive charts.
- Search expenses by name.
- Filter expenses by category and month.
- Store financial records locally.
- Responsive desktop and mobile design.

## Technologies Used

### Frontend

- React
- JavaScript
- HTML5
- CSS3
- Vite
- Recharts
- Lucide React

### Backend

- Node.js
- Express.js
- SQLite
- Better SQLite3

## Installation

Make sure Node.js, npm and Git are installed.

Clone the repository:

```bash
git clone https://github.com/carlosjimenezmatos/SpendWise.git
cd SpendWise
```

### Start the Backend

Open a terminal and run:

```bash
cd server
npm install
node server.js
```

The backend runs at http://localhost:5000.

### Start the Frontend

Open a second terminal from the SpendWise folder and run:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Database

SpendWise uses SQLite to store expenses and monthly budgets.

The database is automatically created when the backend starts. Financial amounts are stored as integer pennies to reduce rounding errors.

The database file is excluded from GitHub to protect user data.

## Project Structure

- client/ - React frontend application
- server/ - Express backend and SQLite database configuration
- README.md - Project documentation
- .gitignore - Excluded files and folders

## Project Purpose

SpendWise was developed as part of a university assessment to demonstrate full-stack web development, REST API integration, database management and responsive web design.

## AI Acknowledgement

ChatGPT was used to assist with code generation, development guidance and troubleshooting.

## References

- React: https://react.dev/
- Express.js: https://expressjs.com/
- SQLite: https://www.sqlite.org/
- Vite: https://vite.dev/
- Recharts: https://recharts.org/
- Lucide: https://lucide.dev/

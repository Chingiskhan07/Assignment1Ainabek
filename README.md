# Personal Expense Tracker

Assignment 1 — Server-Side Programming Fundamentals with Node.js  
Author: Ainabek Chingiskhan 
Group : IT-2502

Record daily spending and see where your money goes.  
The server is built with Node.js built-in modules only (no Express).

## How to run

```bash
npm start
```

For development (auto restart on file changes):

```bash
npm run dev
```

Open http://localhost:3000

## API

| Method | Path | Response | Status |
|---|---|---|---|
| GET | / | HTML page | 200 |
| GET | /style.css, /app.js | Static files | 200 |
| GET | /api/expenses | All expenses | 200 |
| GET | /api/expenses?category=food | Expenses filtered by category | 200 |
| GET | /api/expenses/:id | One expense | 200 / 404 |
| POST | /api/expenses | Create a new expense | 201 / 400 |
| other methods | /api/expenses | Method not allowed | 405 |
| any | unknown path | Not found | 404 |

Example POST body:

```json
{
  "title": "Coffee at Starbucks",
  "amount": 1500,
  "category": "food",
  "date": "2026-12-12",
  "note": "Before exam",
  "paidByCard": true
}
```

## Project structure

```
server.js            creates the server and connects modules
modules/storage.js   reads and writes data/expenses.json
modules/router.js    decides which handler runs for a request
modules/logger.js    logs every request to the terminal and logs/requests.log
data/expenses.json   expense records
public/              frontend: index.html, style.css, app.js
logs/                requests.log is created here
```

import { readFile } from 'node:fs/promises';
import { getAll, getById, create } from './storage.js';

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

async function sendFile(res, fileName, contentType) {
  const content = await readFile('public/' + fileName);
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }
  return body;
}

function validateExpense(data) {
  if (!data || typeof data !== 'object') {
    return 'Body must be a JSON object';
  }
  if (typeof data.title !== 'string' || data.title.trim() === '') {
    return 'Field "title" is required and must be a string';
  }
  if (typeof data.amount !== 'number' || data.amount <= 0) {
    return 'Field "amount" is required and must be a positive number';
  }
  if (typeof data.category !== 'string' || data.category.trim() === '') {
    return 'Field "category" is required and must be a string';
  }
  if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || isNaN(Date.parse(data.date))) {
    return 'Field "date" is required and must be a valid date (YYYY-MM-DD)';
  }
  if (data.note !== undefined && typeof data.note !== 'string') {
    return 'Field "note" must be a string';
  }
  if (data.paidByCard !== undefined && typeof data.paidByCard !== 'boolean') {
    return 'Field "paidByCard" must be true or false';
  }
  return null;
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const method = req.method;

  if (method === 'GET' && path === '/') {
    return sendFile(res, 'index.html', 'text/html; charset=utf-8');
  }

  if (method === 'GET' && path === '/style.css') {
    return sendFile(res, 'style.css', 'text/css');
  }

  if (method === 'GET' && path === '/app.js') {
    return sendFile(res, 'app.js', 'text/javascript');
  }

  if (path === '/api/expenses') {
    if (method === 'GET') {
      const expenses = await getAll();
      const category = url.searchParams.get('category');

      if (category) {
        const filtered = expenses.filter((expense) => expense.category === category);
        return sendJson(res, 200, filtered);
      }

      return sendJson(res, 200, expenses);
    }

    if (method === 'POST') {
      const body = await readBody(req);

      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON in request body' });
      }

      const error = validateExpense(data);
      if (error) {
        return sendJson(res, 400, { error: error });
      }

      const newExpense = await create({
        title: data.title,
        amount: data.amount,
        category: data.category,
        date: data.date,
        note: data.note ?? '',
        paidByCard: data.paidByCard ?? false,
      });

      return sendJson(res, 201, newExpense);
    }

    res.writeHead(405, { 'Content-Type': 'application/json', 'Allow': 'GET, POST' });
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  if (path.startsWith('/api/expenses/')) {
    const id = path.split('/')[3];

    if (method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json', 'Allow': 'GET' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }

    const expense = await getById(id);

    if (!expense) {
      return sendJson(res, 404, { error: `Expense with id ${id} not found` });
    }

    return sendJson(res, 200, expense);
  }

  if (path.startsWith('/api')) {
    return sendJson(res, 404, { error: 'Route not found' });
  }

  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<h1>404 Not Found</h1>');
}
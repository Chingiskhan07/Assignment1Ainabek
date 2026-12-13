import { readFile, writeFile } from 'node:fs/promises';

const FILE = 'data/expenses.json';

export async function getAll() {
  try {
    const text = await readFile(FILE, 'utf8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeFile(FILE, '[]');
      return [];
    }
    throw error;
  }
}

export async function getById(id) {
  const expenses = await getAll();
  return expenses.find((expense) => expense.id === id);
}

export async function create(data) {
  const expenses = await getAll();
  data.id = crypto.randomUUID();
  expenses.push(data);
  await writeFile(FILE, JSON.stringify(expenses, null, 2));
  return data;
}
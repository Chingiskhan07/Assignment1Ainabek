const form = document.getElementById('form');
const message = document.getElementById('message');
const filter = document.getElementById('filter');
const list = document.getElementById('list');

async function loadExpenses() {
  let url = '/api/expenses';
  if (filter.value) {
    url = '/api/expenses?category=' + filter.value;
  }

  const res = await fetch(url);
  const expenses = await res.json();

  list.innerHTML = '';
  for (const expense of expenses) {
    const li = document.createElement('li');
    li.textContent = `${expense.date} | ${expense.title} | ${expense.amount} KZT | ${expense.category}`;
    list.appendChild(li);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = {
    title: document.getElementById('title').value,
    amount: Number(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    date: document.getElementById('date').value,
    note: document.getElementById('note').value,
    paidByCard: document.getElementById('paidByCard').checked,
  };

  const res = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await res.json();

  if (!res.ok) {
    message.textContent = result.error;
    message.className = 'error';
    return;
  }

  message.textContent = 'Expense added!';
  message.className = 'success';
  form.reset();
  loadExpenses();
});

filter.addEventListener('change', loadExpenses);

loadExpenses();
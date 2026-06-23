import express from 'express';
import cors from 'cors';
import { readDB, writeDB } from './db.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Helper function to generate safe unique IDs
const generateId = (prefix = 'id') => {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
};

// --- EXPENSES ROUTES ---

// Get all expenses
app.get('/api/expenses', (req, res) => {
  const db = readDB();
  res.json(db.expenses);
});

// Create new expense
app.post('/api/expenses', (req, res) => {
  const { title, amount, category, date, paymentMethod, description } = req.body;
  
  if (!title || amount === undefined || !category || !date) {
    return res.status(400).json({ error: "Missing required fields: title, amount, category, date" });
  }

  const numericAmount = parseFloat(amount);
  if (isNaN(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ error: "Amount must be a positive number" });
  }

  const db = readDB();
  const newExpense = {
    id: generateId('exp'),
    title,
    amount: numericAmount,
    category,
    date,
    paymentMethod: paymentMethod || 'Cash',
    description: description || ''
  };

  db.expenses.push(newExpense);
  writeDB(db);

  res.status(201).json(newExpense);
});

// Update an existing expense
app.put('/api/expenses/:id', (req, res) => {
  const { id } = req.params;
  const { title, amount, category, date, paymentMethod, description } = req.body;

  const db = readDB();
  const expenseIndex = db.expenses.findIndex(exp => exp.id === id);

  if (expenseIndex === -1) {
    return res.status(404).json({ error: "Expense not found" });
  }

  const updatedExpense = {
    ...db.expenses[expenseIndex],
    ...(title !== undefined && { title }),
    ...(amount !== undefined && { amount: parseFloat(amount) }),
    ...(category !== undefined && { category }),
    ...(date !== undefined && { date }),
    ...(paymentMethod !== undefined && { paymentMethod }),
    ...(description !== undefined && { description })
  };

  if (isNaN(updatedExpense.amount) || updatedExpense.amount <= 0) {
    return res.status(400).json({ error: "Amount must be a positive number" });
  }

  db.expenses[expenseIndex] = updatedExpense;
  writeDB(db);

  res.json(updatedExpense);
});

// Delete an expense
app.delete('/api/expenses/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.expenses.findIndex(exp => exp.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Expense not found" });
  }

  const deletedExpense = db.expenses.splice(index, 1)[0];
  writeDB(db);

  res.json({ message: "Expense deleted successfully", deletedExpense });
});


// --- CATEGORIES ROUTES ---

// Get all categories
app.get('/api/categories', (req, res) => {
  const db = readDB();
  res.json(db.categories);
});

// Create new category
app.post('/api/categories', (req, res) => {
  const { name, color, icon } = req.body;
  if (!name || !color) {
    return res.status(400).json({ error: "Missing required fields: name, color" });
  }

  const db = readDB();
  // Check duplicates
  if (db.categories.some(cat => cat.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: "Category already exists" });
  }

  const newCategory = {
    id: generateId('cat'),
    name,
    color,
    icon: icon || 'Tag'
  };

  db.categories.push(newCategory);
  // Create matching budget with 0 default
  if (!db.budgets.some(b => b.category === name)) {
    db.budgets.push({ category: name, limit: 0 });
  }

  writeDB(db);
  res.status(201).json(newCategory);
});


// --- BUDGETS ROUTES ---

// Get all budgets
app.get('/api/budgets', (req, res) => {
  const db = readDB();
  res.json(db.budgets);
});

// Update category budgets
app.put('/api/budgets', (req, res) => {
  const { category, limit } = req.body;
  if (!category || limit === undefined) {
    return res.status(400).json({ error: "Missing required fields: category, limit" });
  }

  const numericLimit = parseFloat(limit);
  if (isNaN(numericLimit) || numericLimit < 0) {
    return res.status(400).json({ error: "Limit must be a non-negative number" });
  }

  const db = readDB();
  const budgetIndex = db.budgets.findIndex(b => b.category.toLowerCase() === category.toLowerCase());

  if (budgetIndex === -1) {
    // If not found, add it
    db.budgets.push({ category, limit: numericLimit });
  } else {
    db.budgets[budgetIndex].limit = numericLimit;
  }

  writeDB(db);
  res.json({ category, limit: numericLimit });
});


// --- SAVINGS GOALS ROUTES ---

// Get all savings goals
app.get('/api/goals', (req, res) => {
  const db = readDB();
  res.json(db.goals);
});

// Create a savings goal
app.post('/api/goals', (req, res) => {
  const { title, target, current, deadline } = req.body;
  if (!title || target === undefined) {
    return res.status(400).json({ error: "Missing required fields: title, target" });
  }

  const targetAmount = parseFloat(target);
  const currentAmount = parseFloat(current || 0);

  if (isNaN(targetAmount) || targetAmount <= 0) {
    return res.status(400).json({ error: "Target must be a positive number" });
  }

  const db = readDB();
  const newGoal = {
    id: generateId('goal'),
    title,
    target: targetAmount,
    current: currentAmount,
    deadline: deadline || null
  };

  db.goals.push(newGoal);
  writeDB(db);

  res.status(201).json(newGoal);
});

// Update a savings goal
app.put('/api/goals/:id', (req, res) => {
  const { id } = req.params;
  const { title, target, current, deadline, contribution } = req.body;

  const db = readDB();
  const goalIndex = db.goals.findIndex(g => g.id === id);

  if (goalIndex === -1) {
    return res.status(404).json({ error: "Savings goal not found" });
  }

  const currentGoal = db.goals[goalIndex];
  
  // Calculate new current contribution if specific contribution was added
  let updatedCurrent = current !== undefined ? parseFloat(current) : currentGoal.current;
  if (contribution !== undefined) {
    const contributionVal = parseFloat(contribution);
    if (!isNaN(contributionVal)) {
      updatedCurrent += contributionVal;
    }
  }

  const updatedGoal = {
    ...currentGoal,
    ...(title !== undefined && { title }),
    ...(target !== undefined && { target: parseFloat(target) }),
    current: updatedCurrent,
    ...(deadline !== undefined && { deadline })
  };

  db.goals[goalIndex] = updatedGoal;
  writeDB(db);

  res.json(updatedGoal);
});

// Delete a savings goal
app.delete('/api/goals/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.goals.findIndex(g => g.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Savings goal not found" });
  }

  const deletedGoal = db.goals.splice(index, 1)[0];
  writeDB(db);

  res.json({ message: "Savings goal deleted successfully", deletedGoal });
});

// Start Express App
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});

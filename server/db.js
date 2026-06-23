import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

const initialData = {
  expenses: [
    {
      id: "exp-1",
      title: "Apartment Rent",
      amount: 1200,
      category: "Housing",
      date: "2026-06-01",
      paymentMethod: "Bank Transfer",
      description: "Monthly rent payment"
    },
    {
      id: "exp-2",
      title: "Weekly Groceries",
      amount: 154.2,
      category: "Food",
      date: "2026-06-18",
      paymentMethod: "Credit Card",
      description: "Trader Joe's and Whole Foods"
    },
    {
      id: "exp-3",
      title: "Electricity Bill",
      amount: 85.5,
      category: "Utilities",
      date: "2026-06-10",
      paymentMethod: "Auto-Pay",
      description: "Electric utility charge"
    },
    {
      id: "exp-4",
      title: "Movie Night",
      amount: 35.0,
      category: "Entertainment",
      date: "2026-06-20",
      paymentMethod: "Debit Card",
      description: "Cinema tickets and popcorn"
    },
    {
      id: "exp-5",
      title: "Gas Refill",
      amount: 45.0,
      category: "Transportation",
      date: "2026-06-15",
      paymentMethod: "Credit Card",
      description: "Chevron gas station"
    },
    {
      id: "exp-6",
      title: "Gym Membership",
      amount: 60.0,
      category: "Health",
      date: "2026-06-05",
      paymentMethod: "Credit Card",
      description: "Monthly fitness center subscription"
    },
    {
      id: "exp-7",
      title: "Dining Out",
      amount: 78.3,
      category: "Food",
      date: "2026-06-22",
      paymentMethod: "Credit Card",
      description: "Italian restaurant dinner"
    },
    {
      id: "exp-8",
      title: "Weekly Groceries (Round 2)",
      amount: 95.4,
      category: "Food",
      date: "2026-06-11",
      paymentMethod: "Debit Card",
      description: "Local supermarket buy"
    },
    {
      id: "exp-9",
      title: "Streaming Subscriptions",
      amount: 28.99,
      category: "Entertainment",
      date: "2026-06-03",
      paymentMethod: "Auto-Pay",
      description: "Netflix & Spotify"
    },
    {
      id: "exp-10",
      title: "Public Transit Pass",
      amount: 75.0,
      category: "Transportation",
      date: "2026-06-02",
      paymentMethod: "Debit Card",
      description: "Monthly subway & bus card"
    }
  ],
  categories: [
    { id: "cat-1", name: "Housing", color: "#a855f7", icon: "Home" },
    { id: "cat-2", name: "Food", color: "#f97316", icon: "Utensils" },
    { id: "cat-3", name: "Utilities", color: "#06b6d4", icon: "Zap" },
    { id: "cat-4", name: "Entertainment", color: "#ec4899", icon: "Tv" },
    { id: "cat-5", name: "Transportation", color: "#3b82f6", icon: "Car" },
    { id: "cat-6", name: "Health", color: "#10b981", icon: "Heart" }
  ],
  budgets: [
    { category: "Housing", limit: 1500 },
    { category: "Food", limit: 500 },
    { category: "Utilities", limit: 200 },
    { category: "Entertainment", limit: 300 },
    { category: "Transportation", limit: 250 },
    { category: "Health", limit: 150 }
  ],
  goals: [
    {
      id: "goal-1",
      title: "Emergency Fund",
      target: 5000,
      current: 2500,
      deadline: "2026-12-31"
    },
    {
      id: "goal-2",
      title: "Europe Trip 2027",
      target: 3500,
      current: 1200,
      deadline: "2027-06-30"
    },
    {
      id: "goal-3",
      title: "New Desktop Monitor",
      target: 600,
      current: 450,
      deadline: "2026-08-15"
    }
  ]
};

// Help helper to read database
export function readDB() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeDB(initialData);
      return initialData;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file:", err);
    return initialData;
  }
}

// Help helper to write database
export function writeDB(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

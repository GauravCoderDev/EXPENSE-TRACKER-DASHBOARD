import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ReceiptText, Wallet, PiggyBank, Plus, TrendingUp, Calendar, User } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import BudgetPlanner from './components/BudgetPlanner';
import SavingsGoals from './components/SavingsGoals';
import ExpenseModal from './components/ExpenseModal';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [goals, setGoals] = useState([]);
  
  // Modal controllers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Initial Load Fetcher
  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      const [expRes, budRes, catRes, goalRes] = await Promise.all([
        fetch('/api/expenses'),
        fetch('/api/budgets'),
        fetch('/api/categories'),
        fetch('/api/goals')
      ]);

      if (!expRes.ok || !budRes.ok || !catRes.ok || !goalRes.ok) {
        throw new Error("Failed to load records from Express API server");
      }

      const [expData, budData, catData, goalData] = await Promise.all([
        expRes.json(),
        budRes.json(),
        catRes.json(),
        goalRes.json()
      ]);

      setExpenses(expData);
      setBudgets(budData);
      setCategories(catData);
      setGoals(goalData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Could not load data. Make sure backend server is running on port 5001.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // 2. Add / Edit Expense handler
  const handleSaveExpense = async (expenseData) => {
    try {
      let response;
      if (editingExpense) {
        // Edit Mode
        response = await fetch(`/api/expenses/${editingExpense.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expenseData)
        });
      } else {
        // Add Mode
        response = await fetch('/api/expenses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expenseData)
        });
      }

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed to save transaction");
      }

      setIsModalOpen(false);
      setEditingExpense(null);
      fetchAllData(); // Refresh list
    } catch (err) {
      alert(`Error saving transaction: ${err.message}`);
    }
  };

  const handleEditClick = (expense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense record?")) return;
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error("Failed to delete expense");

      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // 3. Budgets Update handler
  const handleUpdateBudget = async (categoryName, limitValue) => {
    try {
      const response = await fetch('/api/budgets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: categoryName, limit: limitValue })
      });

      if (!response.ok) throw new Error("Failed to update budget limit");

      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // 4. Savings Goals handlers
  const handleAddGoal = async (goalData) => {
    try {
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalData)
      });

      if (!response.ok) throw new Error("Failed to create savings goal");

      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateGoal = async (goalId, updatePayload) => {
    try {
      const response = await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload)
      });

      if (!response.ok) throw new Error("Failed to update savings goal");

      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm("Delete this savings goal? All progress will be removed.")) return;
    try {
      const response = await fetch(`/api/goals/${goalId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error("Failed to delete goal");

      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  // 5. Open Add Modal trigger
  const handleOpenAddModal = () => {
    setEditingExpense(null);
    setIsModalOpen(true);
  };

  // Render view dispatcher
  const renderViewContent = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '16px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(139, 92, 246, 0.15)',
            borderTopColor: 'var(--color-primary)',
            borderRadius: '50%',
            animation: 'fadeIn 0.6s infinite linear',
            transformOrigin: 'center'
          }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Syncing ledger assets...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="glass-card" style={{ borderColor: 'var(--color-danger)', textAlign: 'center', padding: '40px' }}>
          <h2 style={{ color: 'var(--color-danger)', marginBottom: '12px' }}>Database Connection Offline</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '450px', margin: '0 auto 20px auto' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchAllData}>Retry Connection</button>
        </div>
      );
    }

    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            expenses={expenses}
            budgets={budgets}
            categories={categories}
            goals={goals}
            onEditExpense={handleEditClick}
            onDeleteExpense={handleDeleteExpense}
            onOpenAddModal={handleOpenAddModal}
          />
        );
      case 'expenses':
        return (
          <ExpenseList
            expenses={expenses}
            categories={categories}
            onEditExpense={handleEditClick}
            onDeleteExpense={handleDeleteExpense}
            onOpenAddModal={handleOpenAddModal}
          />
        );
      case 'budgets':
        return (
          <BudgetPlanner
            expenses={expenses}
            budgets={budgets}
            categories={categories}
            onUpdateBudget={handleUpdateBudget}
          />
        );
      case 'goals':
        return (
          <SavingsGoals
            goals={goals}
            onAddGoal={handleAddGoal}
            onUpdateGoal={handleUpdateGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        );
      default:
        return <div>View not found</div>;
    }
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="app-container">
      {/* Visual background blobs for premium glow */}
      <div className="bg-blob blob-1" />
      <div className="bg-blob blob-2" />

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">
            <TrendingUp size={20} color="#fff" />
          </div>
          <span className="logo-text">FinScope</span>
        </div>

        <ul className="nav-links">
          <li
            className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </li>
          <li
            className={`nav-item ${activeView === 'expenses' ? 'active' : ''}`}
            onClick={() => setActiveView('expenses')}
          >
            <ReceiptText size={18} />
            <span>Outlays Log</span>
          </li>
          <li
            className={`nav-item ${activeView === 'budgets' ? 'active' : ''}`}
            onClick={() => setActiveView('budgets')}
          >
            <Wallet size={18} />
            <span>Budgets</span>
          </li>
          <li
            className={`nav-item ${activeView === 'goals' ? 'active' : ''}`}
            onClick={() => setActiveView('goals')}
          >
            <PiggyBank size={18} />
            <span>Savings Goals</span>
          </li>
        </ul>

      </aside>

      {/* Main content display window */}
      <main className="main-content">
        <header className="content-header">
          <div className="content-title">
            <h1>{getGreeting()}, Gaurav</h1>
            <p>Welcome back to your financial control center.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-light)', padding: '10px 16px', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <Calendar size={14} color="var(--color-secondary)" />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </header>

        {/* Active view component loaded here */}
        {renderViewContent()}
      </main>

      {/* Shared Modals */}
      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingExpense(null); }}
        onSave={handleSaveExpense}
        expense={editingExpense}
        categories={categories}
      />
    </div>
  );
}

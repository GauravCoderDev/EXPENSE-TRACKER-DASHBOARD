import React from 'react';
import { AreaTrendChart, DonutChart } from './VisualCharts';
import { IndianRupee, Wallet, PiggyBank, AlertTriangle, ArrowUpRight, ArrowDownRight, Edit2, Trash2, Home, Utensils, Zap, Tv, Car, Heart, Tag } from 'lucide-react';

// Help helper to get Lucide icons dynamically
export const getCategoryIcon = (iconName, size = 18, color = 'currentColor') => {
  switch (iconName) {
    case 'Home': return <Home size={size} color={color} />;
    case 'Utensils': return <Utensils size={size} color={color} />;
    case 'Zap': return <Zap size={size} color={color} />;
    case 'Tv': return <Tv size={size} color={color} />;
    case 'Car': return <Car size={size} color={color} />;
    case 'Heart': return <Heart size={size} color={color} />;
    default: return <Tag size={size} color={color} />;
  }
};

export default function Dashboard({
  expenses = [],
  budgets = [],
  categories = [],
  goals = [],
  onEditExpense,
  onDeleteExpense,
  onOpenAddModal
}) {
  
  // 1. Core Calculations
  const currentMonthStr = '2026-06'; // Base month for our demo
  const currentMonthExpenses = expenses.filter(exp => exp.date.startsWith(currentMonthStr));
  
  const totalSpent = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);

  // Goal Progress Aggregates
  const totalGoalTarget = goals.reduce((sum, g) => sum + g.target, 0);
  const totalGoalSaved = goals.reduce((sum, g) => sum + g.current, 0);
  const savingsPct = totalGoalTarget > 0 ? Math.round((totalGoalSaved / totalGoalTarget) * 100) : 0;

  // Previous Month aggregate for comparison (May 2026)
  const prevMonthStr = '2026-05';
  const prevMonthExpenses = expenses.filter(exp => exp.date.startsWith(prevMonthStr));
  const prevMonthTotal = prevMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  // Percent change
  const changePct = prevMonthTotal > 0 ? ((totalSpent - prevMonthTotal) / prevMonthTotal) * 100 : 0;

  // 2. Prepare Donut Chart Data (Group by category)
  const donutData = categories.map(cat => {
    const spent = currentMonthExpenses
      .filter(exp => exp.category === cat.name)
      .reduce((sum, exp) => sum + exp.amount, 0);
    return {
      label: cat.name,
      value: spent,
      color: cat.color
    };
  });

  // 3. Prepare Area Chart Data (Daily Trend for June 2026)
  // Fill all days in June up to June 23 (current mock date)
  const dailyDataMap = {};
  for (let i = 1; i <= 23; i++) {
    const dayStr = i < 10 ? `0${i}` : `${i}`;
    dailyDataMap[`2026-06-${dayStr}`] = 0;
  }
  
  // Populate with values
  currentMonthExpenses.forEach(exp => {
    const dateKey = exp.date.substring(0, 10);
    if (dailyDataMap[dateKey] !== undefined) {
      dailyDataMap[dateKey] += exp.amount;
    }
  });

  // Convert to chart array
  const trendData = Object.keys(dailyDataMap).sort().map(dateKey => {
    const day = dateKey.split('-')[2];
    return {
      label: `June ${parseInt(day)}`,
      value: dailyDataMap[dateKey]
    };
  });

  // Get most recent 5 transactions
  const recentTransactions = [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div>
      {/* Metrics Cards Grid */}
      <div className="summary-grid">
        {/* Metric 1 */}
        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Month Spent</span>
            <div className="stat-icon primary">
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="stat-value">₹{totalSpent.toFixed(2)}</div>
          <div className="stat-meta">
            {changePct !== 0 ? (
              <>
                <span className={`stat-change ${changePct > 0 ? 'down' : 'up'}`}>
                  {changePct > 0 ? <ArrowUpRight size={14} style={{ display: 'inline' }} /> : <ArrowDownRight size={14} style={{ display: 'inline' }} />}
                  {Math.abs(changePct).toFixed(1)}%
                </span>
                <span>vs last month</span>
              </>
            ) : (
              <span>Start of records</span>
            )}
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Monthly Limit</span>
            <div className="stat-icon secondary">
              <Wallet size={20} />
            </div>
          </div>
          <div className="stat-value">₹{totalBudget.toFixed(0)}</div>
          <div className="stat-meta">
            <span>Budget usage: </span>
            <span style={{ fontWeight: 700, color: totalSpent > totalBudget ? 'var(--color-danger)' : 'var(--color-success)' }}>
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Savings Goals</span>
            <div className="stat-icon success">
              <PiggyBank size={20} />
            </div>
          </div>
          <div className="stat-value">₹{totalGoalSaved.toFixed(0)}</div>
          <div className="stat-meta">
            <span>Saved {savingsPct}% of ₹{totalGoalTarget.toFixed(0)} target</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Budget Status</span>
            <div className={`stat-icon ${totalSpent > totalBudget ? 'warning' : 'success'}`}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="stat-value" style={{ fontSize: '1.25rem', paddingTop: '10px' }}>
            {totalSpent > totalBudget ? 'Over Budget!' : 'On Track'}
          </div>
          <div className="stat-meta">
            {totalSpent > totalBudget ? (
              <span style={{ color: 'var(--color-danger)' }}>Exceeded by ₹{(totalSpent - totalBudget).toFixed(0)}</span>
            ) : (
              <span style={{ color: 'var(--color-success)' }}>₹{(totalBudget - totalSpent).toFixed(0)} remaining</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Charts & Split Layout */}
      <div className="dashboard-layout">
        {/* Trend Area Chart */}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <div>
              <h3>Daily Expense Trend</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '2px' }}>June 2026 cumulative daily outlays</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={onOpenAddModal}>
              + Add Outlay
            </button>
          </div>
          <div style={{ marginTop: '20px' }}>
            <AreaTrendChart data={trendData} />
          </div>
        </div>

        {/* Donut Category Chart */}
        <div className="glass-card">
          <div className="chart-header">
            <h3>Category Outlays</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', height: '100%', paddingBottom: '20px' }}>
            <DonutChart data={donutData} />
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="glass-card recent-transactions-card">
        <div className="card-title-row">
          <h3>Recent Outlays</h3>
          <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>Showing latest 5 entries</span>
        </div>

        <div className="transaction-list">
          {recentTransactions.length > 0 ? (
            recentTransactions.map(tx => {
              // Find matching category object
              const catObj = categories.find(c => c.name === tx.category) || {};
              const catColor = catObj.color || 'var(--text-muted)';
              const catIcon = catObj.icon || 'Tag';

              return (
                <div key={tx.id} className="transaction-item">
                  <div className="tx-info">
                    <div className="tx-category-icon" style={{ backgroundColor: `${catColor}15`, color: catColor }}>
                      {getCategoryIcon(catIcon, 18, catColor)}
                    </div>
                    <div className="tx-details">
                      <span className="tx-title">{tx.title}</span>
                      <span className="tx-meta">{tx.category} • {tx.paymentMethod}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                      <span className="tx-amount expense">₹{tx.amount.toFixed(2)}</span>
                      <span className="tx-meta">{new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    
                    <div className="action-btns">
                      <button className="icon-btn edit" onClick={() => onEditExpense(tx)} title="Edit Entry">
                        <Edit2 size={14} />
                      </button>
                      <button className="icon-btn delete" onClick={() => onDeleteExpense(tx.id)} title="Delete Entry">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              No expenses recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Edit3, Check, X, AlertOctagon } from 'lucide-react';
import { getCategoryIcon } from './Dashboard';

export default function BudgetPlanner({
  expenses = [],
  budgets = [],
  categories = [],
  onUpdateBudget
}) {
  const [editingCategory, setEditingCategory] = useState(null); // name of category being edited
  const [editLimit, setEditLimit] = useState('');
  const [error, setError] = useState('');

  const currentMonthStr = '2026-06';
  const currentMonthExpenses = expenses.filter(exp => exp.date.startsWith(currentMonthStr));

  const startEdit = (categoryName, currentLimit) => {
    setEditingCategory(categoryName);
    setEditLimit(currentLimit.toString());
    setError('');
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    setEditLimit('');
    setError('');
  };

  const handleSave = (categoryName) => {
    const limitNum = parseFloat(editLimit);
    if (isNaN(limitNum) || limitNum < 0) {
      setError('Please enter a valid limit');
      return;
    }

    onUpdateBudget(categoryName, limitNum);
    setEditingCategory(null);
    setEditLimit('');
    setError('');
  };

  return (
    <div className="glass-card">
      <div className="card-title-row" style={{ marginBottom: '32px' }}>
        <div>
          <h3>Monthly Category Budgets</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
            Set monthly allocations for June 2026 and monitor spending thresholds
          </p>
        </div>
      </div>

      <div className="budget-grid">
        {categories.map(cat => {
          // Find matching budget
          const budgetObj = budgets.find(b => b.category.toLowerCase() === cat.name.toLowerCase()) || { limit: 0 };
          const limit = budgetObj.limit;

          // Calculate current month spent in this category
          const spent = currentMonthExpenses
            .filter(exp => exp.category.toLowerCase() === cat.name.toLowerCase())
            .reduce((sum, exp) => sum + exp.amount, 0);

          const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
          const isOverBudget = spent > limit;

          // Get progress bar color
          let progressColor = 'var(--color-success)'; // green
          if (percent >= 80 && percent <= 100) {
            progressColor = 'var(--color-warning)'; // orange
          } else if (percent > 100) {
            progressColor = 'var(--color-danger)'; // red
          }

          const isEditing = editingCategory === cat.name;

          return (
            <div key={cat.id} className="glass-card budget-card" style={{ borderColor: isOverBudget ? 'rgba(239, 68, 68, 0.25)' : 'var(--border-light)' }}>
              
              {/* Header: Name, Edit details */}
              <div className="budget-info-row">
                <div className="budget-cat-name" style={{ color: cat.color }}>
                  {getCategoryIcon(cat.icon, 20, cat.color)}
                  <span>{cat.name}</span>
                </div>
                
                {/* Limit Editor Controls */}
                {isEditing ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>₹</span>
                      <input
                        type="number"
                        className="form-control btn-sm"
                        value={editLimit}
                        onChange={(e) => setEditLimit(e.target.value)}
                        style={{ width: '80px', padding: '4px 8px', height: '28px' }}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSave(cat.name);
                          if (e.key === 'Escape') cancelEdit();
                        }}
                      />
                      <button className="icon-btn edit" onClick={() => handleSave(cat.name)} style={{ padding: '4px' }}>
                        <Check size={14} color="var(--color-success)" />
                      </button>
                      <button className="icon-btn delete" onClick={cancelEdit} style={{ padding: '4px' }}>
                        <X size={14} color="var(--color-danger)" />
                      </button>
                    </div>
                    {error && <span style={{ fontSize: '0.65rem', color: 'var(--color-danger)' }}>{error}</span>}
                  </div>
                ) : (
                  <div className="budget-limit-edit" onClick={() => startEdit(cat.name, limit)}>
                    Limit: ₹{limit.toFixed(0)} <Edit3 size={10} style={{ marginLeft: '4px', display: 'inline' }} />
                  </div>
                )}
              </div>

              {/* Math summary */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
                <div>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{spent.toFixed(0)}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}> spent</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: percent > 100 ? 'var(--color-danger)' : 'var(--text-muted)', fontWeight: 600 }}>
                  {percent}%
                </div>
              </div>

              {/* Progress visual bar */}
              <div className="budget-progress-container">
                <div className="budget-progress-bar">
                  <div
                    className="budget-progress-fill"
                    style={{
                      width: `${Math.min(percent, 100)}%`,
                      backgroundColor: progressColor,
                      boxShadow: percent > 100 ? '0 0 8px var(--color-danger)' : 'none'
                    }}
                  />
                </div>
                
                <div className="budget-math">
                  {limit > 0 ? (
                    isOverBudget ? (
                      <span className="budget-warning">
                        <AlertOctagon size={12} /> Over limit by ₹{(spent - limit).toFixed(0)}
                      </span>
                    ) : (
                      <span>₹{(limit - spent).toFixed(0)} remaining</span>
                    )
                  ) : (
                    <span style={{ color: 'var(--text-dim)', fontSize: '0.72rem' }}>No threshold limit set.</span>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}

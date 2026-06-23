import React, { useState } from 'react';
import { PiggyBank, Plus, Check, X, Calendar, Trash2 } from 'lucide-react';

export default function SavingsGoals({
  goals = [],
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newCurrent, setNewCurrent] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [formError, setFormError] = useState('');

  // Track which goal is receiving a contribution inline
  const [contributeGoalId, setContributeGoalId] = useState(null);
  const [contributionVal, setContributionVal] = useState('');
  const [contribError, setContribError] = useState('');

  // 1. Add Goal Submit
  const handleAddSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!newTitle.trim()) {
      setFormError('Please enter a goal title');
      return;
    }

    const targetNum = parseFloat(newTarget);
    if (isNaN(targetNum) || targetNum <= 0) {
      setFormError('Target must be a positive number');
      return;
    }

    const currentNum = parseFloat(newCurrent || '0');
    if (isNaN(currentNum) || currentNum < 0) {
      setFormError('Starting savings must be non-negative');
      return;
    }

    onAddGoal({
      title: newTitle.trim(),
      target: targetNum,
      current: currentNum,
      deadline: newDeadline || null
    });

    // Reset form
    setNewTitle('');
    setNewTarget('');
    setNewCurrent('');
    setNewDeadline('');
    setShowAddForm(false);
  };

  // 2. Contribute Submit
  const handleContributionSubmit = (goalId) => {
    setContribError('');
    const amt = parseFloat(contributionVal);
    
    if (isNaN(amt) || amt <= 0) {
      setContribError('Enter positive amount');
      return;
    }

    onUpdateGoal(goalId, { contribution: amt });
    setContributeGoalId(null);
    setContributionVal('');
  };

  // SVG Progress Ring calculations
  const r = 45;
  const circumference = 2 * Math.PI * r; // ~282.74

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h3>Financial Savings Goals</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
            Fund your dreams, set targets, and track milestones
          </p>
        </div>
        {!showAddForm && (
          <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
            + Create Goal
          </button>
        )}
      </div>

      <div className="goals-grid">
        {/* Create Goal Card Form */}
        {showAddForm && (
          <div className="glass-card goal-card" style={{ borderColor: 'var(--color-primary)' }}>
            <div className="goal-header">
              <h4 style={{ color: 'var(--color-primary)' }}>New Savings Target</h4>
              <button className="icon-btn delete" onClick={() => setShowAddForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {formError && (
                <div style={{ color: 'var(--color-danger)', fontSize: '0.75rem', fontWeight: 600 }}>
                  {formError}
                </div>
              )}

              <div className="form-group" style={{ marginBottom: '8px' }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Goal Title</label>
                <input
                  type="text"
                  className="form-control btn-sm"
                  placeholder="e.g. New Laptop"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ marginBottom: '8px' }}>
                  <label className="form-label" style={{ fontSize: '0.7rem' }}>Target (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control btn-sm"
                    placeholder="2000"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '8px' }}>
                  <label className="form-label" style={{ fontSize: '0.7rem' }}>Saved (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control btn-sm"
                    placeholder="0"
                    value={newCurrent}
                    onChange={(e) => setNewCurrent(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '8px' }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Target Date</label>
                <input
                  type="date"
                  className="form-control btn-sm"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                />
              </div>

              <div className="form-actions" style={{ marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Existing Savings Goals Cards */}
        {goals.map(goal => {
          const percent = goal.target > 0 ? Math.min(Math.round((goal.current / goal.target) * 100), 100) : 0;
          const strokeOffset = circumference - (percent / 100) * circumference;
          
          const isCompleted = goal.current >= goal.target;
          const isContributeActive = contributeGoalId === goal.id;

          return (
            <div key={goal.id} className="glass-card goal-card" style={{ borderColor: isCompleted ? 'rgba(16, 185, 129, 0.25)' : 'var(--border-light)' }}>
              
              {/* Header */}
              <div className="goal-header">
                <div>
                  <span className="goal-title">{goal.title}</span>
                  {goal.deadline && (
                    <div className="goal-deadline" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={10} />
                      Target: {new Date(goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  )}
                </div>
                
                <button className="icon-btn delete" onClick={() => onDeleteGoal(goal.id)} title="Delete Goal">
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Progress Ring Graphic */}
              <div className="goal-visualization">
                <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                  {/* Background Track */}
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="transparent"
                    stroke="rgba(255, 255, 255, 0.03)"
                    strokeWidth="8"
                  />
                  {/* Glowing Accent Progress Fill */}
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="transparent"
                    stroke={isCompleted ? "var(--color-success)" : "var(--color-secondary)"}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    strokeLinecap="round"
                    style={{
                      transition: 'stroke-dashoffset 0.5s ease-in-out',
                      filter: isCompleted ? 'drop-shadow(0 0 4px rgba(16, 185, 129, 0.3))' : 'drop-shadow(0 0 4px rgba(6, 182, 212, 0.3))'
                    }}
                  />
                </svg>

                {/* Text overlay */}
                <div className="goal-progress-text">
                  <div className="goal-pct" style={{ color: isCompleted ? 'var(--color-success)' : 'var(--text-main)' }}>
                    {percent}%
                  </div>
                  <div className="goal-val">
                    ₹{goal.current.toFixed(0)} / ₹{goal.target.toFixed(0)}
                  </div>
                </div>
              </div>

              {/* Footer / Contributions UI */}
              <div className="goal-footer">
                {isContributeActive ? (
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input
                        type="number"
                        min="1"
                        className="form-control btn-sm"
                        placeholder="Add sum"
                        value={contributionVal}
                        onChange={(e) => setContributionVal(e.target.value)}
                        style={{ height: '32px', flex: 1 }}
                        autoFocus
                      />
                      <button className="btn btn-primary btn-sm" onClick={() => handleContributionSubmit(goal.id)} style={{ height: '32px', padding: '0 8px' }}>
                        <Check size={14} />
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setContributeGoalId(null); setContribError(''); }} style={{ height: '32px', padding: '0 8px' }}>
                        <X size={14} />
                      </button>
                    </div>
                    {contribError && <span style={{ fontSize: '0.65rem', color: 'var(--color-danger)', marginTop: '2px', display: 'block' }}>{contribError}</span>}
                  </div>
                ) : (
                  <>
                    {!isCompleted ? (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1, gap: '4px' }}
                        onClick={() => setContributeGoalId(goal.id)}
                      >
                        <Plus size={12} /> Add Savings
                      </button>
                    ) : (
                      <div style={{
                        flex: 1,
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-success)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textAlign: 'center',
                        padding: '6px'
                      }}>
                        Goal Achieved! 🎉
                      </div>
                    )}
                  </>
                )}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}

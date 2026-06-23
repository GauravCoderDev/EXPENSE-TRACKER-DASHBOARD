import React, { useState } from 'react';
import { Search, Filter, ArrowUpDown, Edit2, Trash2 } from 'lucide-react';
import { getCategoryIcon } from './Dashboard';

export default function ExpenseList({
  expenses = [],
  categories = [],
  onEditExpense,
  onDeleteExpense,
  onOpenAddModal
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('date-desc'); // date-desc, date-asc, amount-desc, amount-asc

  // 1. Filter Logic
  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.title.toLowerCase().includes(search.toLowerCase()) || 
                          (exp.description && exp.description.toLowerCase().includes(search.toLowerCase()));
    
    const matchesCategory = selectedCategory === '' || exp.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // 2. Sort Logic
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.date) - new Date(a.date);
    }
    if (sortBy === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    }
    if (sortBy === 'amount-desc') {
      return b.amount - a.amount;
    }
    if (sortBy === 'amount-asc') {
      return a.amount - b.amount;
    }
    return 0;
  });

  return (
    <div className="glass-card">
      <div className="card-title-row" style={{ marginBottom: '24px' }}>
        <div>
          <h3>Outlays Log</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '2px' }}>
            List and manage all your historical expenditures
          </p>
        </div>
        <button className="btn btn-primary" onClick={onOpenAddModal}>
          + New Outlay
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '40px' }}
          />
          <Search
            size={18}
            color="var(--text-dim)"
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
        </div>

        {/* Category Filter */}
        <div style={{ position: 'relative' }}>
          <select
            className="form-control"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ paddingLeft: '36px' }}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
          <Filter
            size={16}
            color="var(--text-dim)"
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
        </div>

        {/* Sort selector */}
        <div style={{ position: 'relative', gridColumn: 'span 1' }}>
          <select
            className="form-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ paddingLeft: '36px' }}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
          </select>
          <ArrowUpDown
            size={16}
            color="var(--text-dim)"
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
        </div>
        
        {/* Total Results Counter */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          {sortedExpenses.length} entries found
        </div>
      </div>

      {/* Expenses Table */}
      <div className="table-responsive">
        {sortedExpenses.length > 0 ? (
          <table className="expense-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Outlay Description</th>
                <th>Category</th>
                <th>Method</th>
                <th>Notes</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedExpenses.map(exp => {
                const catObj = categories.find(c => c.name === exp.category) || {};
                const catColor = catObj.color || 'var(--text-muted)';
                const catIcon = catObj.icon || 'Tag';

                return (
                  <tr key={exp.id}>
                    {/* Date */}
                    <td>
                      {new Date(exp.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    
                    {/* Title */}
                    <td style={{ fontWeight: 600 }}>{exp.title}</td>
                    
                    {/* Category Badge */}
                    <td>
                      <span className="cat-badge" style={{ backgroundColor: `${catColor}15`, color: catColor, borderColor: `${catColor}30` }}>
                        {getCategoryIcon(catIcon, 12, catColor)}
                        {exp.category}
                      </span>
                    </td>
                    
                    {/* Payment Method */}
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {exp.paymentMethod}
                    </td>

                    {/* Notes */}
                    <td style={{ color: 'var(--text-dim)', fontSize: '0.82rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={exp.description}>
                      {exp.description || '—'}
                    </td>
                    
                    {/* Amount */}
                    <td style={{ fontWeight: 700, textAlign: 'right', fontSize: '0.95rem', fontFamily: 'var(--font-heading)' }}>
                      ₹{exp.amount.toFixed(2)}
                    </td>
                    
                    {/* Action buttons */}
                    <td>
                      <div className="action-btns" style={{ justifyContent: 'center' }}>
                        <button className="icon-btn edit" onClick={() => onEditExpense(exp)} title="Edit">
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn delete" onClick={() => onDeleteExpense(exp.id)} title="Delete">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '0.95rem' }}>No outlays match your filter options.</p>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: '12px' }} onClick={() => { setSearch(''); setSelectedCategory(''); }}>
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

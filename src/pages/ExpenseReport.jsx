import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AddExpenseModal from '../components/AddExpenseModal';
import './ExpensesReport.css';

const ExpensesReport = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [reports, setReports] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    remainingBalance: 0,
    categoryExpenses: {},
    monthlyTrend: []
  });
  const [filters, setFilters] = useState({
    category: 'All',
    startDate: '',
    endDate: '',
    page: 1
  });

  const categories = ['All', 'Food', 'Transportation', 'Entertainment', 'Healthcare', 'Shopping', 'Bills', 'Education', 'Travel', 'Other'];

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (!token || !userData) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchExpensesAndReports();
    } catch (err) {
      console.error("Error parsing user data:", err);
      navigate("/login");
    }
  }, [navigate]);

  const fetchExpensesAndReports = async () => {
    try {
      const token = localStorage.getItem("token");
      
      // Fetch expenses
      const expensesResponse = await fetch(
        `http://localhost:8080/api/finance/expenses?page=${filters.page}&category=${filters.category}&startDate=${filters.startDate}&endDate=${filters.endDate}`,
        {
          headers: { "Authorization": `Bearer ${token}` }
        }
      );
      
      // Fetch reports
      const reportsResponse = await fetch("http://localhost:8080/api/finance/reports", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (expensesResponse.ok && reportsResponse.ok) {
        const expensesData = await expensesResponse.json();
        const reportsData = await reportsResponse.json();
        
        setExpenses(expensesData.expenses || []);
        setReports(reportsData);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (expenseData) => {
    setModalLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/finance/add-expense", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(expenseData),
      });

      const data = await response.json();

      if (response.ok) {
        setShowAddExpenseModal(false);
        fetchExpensesAndReports(); // Refresh data
      } else {
        alert(data.message || "Failed to add expense");
      }
    } catch (error) {
      console.error("Add expense error:", error);
      alert("Network error. Please try again.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:8080/api/finance/expense/${expenseId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        fetchExpensesAndReports(); // Refresh data
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete expense");
      }
    } catch (error) {
      console.error("Delete expense error:", error);
      alert("Network error. Please try again.");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Food: '🍔', Transportation: '🚗', Entertainment: '🎬', Healthcare: '🏥',
      Shopping: '🛍️', Bills: '📄', Education: '📚', Travel: '✈️', Other: '📦'
    };
    return icons[category] || '📦';
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your reports...</p>
      </div>
    );
  }

  return (
    <div className="expenses-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo" onClick={() => navigate('/dashboard')}>
            <div className="logo-icon">$</div>
            <h1 className="logo-text">Smart AI Finance</h1>
          </div>
          <div className="user-section">
            <span className="user-name">Welcome, {user?.name}!</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="expenses-main">
        {/* Navigation */}
        <nav className="page-nav">
          <button onClick={() => navigate('/dashboard')} className="nav-btn">
            ← Back to Dashboard
          </button>
          <h1 className="page-title">Expenses & Reports</h1>
        </nav>

        {/* Summary Cards */}
        <section className="summary-cards">
          <div className="summary-card income-summary">
            <div className="summary-icon">💰</div>
            <div className="summary-info">
              <h3>Total Income</h3>
              <p className="summary-value">{formatCurrency(reports.totalIncome)}</p>
            </div>
          </div>
          <div className="summary-card expense-summary">
            <div className="summary-icon">💸</div>
            <div className="summary-info">
              <h3>Total Expenses</h3>
              <p className="summary-value">{formatCurrency(reports.totalExpenses)}</p>
            </div>
          </div>
          <div className="summary-card balance-summary">
            <div className="summary-icon">📈</div>
            <div className="summary-info">
              <h3>Remaining Balance</h3>
              <p className="summary-value">{formatCurrency(reports.remainingBalance)}</p>
            </div>
          </div>
        </section>

        {/* Category Breakdown */}
        <section className="category-breakdown">
          <h2>Expenses by Category</h2>
          <div className="category-grid">
            {Object.entries(reports.categoryExpenses || {}).map(([category, amount]) => (
              <div key={category} className="category-card">
                <div className="category-header">
                  <span className="category-icon">{getCategoryIcon(category)}</span>
                  <span className="category-name">{category}</span>
                </div>
                <div className="category-amount">{formatCurrency(amount)}</div>
                <div className="category-percentage">
                  {reports.totalExpenses > 0 
                    ? `${((amount / reports.totalExpenses) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Filters and Add Expense */}
        <section className="expenses-section">
          <div className="section-header">
            <h2>Expense Transactions</h2>
            <button 
              className="add-expense-btn"
              onClick={() => setShowAddExpenseModal(true)}
            >
              <span className="btn-icon">➕</span>
              Add Expense
            </button>
          </div>

          <div className="filters">
            <select 
              value={filters.category} 
              onChange={(e) => setFilters({...filters, category: e.target.value})}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({...filters, startDate: e.target.value})}
              placeholder="Start Date"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({...filters, endDate: e.target.value})}
              placeholder="End Date"
            />
            <button onClick={fetchExpensesAndReports} className="filter-btn">
              Apply Filters
            </button>
          </div>

          <div className="expenses-list">
            {expenses.length > 0 ? (
              expenses.map((expense) => (
                <div key={expense._id} className="expense-item">
                  <div className="expense-info">
                    <div className="expense-header">
                      <span className="expense-icon">{getCategoryIcon(expense.category)}</span>
                      <h4>{expense.description}</h4>
                    </div>
                    <div className="expense-details">
                      <span className="expense-category">{expense.category}</span>
                      <span className="expense-date">
                        {new Date(expense.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="expense-actions">
                    <div className="expense-amount">-{formatCurrency(expense.amount)}</div>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteExpense(expense._id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-expenses">
                <div className="no-expenses-icon">📊</div>
                <h3>No expenses found</h3>
                <p>Start tracking your expenses to see detailed reports</p>
                <button 
                  className="add-first-expense-btn"
                  onClick={() => setShowAddExpenseModal(true)}
                >
                  Add Your First Expense
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={showAddExpenseModal}
        onClose={() => setShowAddExpenseModal(false)}
        onSave={handleAddExpense}
        loading={modalLoading}
      />
    </div>
  );
};

export default ExpensesReport;
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import IncomeSetupModal from "../components/IncomeSetupModal";
import AddExpenseModal from "../components/AddExpenseModal";
import BudgetSetupModal from "../components/BudgetSetupModal"; 
import ReportsModal from "../components/ReportsModal";
import InvestmentChatbot from "../components/InvestmentChatbot";
import Sidebar from "../components/Sidebar";
import AttachmentModal from "../components/AttachmentModal"; // ✅ Added
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// Optional budget modal
import "../dashboard.css";
import "../App.css";


export default function Dashboard() {
  const navigate = useNavigate();

  // User & loading states
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Income modal
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  // Expenses modal
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [expenseModalLoading, setExpenseModalLoading] = useState(false);

  // Budget modal (optional)
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);

  // Attachment modal
  const [showAttachmentModal, setShowAttachmentModal] = useState(false); // ✅ Added
  const [currentAttachments, setCurrentAttachments] = useState([]); // ✅ Added

  // Dashboard stats
  const [stats, setStats] = useState({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsGoal: 0,
    remainingBalance: 0
  });

  const [recentTransactions, setRecentTransactions] = useState([]);

  // --- AUTH CHECK & FETCH DASHBOARD DATA ---
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (!token || !userData) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchDashboardData();
    } catch (err) {
      console.error("Error parsing user data:", err);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/finance/dashboard-data", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        if (data.isNewUser) {
          setIsNewUser(true);
          setShowIncomeModal(true);
        } else {
          setStats({
            totalBalance: data.totalBalance,
            monthlyIncome: data.monthlyIncome,
            monthlyExpenses: data.monthlyExpenses,
            savingsGoal: data.savingsGoal,
            remainingBalance: data.remainingBalance,
            categoryExpenses: data.categoryExpenses || {}
          });
          setRecentTransactions(data.recentExpenses || []);
        }
      } else {
        console.error("Failed to fetch dashboard data:", data.message);
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- INCOME SETUP ---
  const handleSaveIncome = async (incomeData) => {
    setModalLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/finance/setup-income", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(incomeData),
      });
      const data = await response.json();
      if (response.ok) {
        setShowIncomeModal(false);
        setIsNewUser(false);
        fetchDashboardData();
      } else {
        toast.error(data.message || "Failed to save income data"); // ✅ updated to toast
      }
    } catch (error) {
      console.error("Save income error:", error);
      toast.error("Network error. Please try again."); // ✅ updated to toast
    } finally {
      setModalLoading(false);
    }
  };

  // --- EXPENSES SETUP ---
  const handleAddExpense = () => setShowAddExpenseModal(true);

  const saveExpense = async (expenseData) => {
    setExpenseModalLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/finance/add-expense", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(expenseData)
      });
  
      const data = await response.json();
  
      if (response.ok) {
        setShowAddExpenseModal(false);
        fetchDashboardData();
        toast.success("Expense added successfully! 🎉");
        return data.expense;
      } else {
        toast.error(data.message || "Failed to add expense");
        return null;
      }
    } catch (err) {
      console.error("Add expense error:", err);
      toast.error("Network error. Please try again.");
      return null;
    } finally {
      setExpenseModalLoading(false);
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
        fetchDashboardData();
      } else {
        const data = await response.json();
        toast.error(data.message || "Failed to delete expense"); // ✅ updated to toast
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error. Please try again."); // ✅ updated to toast
    }
  };

  // --- VIEW ATTACHMENTS ---
  const handleViewAttachments = async (expenseId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:8080/api/attachments/${expenseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentAttachments(data);
        setShowAttachmentModal(true);
      } else {
        toast.error(data.message || "Failed to fetch attachments");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error. Could not fetch attachments");
    }
  };

  const getInvestmentAdvice = async (message) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8080/api/finance/ai-investment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ userMessage: message })
      });
      const data = await res.json();
      return data.response;
    } catch (err) {
      console.error(err);
      return "Failed to get AI recommendation";
    }
  };
  
  // --- BUDGET SETUP ---
  const saveBudget = async ({ monthlyBudget }) => {
    setBudgetLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/finance/set-budget", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ monthlyBudget })
      });
      const data = await response.json();
      if (response.ok) {
        setShowBudgetModal(false);
        fetchDashboardData();
      } else {
        toast.error(data.message || "Failed to save budget"); // ✅ updated to toast
      }
    } catch (err) {
      console.error("Save budget error:", err);
      toast.error("Network error. Please try again."); // ✅ updated to toast
    } finally {
      setBudgetLoading(false);
    }
  };

  // --- OTHER HANDLERS ---
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'INR' }).format(amount || 0);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Food: '🍔', Transportation: '🚗', Entertainment: '🎬', Healthcare: '🏥',
      Shopping: '🛍️', Bills: '📄', Education: '📚', Travel: '✈️', Other: '📦'
    };
    return icons[category] || '📦';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", minHeight: "100vh" ,maxWidth: "100vw"}}>
    {/* ✅ Sidebar */}
    <Sidebar />
    <div className="dashboard-container dashboard-main">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo" onClick={() => navigate('/dashboard')}>
            <div className="logo-icon">$</div>
            <button className="logo-button" onClick={() => window.location.reload()}><h1 className="logo-text">Smart AI Finance</h1></button>
          </div>
          <div className="user-section">
            <span className="user-name">Welcome, {user?.name}!</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
          
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Stats Cards */}
        <section className="stats-grid">
          <div className="stat-card balance-card small-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>Current Balance</h3>
              <p className="stat-value">{formatCurrency(stats.remainingBalance)}</p>
            </div>
          </div>
          <div className="stat-card income-card small-card">
            <div className="stat-icon">📈</div>
            <div className="stat-info">
              <h3>Monthly Income</h3>
              <p className="stat-value">{formatCurrency(stats.monthlyIncome)}</p>
            </div>
          </div>
          <div className="stat-card expense-card small-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>Monthly Expenses</h3>
              <p className="stat-value">{formatCurrency(stats.monthlyExpenses)}</p>
            </div>
          </div>
          <div className="stat-card savings-card small-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <h3>Savings Goal</h3>
              <p className="stat-value">{Math.round(stats.savingsGoal)}%</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min(100, stats.savingsGoal)}%` }}></div>
              </div>
            </div>
          </div>
        </section>
        

        {/* Quick Actions */}
        <section className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="action-btn add-income" onClick={() => setShowIncomeModal(true)}>
              <span className="action-icon">➕</span> Update Income
            </button>
            <button className="action-btn add-expense" onClick={handleAddExpense}>
              <span className="action-icon">➖</span> Add Expense
            </button>
            <button onClick={() => setShowReportsModal(true)} className="action-btn view-reports">
              <span className="action-icon">📋</span>
              View Reports
            </button>

            <button className="action-btn set-budget" onClick={() => setShowBudgetModal(true)}>
              <span className="action-icon">🎯</span> Set Budget
            </button>
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="recent-transactions">
          <h2>Recent Expenses</h2>
          <div className="transactions-list">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((tx, idx) => (
                <div key={idx} className="transaction-item">
                  <div className="transaction-info">
                    <h4>{tx.description}</h4>
                    <span className="transaction-category">{tx.category}</span>
                    <span className="transaction-date">{new Date(tx.date).toLocaleDateString()}</span>
                  </div>
                  <div className="transaction-amount negative">
                    -{formatCurrency(tx.amount)}
                    <button className="delete-btn" onClick={() => handleDeleteExpense(tx._id)}>🗑️</button>
                    <button className="view-attachment-btn" onClick={() => handleViewAttachments(tx._id)}>📎 View</button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-transactions">
                <p>No expenses recorded yet</p>
                <button className="add-first-expense" onClick={handleAddExpense}>Add your first expense</button>
              </div>
            )}
          </div>
        </section>

        {/* AI Insights */}
        <section className="ai-insights">
          <h2>AI Financial Insights</h2>
          <div className="insights-grid">
            <div className="insight-card">
              <div className="insight-icon">🤖</div>
              <div className="insight-content">
                <h4>Spending Analysis</h4>
                <p>
                  {stats.monthlyExpenses > 0 
                    ? `You've spent ${formatCurrency(stats.monthlyExpenses)} this month. Your remaining balance is ${formatCurrency(stats.remainingBalance)}.`
                    : "Start tracking your expenses to get personalized insights!"}
                </p>
              </div>
            </div>
            <div className="insight-card">
              <div className="insight-icon">💡</div>
              <div className="insight-content">
                <h4>Savings Recommendation</h4>
                <p>
                  {stats.remainingBalance > 0 
                    ? `Great job! You have ${formatCurrency(stats.remainingBalance)} left this month. Consider setting aside some for savings.`
                    : "Set up your monthly income and start tracking expenses to see savings opportunities."}
                </p>
              </div>
            </div>
            <div className="insight-card">
              <div className="insight-icon">📊</div>
              <div className="insight-content">
                <h4>Budget Status</h4>
                <p>
                  {stats.monthlyIncome > 0 
                    ? `You're using ${((stats.monthlyExpenses / stats.monthlyIncome) * 100).toFixed(1)}% of your monthly income.`
                    : "Set up your monthly income to track your budget status."}
                </p>
              </div>
            </div>
            
          </div>
        </section>

      </main>

      {/* Modals */}
      <IncomeSetupModal
        isOpen={showIncomeModal}
        onClose={() => { if (!isNewUser) setShowIncomeModal(false); }}
        onSave={handleSaveIncome}
        loading={modalLoading}
      />
      <AddExpenseModal
        isOpen={showAddExpenseModal}
        onClose={() => setShowAddExpenseModal(false)}
        onSave={saveExpense}
        loading={expenseModalLoading}
      />
      <BudgetSetupModal
        isOpen={showBudgetModal}
        onClose={() => setShowBudgetModal(false)}
        onSave={saveBudget}
        loading={budgetLoading}
        initialBudget={stats.totalBalance}
      />
      <ReportsModal
        isOpen={showReportsModal}
        onClose={() => setShowReportsModal(false)}
        reports={{
          totalIncome: stats.monthlyIncome,
          totalExpenses: stats.monthlyExpenses,
          remainingBalance: stats.remainingBalance,
          categoryExpenses: stats.categoryExpenses || {}
        }}
      />
      <AttachmentModal
        isOpen={showAttachmentModal}
        onClose={() => setShowAttachmentModal(false)}
        attachments={currentAttachments}
      />
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <InvestmentChatbot />
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <div className="footer-logo-icon">$</div>
            <span className="footer-logo-text">Smart AI Finance Management</span>
          </div>
          <p className="footer-text">
            © {new Date().getFullYear()} Smart AI Finance Management. Revolutionizing personal finance with artificial intelligence.
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}

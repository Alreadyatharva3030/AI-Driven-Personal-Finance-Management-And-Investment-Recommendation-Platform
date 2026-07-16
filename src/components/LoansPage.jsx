import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import './LoansPage.css';

const LoansPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loans, setLoans] = useState([]);
  const [showAddLoanModal, setShowAddLoanModal] = useState(false);
  const [loanType, setLoanType] = useState('lent'); // 'lent' or 'borrowed'
  
  const [formData, setFormData] = useState({
    personName: '',
    amount: '',
    description: '',
    dueDate: '',
    status: 'pending'
  });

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
      fetchLoans();
    } catch (err) {
      console.error("Error parsing user data:", err);
      navigate("/login");
    }
  }, [navigate]);

  const fetchLoans = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/loans", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setLoans(data);
      }
    } catch (error) {
      console.error("Fetch loans error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLoan = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/loans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, type: loanType })
      });

      if (response.ok) {
        setShowAddLoanModal(false);
        setFormData({ personName: '', amount: '', description: '', dueDate: '', status: 'pending' });
        fetchLoans();
      }
    } catch (error) {
      console.error("Add loan error:", error);
    }
  };

  const handleUpdateStatus = async (loanId, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:8080/api/loans/${loanId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        fetchLoans();
      }
    } catch (error) {
      console.error("Update loan error:", error);
    }
  };

  const handleDeleteLoan = async (loanId) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:8080/api/loans/${loanId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        fetchLoans();
      }
    } catch (error) {
      console.error("Delete loan error:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const lentLoans = loans.filter(loan => loan.type === 'lent');
  const borrowedLoans = loans.filter(loan => loan.type === 'borrowed');

  const totalLent = lentLoans.reduce((sum, loan) => loan.status === 'pending' ? sum + loan.amount : sum, 0);
  const totalBorrowed = borrowedLoans.reduce((sum, loan) => loan.status === 'pending' ? sum + loan.amount : sum, 0);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="main-content-wrapper">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      <button className={`hamburger-btn ${sidebarOpen ? 'open' : ''}`} onClick={toggleSidebar}>
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className="main-content">
        <div className="loans-container">
          <header className="dashboard-header">
            <div className="header-content">
              <div className="logo">
                <div className="logo-icon">💰</div>
                <h1 className="logo-text">Loans & Borrowings</h1>
              </div>
              <div className="user-section">
                <span className="user-name">Welcome, {user?.name}!</span>
                <button className="logout-btn" onClick={() => {
                  localStorage.clear();
                  navigate("/login");
                }}>Logout</button>
              </div>
            </div>
          </header>

          <main className="loans-main">
            {/* Summary Cards */}
            <section className="loans-summary">
              <div className="summary-card lent-card">
                <div className="summary-icon">💸</div>
                <div className="summary-info">
                  <h3>Money Lent</h3>
                  <p className="summary-value">{formatCurrency(totalLent)}</p>
                  <span className="summary-count">{lentLoans.filter(l => l.status === 'pending').length} pending</span>
                </div>
              </div>
              <div className="summary-card borrowed-card">
                <div className="summary-icon">📥</div>
                <div className="summary-info">
                  <h3>Money Borrowed</h3>
                  <p className="summary-value">{formatCurrency(totalBorrowed)}</p>
                  <span className="summary-count">{borrowedLoans.filter(l => l.status === 'pending').length} pending</span>
                </div>
              </div>
              <div className="summary-card net-card">
                <div className="summary-icon">⚖️</div>
                <div className="summary-info">
                  <h3>Net Balance</h3>
                  <p className="summary-value">{formatCurrency(totalLent - totalBorrowed)}</p>
                  <span className="summary-count">
                    {totalLent > totalBorrowed ? 'You are owed' : totalBorrowed > totalLent ? 'You owe' : 'Balanced'}
                  </span>
                </div>
              </div>
            </section>

            {/* Add Loan Button */}
            <section className="add-loan-section">
              <button className="add-loan-btn lent-btn" onClick={() => {
                setLoanType('lent');
                setShowAddLoanModal(true);
              }}>
                <span>➕</span> I Lent Money
              </button>
              <button className="add-loan-btn borrowed-btn" onClick={() => {
                setLoanType('borrowed');
                setShowAddLoanModal(true);
              }}>
                <span>➕</span> I Borrowed Money
              </button>
            </section>

            {/* Loans Lists */}
            <div className="loans-lists">
              {/* Money Lent */}
              <section className="loans-section">
                <h2>💸 Money You Lent</h2>
                <div className="loans-grid">
                  {lentLoans.length > 0 ? (
                    lentLoans.map((loan) => (
                      <div key={loan._id} className={`loan-card ${loan.status}`}>
                        <div className="loan-header">
                          <h3>{loan.personName}</h3>
                          <span className={`status-badge ${loan.status}`}>
                            {loan.status}
                          </span>
                        </div>
                        <div className="loan-amount">{formatCurrency(loan.amount)}</div>
                        <p className="loan-description">{loan.description}</p>
                        <div className="loan-date">
                          Due: {new Date(loan.dueDate).toLocaleDateString()}
                        </div>
                        <div className="loan-actions">
                          {loan.status === 'pending' && (
                            <button 
                              className="action-btn received-btn"
                              onClick={() => handleUpdateStatus(loan._id, 'received')}
                            >
                              ✓ Received
                            </button>
                          )}
                          <button 
                            className="action-btn delete-btn-loan"
                            onClick={() => handleDeleteLoan(loan._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-loans">
                      <p>No money lent yet</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Money Borrowed */}
              <section className="loans-section">
                <h2>📥 Money You Borrowed</h2>
                <div className="loans-grid">
                  {borrowedLoans.length > 0 ? (
                    borrowedLoans.map((loan) => (
                      <div key={loan._id} className={`loan-card ${loan.status}`}>
                        <div className="loan-header">
                          <h3>{loan.personName}</h3>
                          <span className={`status-badge ${loan.status}`}>
                            {loan.status}
                          </span>
                        </div>
                        <div className="loan-amount">{formatCurrency(loan.amount)}</div>
                        <p className="loan-description">{loan.description}</p>
                        <div className="loan-date">
                          Due: {new Date(loan.dueDate).toLocaleDateString()}
                        </div>
                        <div className="loan-actions">
                          {loan.status === 'pending' && (
                            <button 
                              className="action-btn repaid-btn"
                              onClick={() => handleUpdateStatus(loan._id, 'repaid')}
                            >
                              ✓ Repaid
                            </button>
                          )}
                          <button 
                            className="action-btn delete-btn-loan"
                            onClick={() => handleDeleteLoan(loan._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-loans">
                      <p>No money borrowed yet</p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>

      {/* Add Loan Modal */}
      {showAddLoanModal && (
        <div className="modal-overlay">
          <div className="modal-content loan-modal">
            <div className="modal-header">
              <h2>{loanType === 'lent' ? '💸 Money Lent' : '📥 Money Borrowed'}</h2>
              <button className="modal-close" onClick={() => setShowAddLoanModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddLoan} className="loan-form">
              <div className="form-group">
                <label>Person Name *</label>
                <input
                  type="text"
                  value={formData.personName}
                  onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
                  required
                  placeholder="Enter name"
                />
              </div>
              <div className="form-group">
                <label>Amount *</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add details..."
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Due Date *</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddLoanModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoansPage;
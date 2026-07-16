import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Budget.css';

const Budget = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [budget, setBudget] = useState({
    monthlyBudget: 0,
    allocated: 0,
    remaining: 0,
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
      fetchBudgetData();
    } catch (err) {
      console.error("Error parsing user data:", err);
      navigate("/login");
    }
  }, [navigate]);

  const fetchBudgetData = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8080/api/finance/budget", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBudget(data);
      }
    } catch (error) {
      console.error("Fetch budget error:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
  };

  if (loading) return <p>Loading budget...</p>;

  return (
    <div className="budget-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo" onClick={() => navigate('/dashboard')}>
            <div className="logo-icon">$</div>
            <h1 className="logo-text">Smart AI Finance</h1>
          </div>
          <div className="user-section">
            <span className="user-name">Welcome, {user?.name}!</span>
            <button className="logout-btn" onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/login");
            }}>Logout</button>
          </div>
        </div>
      </header>

      <div className="budget-main">
        <h1>Budget Overview</h1>
        <div className="budget-cards">
          <div className="budget-card">
            <h3>Monthly Budget</h3>
            <p>{formatCurrency(budget.monthlyBudget)}</p>
          </div>
          <div className="budget-card allocated">
            <h3>Allocated</h3>
            <p>{formatCurrency(budget.allocated)}</p>
          </div>
          <div className="budget-card remaining">
            <h3>Remaining</h3>
            <p>{formatCurrency(budget.remaining)}</p>
          </div>
        </div>

        <section className="budget-actions">
          <button className="btn-primary" onClick={() => navigate('/budget/setup')}>
            Set / Update Budget
          </button>
        </section>
      </div>
    </div>
  );
};

export default Budget;

import React, { useState } from 'react';
import './IncomeSetupModal.css';

const IncomeSetupModal = ({ isOpen, onClose, onSave, loading = false }) => {
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [savingsGoal, setSavingsGoal] = useState('');
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!monthlyIncome || parseFloat(monthlyIncome) <= 0) {
      newErrors.monthlyIncome = 'Please enter a valid monthly income';
    }
    
    if (savingsGoal && parseFloat(savingsGoal) < 0) {
      newErrors.savingsGoal = 'Savings goal cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    onSave({
      monthlyIncome: parseFloat(monthlyIncome),
      savingsGoal: savingsGoal ? parseFloat(savingsGoal) : 0
    });
  };

  const formatCurrency = (value) => {
    if (!value) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content income-setup-modal">
        <div className="modal-header">
          <div className="welcome-icon">💰</div>
          <h2>Welcome to Smart AI Finance!</h2>
          <p>Let's set up your financial profile to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="income-setup-form">
          <div className="form-group">
            <label htmlFor="monthlyIncome">
              Monthly Income <span className="required">*</span>
            </label>
            <div className="input-wrapper">
              <span className="currency-symbol">$</span>
              <input
                type="number"
                id="monthlyIncome"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder="5000"
                min="0"
                step="0.01"
                disabled={loading}
              />
            </div>
            {errors.monthlyIncome && (
              <span className="error-text">{errors.monthlyIncome}</span>
            )}
            <small className="hint">Enter your total monthly income after taxes</small>
          </div>

          <div className="form-group">
            <label htmlFor="savingsGoal">
              Monthly Savings Goal <span className="optional">(Optional)</span>
            </label>
            <div className="input-wrapper">
              <span className="currency-symbol">$</span>
              <input
                type="number"
                id="savingsGoal"
                value={savingsGoal}
                onChange={(e) => setSavingsGoal(e.target.value)}
                placeholder="1000"
                min="0"
                step="0.01"
                disabled={loading}
              />
            </div>
            {errors.savingsGoal && (
              <span className="error-text">{errors.savingsGoal}</span>
            )}
            <small className="hint">How much would you like to save each month?</small>
          </div>

          {monthlyIncome && (
            <div className="preview-card">
              <h4>Summary:</h4>
              <div className="preview-row">
                <span>Monthly Income:</span>
                <span className="amount">{formatCurrency(monthlyIncome)}</span>
              </div>
              {savingsGoal && (
                <div className="preview-row">
                  <span>Savings Goal:</span>
                  <span className="amount">{formatCurrency(savingsGoal)}</span>
                </div>
              )}
              <div className="preview-row highlight">
                <span>Available for Expenses:</span>
                <span className="amount">
                  {formatCurrency(monthlyIncome - (savingsGoal || 0))}
                </span>
              </div>
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Maybe Later
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Setting up...
                </>
              ) : (
                'Get Started'
              )}
            </button>
          </div>
        </form>

        <div className="modal-footer">
          <p>💡 <strong>Tip:</strong> You can always update these values later from your dashboard</p>
        </div>
      </div>
    </div>
  );
};

export default IncomeSetupModal;
import React, { useState, useEffect } from "react";
import "./BudgetSetupModal.css";

const BudgetSetupModal = ({ isOpen, onClose, onSave, loading = false, initialBudget = 0 }) => {
  const [monthlyBudget, setMonthlyBudget] = useState(initialBudget);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMonthlyBudget(initialBudget);
      setError("");
    }
  }, [isOpen, initialBudget]);

  const validate = () => {
    if (!monthlyBudget || parseFloat(monthlyBudget) <= 0) {
      setError("Please enter a valid budget amount");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ monthlyBudget: parseFloat(monthlyBudget) });
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content budget-modal">
        <div className="modal-header">
          <div className="budget-icon">💰</div>
          <h2>Set Monthly Budget</h2>
          <p>Define your monthly spending limit to stay on track</p>
        </div>

        <form className="budget-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="budget">Monthly Budget <span className="required">*</span></label>
            <div className="input-wrapper">
              <span className="currency-symbol"></span>
              <input
                type="number"
                id="budget"
                min="0"
                step="0.01"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                placeholder="e.g., 2000"
                disabled={loading}
              />
            </div>
            {error && <span className="error-text">{error}</span>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={handleClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Budget"}
            </button>
          </div>
        </form>

        <div className="modal-footer">
          <p>💡 Tip: Setting a monthly budget helps you manage expenses effectively</p>
        </div>
      </div>
    </div>
  );
};

export default BudgetSetupModal;

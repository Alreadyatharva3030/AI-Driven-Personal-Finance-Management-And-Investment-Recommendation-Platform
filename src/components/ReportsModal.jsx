import React from "react";
import "./ReportsModal.css";

const ReportsModal = ({ isOpen, onClose, reports }) => {
  if (!isOpen) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount || 0);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Food: "🍔",
      Transportation: "🚗",
      Entertainment: "🎬",
      Healthcare: "🏥",
      Shopping: "🛍️",
      Bills: "📄",
      Education: "📚",
      Travel: "✈️",
      Other: "📦",
    };
    return icons[category] || "📦";
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content reports-modal">
        <div className="modal-header">
          <div className="reports-icon">📊</div>
          <h2>Detailed Reports</h2>
          <p>Analyze your income, expenses, and category breakdown</p>
        </div>

        <section className="reports-summary">
          <div className="report-item">
            <span>Total Income:</span>
            <span>{formatCurrency(reports.totalIncome)}</span>
          </div>
          <div className="report-item">
            <span>Total Expenses:</span>
            <span>{formatCurrency(reports.totalExpenses)}</span>
          </div>
          <div className="report-item">
            <span>Remaining Balance:</span>
            <span>{formatCurrency(reports.remainingBalance)}</span>
          </div>
        </section>

        <section className="reports-category">
          <h3>Expenses by Category</h3>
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
                    : "0%"}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="modal-actions">
          <button className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsModal;

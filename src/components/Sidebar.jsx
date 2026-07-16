import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleNavigation = (path) => {
    navigate(path);
    if (window.innerWidth <= 768 && toggleSidebar) toggleSidebar(); // close on mobile
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">$</div>
            <span className="sidebar-logo-text">Smart Finance</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}>✕</button>
        </div>

        {/* Sidebar Buttons */}
        <nav className="sidebar-nav">
          <button className="sidebar-button" onClick={() => handleNavigation('/dashboard')}>
            🏠 Home
          </button><br></br>
          <button className="sidebar-button" onClick={() => handleNavigation('/reports')}>
            📊 Reports
          </button><br></br>
          <button className="sidebar-button" onClick={() => handleNavigation('/chatbot')}>
            🤖 AI Chatbot
          </button><br></br>
          <button className="sidebar-button" onClick={() => handleNavigation('/loans')}>
            💰 Loans & Borrowings
          </button><br></br>
        </nav>

        {/* Sidebar Footer/User Info */}
        <div className="sidebar-footer">
          <div className="sidebar-user-info">
            <div className="sidebar-user-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="sidebar-user-details">
              <span className="sidebar-user-name">{user?.name || 'User'}</span>
              <span className="sidebar-user-email">{user?.email || 'user@example.com'}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

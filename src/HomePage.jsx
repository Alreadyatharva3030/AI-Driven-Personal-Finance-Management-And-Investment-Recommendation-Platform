import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';



import './App.css';
import'./pages/login';

 

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      emoji: "💰",
      title: "Smart Expense Tracking",
      description: "AI-powered categorization automatically sorts your transactions and identifies spending patterns."
    },
    {
      emoji: "📊",
      title: "Investment Intelligence", 
      description: "Get personalized portfolio recommendations based on your risk tolerance and financial goals."
    },
    {
      emoji: "🤖",
      title: "AI Financial Advisor",
      description: "Real-time insights and actionable advice to optimize your financial health and wealth growth."
    }
  ];

  const stats = [
    { emoji: "👥", value: "50K+", label: "Active Users" },
    { emoji: "📈", value: "$2.5B+", label: "Assets Managed" },
    { emoji: "⭐", value: "4.9★", label: "User Rating" },
  ];

  return (
  
      
      <div className="container">
        {/* Animated Background Elements */}
        <div className="background-elements">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
          <div className="blob blob-4"></div>
        </div>

        {/* Header */}
        <header className="header">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">$</div>
              <button className="logo-button" onClick={() => window.location.reload()}>
              <h1 className="logo-text">Smart AI Finance Management</h1></button>
            </div>
         
        
            <button onClick={() => navigate("/login")}className="sign-in-btn">Sign In</button>
            <button onClick={() => navigate("/register")} className="sign-in-btn1">Register</button>
            
          </div>
         
        </header>

        {/* Hero Section */}
        <main className="main">
          <div className="hero-content">
            
            
            <h2 className="hero-title">
              <span className="hero-title-line1">Revolutionary</span>
              <span className="hero-title-line2">Financial AI</span>
            </h2>
            
            <p className="hero-description">
              Transform your financial future with AI-powered insights, automated investing, 
              and personalized wealth management strategies.
            </p>
            
            

            {/* Stats */}
            <div className="stats-grid1">
              {stats.map((stat, index) => (
                <div key={index} className="stat-item">
                  <span className="stat-emoji">{stat.emoji}</span>
                  <span className="stat-value">{stat.value}</span>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Features Section */}
        <section id="features" className="features-section">
        <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
          <div className="features-container">
            <div className="features-header">
              <h3 className="features-title">Powered by Intelligence</h3>
              <p className="features-description">
                Experience the future of personal finance with cutting-edge AI technology
              </p>
            </div>

            <div className="features-grid">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className={`feature-card ${activeFeature === index ? 'active' : ''}`}
                  onMouseEnter={() => setActiveFeature(index)}
                >
                  <div className="feature-icon">
                    {feature.emoji}
                  </div>
                  
                  <h4 className="feature-title">
                    {feature.title}
                  </h4>
                  
                  <p className="feature-description">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-container">
            <div className="cta-card">
              <h3 className="cta-title">
                Ready to Transform Your Finances?
              </h3>
              <p className="cta-description">
                Join thousands of users who've already optimized their financial future with AI
              </p>
              <button onClick={() => navigate("/login")} className="cta-button">
                Get Started Free
                <span className="arrow">→</span>
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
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
   
  );
}
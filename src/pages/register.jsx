import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import "../Register.css";
import "../App.css";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // check password match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:8080/api/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      console.log("✅ Registered:", res.data);

      // redirect to login after success
      navigate("/login");
    } catch (err) {
      console.error("❌ Registration error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Network error. Please try again later.");
    }
  };

  return (
    <div className="register-container">
      <header className="header register-header">
        <div className="header-content">
          <div className="logo" onClick={() => navigate("/")}>
            <div className="logo-icon">$</div>
            <h1 className="logo-text">Smart AI Finance Management</h1>
          </div>
        </div>
      </header>

      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      <div className="register-card">
        <div className="back-home" onClick={() => navigate("/")}>
          ← Home
        </div>

        <div className="register-logo">$</div>
        <h1 className="register-title">Create an Account</h1>
        <p className="register-subtitle">Join Smart AI Finance Management</p>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <form onSubmit={handleSubmit} className="register-form">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          <button type="submit" className="register-btn">
            Register
          </button>
        </form>

        <p className="register-footer">
          Already have an account?{" "}
          <span className="login-link" onClick={() => navigate("/login")}>
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
}

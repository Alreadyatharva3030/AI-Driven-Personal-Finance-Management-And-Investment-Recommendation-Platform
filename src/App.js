import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../src/HomePage';
import Login from './pages/login';
import Register from './pages/register';
import Dashboard from './pages/dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Catch all route - redirect to home */}
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  );
}

export default App;
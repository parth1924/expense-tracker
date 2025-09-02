import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading, true/false = determined
  
  useEffect(() => {
    // Check authentication status on app load
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    // Clear invalid auth state
    if (token && !user) {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      return;
    }
    
    if (!token || !user) {
      setIsAuthenticated(false);
      return;
    }

    // Validate token format (basic check)
    try {
      JSON.parse(user);
      setIsAuthenticated(true);
    } catch (e) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsAuthenticated(false);
    }
  };

  // Function to update authentication state
  const updateAuthState = (authStatus) => {
    setIsAuthenticated(authStatus);
  };

  // Show loading while determining auth status
  if (isAuthenticated === null) {
    return (
      <div style={{
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={!isAuthenticated ? 
              <Login updateAuthState={updateAuthState} /> : 
              <Navigate to="/dashboard" replace />
            } 
          />
          <Route 
            path="/register" 
            element={!isAuthenticated ? 
              <Register updateAuthState={updateAuthState} /> : 
              <Navigate to="/dashboard" replace />
            } 
          />
          <Route 
            path="/dashboard" 
            element={isAuthenticated ? 
              <Dashboard updateAuthState={updateAuthState} /> : 
              <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/add-expense" 
            element={isAuthenticated ? 
              <AddExpense /> : 
              <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/edit-expense/:id" 
            element={isAuthenticated ? 
              <AddExpense /> : 
              <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/" 
            element={isAuthenticated ? 
              <Navigate to="/dashboard" replace /> : 
              <Navigate to="/login" replace />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
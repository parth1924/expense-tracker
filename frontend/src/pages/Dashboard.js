import React, { useState, useEffect } from 'react';
import { expenseAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import ExpenseItem from '../components/ExpenseItem';

function Dashboard({ updateAuthState }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      console.log('Fetching expenses...'); // Debug log
      const response = await expenseAPI.getAll();
      console.log('Expenses response:', response.data); // Debug log
      
      // Ensure we have an array
      const expensesData = Array.isArray(response.data) ? response.data : [];
      setExpenses(expensesData);
      console.log('Set expenses count:', expensesData.length); // Debug log
    } catch (err) {
      console.error('Error fetching expenses:', err);
      if (err.response?.status === 401) {
        // Token might be expired, logout user
        handleLogout();
      } else {
        setError('Failed to fetch expenses: ' + (err.response?.data?.message || err.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (expenseId) => {
    try {
      console.log('Deleting expense ID:', expenseId); // Debug log
      await expenseAPI.delete(expenseId);
      console.log('Delete API call successful'); // Debug log
      
      // Remove from state
      setExpenses(expenses.filter(expense => expense.id !== expenseId));
      console.log('Removed from state, remaining expenses:', expenses.length - 1); // Debug log
      
      // Optionally refresh the list from server to verify
      // fetchExpenses();
    } catch (err) {
      console.error('Error deleting expense:', err);
      setError('Failed to delete expense: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthState(false);
    navigate('/login');
  };

  const totalAmount = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Poppins, sans-serif'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
          textAlign: 'center'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(102, 126, 234, 0.3)',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{
            fontSize: '1.2rem',
            color: '#667eea',
            fontWeight: '600',
            margin: '0'
          }}>Loading your expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(30px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-5px); }
          }
          
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
          }
          
          .floating-bg {
            position: absolute;
            width: 100%;
            height: 100%;
            overflow: hidden;
            pointer-events: none;
            top: 0;
            left: 0;
          }
          
          .bg-circle {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.08);
            animation: float 8s ease-in-out infinite;
          }
          
          .bg-circle:nth-child(1) {
            width: 120px;
            height: 120px;
            top: 10%;
            left: 80%;
            animation-delay: 0s;
          }
          
          .bg-circle:nth-child(2) {
            width: 80px;
            height: 80px;
            top: 70%;
            left: 10%;
            animation-delay: 3s;
          }
          
          .bg-circle:nth-child(3) {
            width: 100px;
            height: 100px;
            top: 30%;
            left: 5%;
            animation-delay: 6s;
          }
        `}
      </style>
      
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        fontFamily: 'Poppins, sans-serif',
        position: 'relative'
      }}>
        {/* Floating background elements */}
        <div className="floating-bg">
          <div className="bg-circle"></div>
          <div className="bg-circle"></div>
          <div className="bg-circle"></div>
        </div>

        {/* Main Content */}
        <div style={{
          padding: '20px',
          maxWidth: '1200px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 2
        }}>
          {/* Header */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            padding: '30px 40px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            marginBottom: '30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            animation: 'fadeInUp 0.6s ease-out'
          }}>
            <div>
              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                margin: '0 0 5px 0',
                lineHeight: '1.2'
              }}>
                Expense Tracker
              </h1>
              <p style={{
                fontSize: '1.1rem',
                color: '#666',
                margin: '0',
                fontWeight: '400'
              }}>
                Welcome, {user.firstName} {user.lastName}
              </p>
            </div>
            <div style={{
              display: 'flex',
              gap: '15px',
              animation: 'slideInRight 0.8s ease-out'
            }}>
              <button 
                onClick={() => navigate('/add-expense')}
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #28a745, #20c997)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(40, 167, 69, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>➕</span>
                Add Expense
              </button>
              <button 
                onClick={handleLogout}
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #dc3545, #c82333)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(220, 53, 69, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>🚪</span>
                Logout
              </button>
            </div>
          </div>

          {error && (
            <div style={{
              background: 'linear-gradient(135deg, #ff6b6b, #ff8e8e)',
              color: 'white',
              padding: '20px',
              borderRadius: '16px',
              marginBottom: '30px',
              fontSize: '1rem',
              fontWeight: '500',
              textAlign: 'center',
              animation: 'fadeInUp 0.4s ease-out',
              boxShadow: '0 10px 30px rgba(255, 107, 107, 0.3)'
            }}>
              {error}
            </div>
          )}

          {/* Total Amount Card */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            padding: '30px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            marginBottom: '30px',
            textAlign: 'center',
            animation: 'fadeInUp 0.7s ease-out',
            border: '1px solid rgba(102, 126, 234, 0.1)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '15px',
              marginBottom: '10px'
            }}>
              <span style={{
                fontSize: '2.5rem',
                animation: 'pulse 2s ease-in-out infinite'
              }}>💰</span>
              <h2 style={{
                fontSize: '1.8rem',
                fontWeight: '600',
                color: '#333',
                margin: '0'
              }}>
                Total Expenses
              </h2>
            </div>
            <div style={{
              fontSize: '3rem',
              fontWeight: '700',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              margin: '10px 0'
            }}>
              ₹{totalAmount.toFixed(2)}
            </div>
            <p style={{
              color: '#666',
              margin: '0',
              fontSize: '1rem'
            }}>
              From {expenses.length} transactions
            </p>
          </div>

          {/* Expenses List */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            padding: '30px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            animation: 'fadeInUp 0.8s ease-out'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '25px',
              borderBottom: '2px solid rgba(102, 126, 234, 0.1)',
              paddingBottom: '20px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '1.8rem' }}>📋</span>
                <h3 style={{
                  fontSize: '1.5rem',
                  fontWeight: '600',
                  color: '#333',
                  margin: '0'
                }}>
                  Your Expenses ({expenses.length})
                </h3>
              </div>
              
              {expenses.length > 0 && (
                <div style={{
                  background: 'rgba(102, 126, 234, 0.1)',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  color: '#667eea'
                }}>
                  {expenses.length} transaction{expenses.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>

            {expenses.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: '#666'
              }}>
                <div style={{
                  fontSize: '4rem',
                  marginBottom: '20px',
                  opacity: '0.5'
                }}>
                  📝
                </div>
                <h4 style={{
                  fontSize: '1.3rem',
                  fontWeight: '600',
                  color: '#333',
                  margin: '0 0 10px 0'
                }}>
                  No expenses yet!
                </h4>
                <p style={{
                  fontSize: '1rem',
                  margin: '0 0 30px 0',
                  lineHeight: '1.6'
                }}>
                  Start tracking your expenses by adding your first transaction.
                </p>
                <button 
                  onClick={() => navigate('/add-expense')}
                  style={{
                    padding: '15px 30px',
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  Add Your First Expense
                </button>
              </div>
            ) : (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '15px'
              }}>
                {expenses.map(expense => (
                  <ExpenseItem 
                    key={expense.id} 
                    expense={expense} 
                    onDelete={handleDelete}
                    onEdit={(id) => navigate(`/edit-expense/${id}`)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats - if there are expenses */}
          {expenses.length > 0 && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
              marginTop: '30px'
            }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '16px',
                padding: '25px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                animation: 'fadeInUp 0.9s ease-out'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📊</div>
                <h4 style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#333',
                  margin: '0 0 5px 0'
                }}>
                  Average per Transaction
                </h4>
                <p style={{
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  color: '#667eea',
                  margin: '0'
                }}>
                  ₹{expenses.length > 0 ? (totalAmount / expenses.length).toFixed(2) : '0.00'}
                </p>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '16px',
                padding: '25px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                animation: 'fadeInUp 1s ease-out'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🎯</div>
                <h4 style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#333',
                  margin: '0 0 5px 0'
                }}>
                  Highest Expense
                </h4>
                <p style={{
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  color: '#764ba2',
                  margin: '0'
                }}>
                  ₹{expenses.length > 0 ? Math.max(...expenses.map(e => parseFloat(e.amount || 0))).toFixed(2) : '0.00'}
                </p>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '16px',
                padding: '25px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                animation: 'fadeInUp 1.1s ease-out'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📈</div>
                <h4 style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#333',
                  margin: '0 0 5px 0'
                }}>
                  This Month
                </h4>
                <p style={{
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  color: '#f093fb',
                  margin: '0'
                }}>
                  {expenses.length} expenses
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Decorative elements */}
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          fontSize: '2rem',
          opacity: '0.2',
          zIndex: '1',
          animation: 'float 5s ease-in-out infinite'
        }}>
          💳
        </div>
        
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          fontSize: '2rem',
          opacity: '0.2',
          zIndex: '1',
          animation: 'float 6s ease-in-out infinite',
          animationDelay: '2s'
        }}>
          💸
        </div>

        <style>
          {`
            @media (max-width: 768px) {
              .header-container {
                flex-direction: column !important;
                text-align: center !important;
              }
              
              .button-group {
                flex-direction: column !important;
                width: 100% !important;
              }
              
              .stats-grid {
                grid-template-columns: 1fr !important;
              }
              
              .main-title {
                font-size: 2rem !important;
              }
            }
          `}
        </style>
      </div>
    </>
  );
}

export default Dashboard;
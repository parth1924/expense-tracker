import React from 'react';

function ExpenseItem({ expense, onDelete, onEdit }) {
  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      onDelete(expense.id);
    }
  };

  return (
    <div className="expense-card">
      <div className="expense-header">
        <div>
          <h4>{expense.title}</h4>
          <p style={{color: '#666', fontSize: '14px'}}>{expense.description}</p>
          <p style={{fontSize: '12px', color: '#999'}}>
            {expense.category} • {new Date(expense.expenseDate).toLocaleDateString()}
          </p>
        </div>
        <div>
          <div className="expense-amount">₹{parseFloat(expense.amount).toFixed(2)}</div>
          <div style={{marginTop: '10px'}}>
            <button 
              className="btn btn-primary" 
              onClick={() => onEdit(expense.id)}
              style={{fontSize: '12px', padding: '5px 10px'}}
            >
              Edit
            </button>
            <button 
              className="btn btn-danger" 
              onClick={handleDelete}
              style={{fontSize: '12px', padding: '5px 10px'}}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExpenseItem;
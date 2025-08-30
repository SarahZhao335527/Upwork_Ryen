import React from 'react';

const TransactionTypeFilter = ({ value, onChange, config }) => {
  return (
    <div className="transaction-type-filter">
      {config.options.map((option) => (
        <label key={option.value} className="radio-label">
          <input
            type="radio"
            name="transactionType"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="radio-input"
          />
          <span className={`radio-text ${value === option.value ? 'selected' : ''}`}>
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
};

export default TransactionTypeFilter; 
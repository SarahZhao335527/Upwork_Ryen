import React, { useState, useRef, useEffect } from 'react';
import DropdownWithPortal from '@/components/common/DropdownWithPortal';

const SoldPeriodFilter = ({ value, onChange, config }) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  // 获取显示文本
  const getDisplayText = () => {
    if (!value) return 'Sold Within';
    const option = config.options.find(opt => opt.value === value);
    return option ? option.label : 'Sold Within';
  };

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (optionValue, e) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className="sold-period-filter dropdown-filter">
      <button
        ref={triggerRef}
        className="dropdown-toggle"
        onClick={handleToggle}
        type="button"
      >
        <span className="dropdown-text">{getDisplayText()}</span>
        <span className="dropdown-arrow">▼</span>
      </button>
      
      <DropdownWithPortal
        triggerRef={triggerRef}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        minWidth={200}
      >
        <div className="dropdown-menu">
          <div
            className={`dropdown-item ${!value ? 'selected' : ''}`}
            onClick={(e) => handleOptionClick('', e)}
          >
            <span>All</span>
          </div>
          {config.options.map((option, index) => (
            <div
              key={index}
              className={`dropdown-item ${value === option.value ? 'selected' : ''}`}
              onClick={(e) => handleOptionClick(option.value, e)}
            >
              <span>{option.label}</span>
            </div>
          ))}
        </div>
      </DropdownWithPortal>
    </div>
  );
};

export default SoldPeriodFilter; 
'use client'

import { useState, useEffect } from 'react';

const FilterDropdown = ({ label, options, selectedValue, onChange }) => {
  // 获取选中选项的标签
  const getSelectedLabel = () => {
    const selected = options.find(option => option.value === selectedValue);
    return selected ? selected.label : label;
  };
  
  // 处理选择变化
  const handleChange = (e) => {
    onChange(e.target.value);
  };
  
  return (
    <li className="list-inline-item">
      <div className="search_option_two">
        <div className="candidate_revew_select">
          <select 
            className="selectpicker w100 show-tick form-select"
            value={selectedValue}
            onChange={handleChange}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </li>
  );
};

export default FilterDropdown; 
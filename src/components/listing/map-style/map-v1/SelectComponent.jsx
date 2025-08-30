'use client';

import React from 'react';
import Select from 'react-select';

// Wrapper for react-select component, providing consistent instance ID to avoid server-side rendering and client differences
const SelectComponent = ({ 
  instanceId, 
  options, 
  value, 
  onChange, 
  placeholder, 
  className,
  isSearchable = true,
  isClearable = false,
  ...props 
}) => {
  return (
    <Select
      instanceId={instanceId} // Ensure a fixed instance ID is provided
      className={`select-custom ${className || ''}`}
      classNamePrefix="select"
      options={options}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      isSearchable={isSearchable}
      isClearable={isClearable}
      {...props}
    />
  );
};

export default SelectComponent; 
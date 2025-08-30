'use client'

import { useState } from 'react';
import Select from 'react-select';

const MultiSelectDropdown = ({ label, options, selectedValues, onChange }) => {
  // 添加调试信息
  console.log('MultiSelectDropdown options:', options);
  console.log('MultiSelectDropdown selectedValues:', selectedValues);

  // 确保options格式正确
  const selectOptions = options.map(option => 
    typeof option === 'string' 
      ? { value: option, label: option }
      : option
  );
  
  // 获取当前选中的值
  const value = selectOptions.filter(option => 
    selectedValues.includes(option.value)
  );
  
  // 处理选择变化
  const handleChange = (selectedOptions) => {
    const newValues = selectedOptions ? selectedOptions.map(option => option.value) : [];
    onChange(newValues);
  };
  
  return (
    <div className="multi-select-container">
      <label className="form-label">{label}</label>
      <Select
        isMulti
        name="school-districts"
        options={selectOptions}
        value={value}
        onChange={handleChange}
        className="basic-multi-select"
        classNamePrefix="select"
        placeholder="选择学区文件..."
        noOptionsMessage={() => "没有可用的学区文件"}
        styles={{
          control: (base) => ({
            ...base,
            minHeight: '38px',
            borderColor: '#ced4da',
            boxShadow: 'none',
            '&:hover': {
              borderColor: '#80bdff'
            }
          }),
          menu: (base) => ({
            ...base,
            zIndex: 9999,
            width: '100%'
          }),
          menuList: (base) => ({
            ...base,
            maxHeight: '200px'
          }),
          multiValue: (base) => ({
            ...base,
            backgroundColor: '#e9ecef'
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected ? '#007bff' : state.isFocused ? '#f8f9fa' : null,
            color: state.isSelected ? 'white' : 'black',
            wordBreak: 'break-word'
          })
        }}
      />
    </div>
  );
};

export default MultiSelectDropdown; 
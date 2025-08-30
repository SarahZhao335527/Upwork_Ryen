import React, { useState, useRef, useEffect } from 'react';
import DropdownWithPortal from '../common/DropdownWithPortal';

const SoldStatusFilter = ({ value, onChange, onActiveStatusChange, config }) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  // 获取初始选中状态
  const initialValue = value || { 
    enabled: false,      // 默认不启用
    period: '90'         // 默认90天
  };
  
  // 本地状态管理选择值
  const [selectedValue, setSelectedValue] = useState(initialValue);

  // 当props中的value变化时，更新本地状态
  useEffect(() => {
    if (value) {
      setSelectedValue(value);
    }
  }, [value]);

  // 获取显示文本
  const getDisplayText = () => {
    if (!selectedValue.enabled) return 'Sold/Leased';
    const option = config.options.find(opt => opt.value === selectedValue.period);
    return option ? `Sold/Leased - ${option.label}` : 'Sold/Leased';
  };

  // 处理按钮点击 - 切换启用状态
  const handleButtonClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newEnabled = !selectedValue.enabled;
    const newValue = {
      ...selectedValue,
      enabled: newEnabled
    };
    
    setSelectedValue(newValue);
    onChange(newValue);
    
    // 通知 Active 状态变化
    if (onActiveStatusChange) {
      onActiveStatusChange(!newEnabled);
    }
  };

  // 处理下拉箭头点击 - 打开/关闭下拉菜单
  const handleDropdownToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('SoldStatusFilter - 下拉箭头被点击！当前 isOpen:', isOpen);
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);
    console.log('SoldStatusFilter - 设置 isOpen 为:', newIsOpen);
  };

  const handlePeriodClick = (newPeriod, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newValue = { 
      ...selectedValue,
      period: newPeriod,
      enabled: true
    };
    
    setSelectedValue(newValue);
    onChange(newValue);
    
    // 通知 Active 状态变化
    if (onActiveStatusChange) {
      onActiveStatusChange(false);
    }
    
    setIsOpen(false);
  };

  console.log('SoldStatusFilter - 渲染，isOpen:', isOpen);

  return (
    <div className="sold-status-filter dropdown-filter">
      <div className="filter-button-group">
        <button
          className={`status-btn ${selectedValue.enabled ? 'active' : ''}`}
          onClick={handleButtonClick}
        >
          <span className="text-truncate">{getDisplayText()}</span>
        </button>
        <button
          ref={triggerRef}
          className="dropdown-arrow-btn"
          onClick={handleDropdownToggle}
          style={{ cursor: 'pointer' }}
        >
          <i className={`fa fa-angle-${isOpen ? 'up' : 'down'}`} />
        </button>
      </div>
      
      <DropdownWithPortal
        triggerRef={triggerRef}
        open={isOpen}
        onClose={() => setIsOpen(false)}
      >
          {config.options.map((option, index) => (
            <div
              key={index}
              className={`dropdown-item ${selectedValue.period === option.value ? 'selected' : ''}`}
              onClick={(e) => handlePeriodClick(option.value, e)}
            >
              {selectedValue.period === option.value && (
                <span className="option-dot">●</span>
              )}
              <span>{option.label}</span>
            </div>
          ))}
      </DropdownWithPortal>
    </div>
  );
};

export default SoldStatusFilter; 
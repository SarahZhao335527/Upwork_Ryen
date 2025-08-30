import React, { useState, useRef, useEffect } from 'react';
import DropdownWithPortal from '../common/DropdownWithPortal';

const CombinedStatusFilter = ({ value, onChange, config }) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  // 获取初始选中状态
  const initialValue = value || { 
    status: 'active', // 默认显示 Active
    period: 'all'    // 默认时间段为 All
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
    if (selectedValue.status === 'all') return 'All';
    if (selectedValue.period === 'all') return 'Active Listings';
    const option = config.periodOptions.find(opt => opt.value === selectedValue.period);
    return option ? `Active - ${option.label}` : 'Active Listings';
  };

  // 处理按钮点击 - 切换启用状态
  const handleButtonClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newValue = { 
      ...selectedValue,
      status: selectedValue.status === 'active' ? 'all' : 'active'
    };
    
    setSelectedValue(newValue);
    onChange(newValue);
  };

  // 处理下拉箭头点击 - 打开/关闭下拉菜单
  const handleDropdownToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('CombinedStatusFilter - 下拉箭头被点击！当前 isOpen:', isOpen);
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);
    console.log('CombinedStatusFilter - 设置 isOpen 为:', newIsOpen);
  };

  const handlePeriodClick = (newPeriod, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newValue = { 
      ...selectedValue,
      period: newPeriod,
      status: 'active'
    };
    
    setSelectedValue(newValue);
    onChange(newValue);
    setIsOpen(false);
  };

  console.log('CombinedStatusFilter - 渲染，isOpen:', isOpen);

  return (
    <div className="combined-status-filter dropdown-filter">
      <div className="filter-button-group">
        <button
          className={`status-btn ${selectedValue.status === 'active' ? 'active' : ''}`}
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
          <div 
            className={`dropdown-item ${selectedValue.period === 'all' ? 'selected' : ''}`}
            onClick={(e) => handlePeriodClick('all', e)}
          >
            {selectedValue.period === 'all' && (
              <span className="option-dot">●</span>
            )}
            <span>Active Listings</span>
          </div>
          {config.periodOptions.filter(option => option.value !== 'all').map((option, index) => (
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

export default CombinedStatusFilter; 
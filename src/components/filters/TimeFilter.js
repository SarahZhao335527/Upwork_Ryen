import React, { useState, useRef, useEffect } from 'react';
import DropdownWithPortal from '../common/DropdownWithPortal';
import { useTranslations } from "next-intl";

const TimeFilter = ({ value, onChange, config, currentTab }) => {
  const t = useTranslations('filter')
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  // 获取初始选中状态
  const initialValue = value || { 
    period: 'all'
  };
  
  // 本地状态管理选择值
  const [selectedValue, setSelectedValue] = useState(initialValue);

  // 当props中的value变化时，更新本地状态
  useEffect(() => {
    if (value) {
      setSelectedValue(value);
    }
  }, [value]);

  // 根据当前Tab获取对应的选项
  const getOptions = () => {
    if (currentTab === 'forSale' || currentTab === 'forLease') {
      return config.listingDateOptions;
    } else if (currentTab === 'sold' || currentTab === 'leased') {
      return config.transactionDateOptions;
    }
    return config.listingDateOptions; // 默认
  };

  // 获取显示文本
  const getDisplayText = () => {
    const options = getOptions();
    const option = options.find(opt => opt.value === selectedValue.period);
    if (currentTab === 'forSale' || currentTab === 'forLease') {
      return option ? t(option.label) : t('Listing Date');
    } else {
      return option ? t(option.label) : t('Transaction Date');
    }
  };

  // 处理按钮点击 - 打开/关闭下拉菜单
  const handleDropdownToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handlePeriodClick = (newPeriod, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newValue = { 
      ...selectedValue,
      period: newPeriod
    };
    
    setSelectedValue(newValue);
    onChange(newValue);
    setIsOpen(false);
  };

  const options = getOptions();

  return (
    <div className="time-filter">
      <div className="filter-button-group">
        <button
          className="status-btn"
          onClick={handleDropdownToggle}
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
        {options.map((option, index) => (
          <div
            key={index}
            className={`dropdown-item ${selectedValue.period === option.value ? 'selected' : ''}`}
            onClick={(e) => handlePeriodClick(option.value, e)}
          >
            {selectedValue.period === option.value && (
              <span className="option-dot">●</span>
            )}
            <span>{t(option.label)}</span>
          </div>
        ))}
      </DropdownWithPortal>
    </div>
  );
};

export default TimeFilter; 
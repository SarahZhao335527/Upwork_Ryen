import React, { useState, useRef, useEffect } from 'react';
import DropdownWithPortal from '../common/DropdownWithPortal';
import { useTranslations } from "next-intl";

const PropertyTabFilter = ({ value, onChange, config }) => {
  const t = useTranslations('filter')
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  // 获取初始选中状态
  const initialValue = value || config.defaultValue;
  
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
    const option = config.options.find(opt => opt.value === selectedValue);
    return option ? t(option.label) : 'Select Type';
  };

  // 处理按钮点击 - 打开/关闭下拉菜单
  const handleDropdownToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (newValue, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setSelectedValue(newValue);
    onChange(newValue);
    setIsOpen(false);
  };

  return (
    <div className="property-tab-filter">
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
        {config.options.map((option, index) => (
          <div
            key={index}
            className={`dropdown-item ${selectedValue === option.value ? 'selected' : ''}`}
            onClick={(e) => handleOptionClick(option.value, e)}
          >
            {selectedValue === option.value && (
              <span className="option-dot">●</span>
            )}
            <span>{t(option.label)}</span>
          </div>
        ))}
      </DropdownWithPortal>
    </div>
  );
};

export default PropertyTabFilter; 
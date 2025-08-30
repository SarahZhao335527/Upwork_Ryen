import React, { useState, useEffect, useRef } from 'react';
import DropdownWithPortal from '@/components/common/DropdownWithPortal';
import './filters.css';
import { useTranslations } from "next-intl";

const propertyTypeData = [
  {
    type: "Residential Freehold",
    subTypes: ["Detached", "Att/Row/Townhouse", "Semi-Detached", "Vacant Land", "Duplex", "Triplex", "Fourplex", "Multiplex", "Rural Residential", "MobileTrailer", "Other", "Link", "Farm", "Modular Home"]
  },
  {
    type: "Residential Condo & Other",
    subTypes: ["Condo Apartment", "Condo Townhouse", "Detached Condo", "Semi-Detached Condo", "Parking Space", "Common Element Condo", "Other", "Co-op Apartment", "Leasehold Condo"]
  },
  {
    type: "Commercial",
    subTypes: ["Sale Of Business", "Land", "Commercial Retail", "Investment", "Industrial", "Office", "Store W Apt/Office", "Farm"]
  }
];

const PropertyTypeFilter = ({ value, onChange }) => {
  const t = useTranslations('filter')
  const [selectedType, setSelectedType] = useState('');
  const [selectedSubTypes, setSelectedSubTypes] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);

  // 初始化选中状态
  useEffect(() => {
    if (!value || (!value.type && (!value.subTypes || value.subTypes.length === 0))) {
      setSelectedType('');
      setSelectedSubTypes([]);
    } else if (value.type) {
      setSelectedType(value.type);
      setSelectedSubTypes(Array.isArray(value.subTypes) ? value.subTypes : []);
    }
  }, [value]);

  // 主类型选择
  const handleTypeClick = (type) => {
    setSelectedType(type === selectedType ? '' : type);
    if (type !== selectedType) {
      setSelectedSubTypes([]);
      onChange({ type, subTypes: [] });
    }
  };

  // 子类型多选（checkbox点击）
  const handleSubTypeCheckbox = (subType) => {
    let newSubTypes;
    if (selectedSubTypes.includes(subType)) {
      newSubTypes = selectedSubTypes.filter(st => st !== subType);
    } else {
      newSubTypes = [...selectedSubTypes, subType];
    }
    setSelectedSubTypes(newSubTypes);
    onChange({ type: selectedType, subTypes: newSubTypes });
  };

  // 获取当前主类型的子类型
  const getSubTypes = () => {
    const typeData = propertyTypeData.find(item => item.type === selectedType);
    return typeData ? typeData.subTypes : [];
  };

  // 获取显示文本
  const getDisplayText = () => {
    if (!selectedType) return t('All Property Types');
    if (selectedSubTypes.length === 0) return t(selectedType);
    return `${selectedType} (${selectedSubTypes.length})`;
  };

  return (
    <div className="property-type-filter position-relative">
      <button
        ref={triggerRef}
        className="filter-button d-flex align-items-center justify-content-between w-100 px-2 py-1"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          border: '1px solid #ddd',
          borderRadius: '4px',
          background: '#fff',
          minWidth: '130px',
          height: '32px',
          fontSize: '14px'
        }}
      >
        <span className="text-truncate">{getDisplayText()}</span>
        <i className={`fa fa-angle-${isOpen ? 'up' : 'down'} ms-1`} />
      </button>

      <DropdownWithPortal
        triggerRef={triggerRef}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        minWidth={300}
      >
        <div className="filter-dropdown" style={{
          backgroundColor: '#fff',
          border: '1px solid #ddd',
          borderRadius: '4px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          maxHeight: '300px',
          overflowY: 'auto'
        }}>
          <div className="main-types py-1">
            <div 
              className={`type-item px-2 py-1 cursor-pointer ${!selectedType ? 'selected' : ''}`}
              onClick={() => handleTypeClick('')}
              style={{
                backgroundColor: !selectedType ? '#f5f5f5' : 'transparent',
                fontSize: '13px',
                transition: 'background-color 0.2s'
              }}
            >
              {t('All Property Types')}
            </div>
            {propertyTypeData.map((item) => (
              <div 
                key={item.type}
                className={`type-item px-2 py-1 cursor-pointer ${selectedType === item.type ? 'selected' : ''}`}
                onClick={() => handleTypeClick(item.type)}
                style={{
                  backgroundColor: selectedType === item.type ? '#f5f5f5' : 'transparent',
                  fontSize: '13px',
                  transition: 'background-color 0.2s'
                }}
              >
                {t(item.type)}
              </div>
            ))}
          </div>

          {selectedType && (
            <div className="sub-types p-1 border-top">
              <div className="sub-types-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                gap: '4px'
              }}>
                {getSubTypes().map((subType) => (
                  <label key={subType} className="d-flex align-items-center gap-1 p-1 m-0" style={{ fontSize: '13px' }}>
                    <input
                      type="checkbox"
                      checked={selectedSubTypes.includes(subType)}
                      onChange={() => handleSubTypeCheckbox(subType)}
                      style={{ marginRight: '4px' }}
                    />
                    <span className="text-truncate">{t(subType)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </DropdownWithPortal>
    </div>
  );
};

export default PropertyTypeFilter; 
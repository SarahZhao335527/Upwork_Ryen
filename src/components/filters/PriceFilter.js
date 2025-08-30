import React, { useState, useEffect, useRef } from 'react';
import DropdownWithPortal from '@/components/common/DropdownWithPortal';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import '@/styles/price-filter.css';
import { useTranslations } from "next-intl";

const PriceFilter = ({ value, onChange, config }) => {
  const t = useTranslations('filter')
  const [localValue, setLocalValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const maxPrice = 5000000; // 500万加元
  const step = 10000; // 1万加元为步进
  const triggerRef = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (values) => {
    const [min, max] = values;
    const updatedValue = {
      min: min,
      max: max
    };
    setLocalValue(updatedValue);
    onChange(updatedValue);
  };

  const formatPrice = (price) => {
    return `${(price / 1000).toFixed(0)}K`;
  };

  // 新增：显示Max逻辑
  const isMax = localValue.max === maxPrice;

  return (
    <div className="price-filter">
      <button
        ref={triggerRef}
        className="dropdown-toggle"
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        {localValue.min === config.min && isMax
          ? t('Any Price')
          : `${formatPrice(localValue.min)} - ${isMax ? 'Max' : formatPrice(localValue.max)}`}
        <span className="dropdown-arrow">▼</span>
      </button>

      <DropdownWithPortal
        triggerRef={triggerRef}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        minWidth={300}
      >
        <div className="price-range-container">
          <div className="price-range-values">
            <span>{formatPrice(localValue.min)}</span>
            <span>{formatPrice(maxPrice)} <b>Max</b></span>
          </div>
          <div className="price-range-slider">
            <Slider
              range
              min={config.min}
              max={maxPrice}
              step={step}
              value={[localValue.min, localValue.max]}
              onChange={handleChange}
              railStyle={{ backgroundColor: '#e0e0e0', height: 4 }}
              trackStyle={[{ backgroundColor: '#3b82f6', height: 4 }]}
              handleStyle={[
                {
                  borderColor: '#3b82f6',
                  height: 16,
                  width: 16,
                  marginLeft: 0,
                  marginTop: -6,
                  backgroundColor: '#fff',
                },
                {
                  borderColor: '#3b82f6',
                  height: 16,
                  width: 16,
                  marginLeft: 0,
                  marginTop: -6,
                  backgroundColor: '#fff',
                },
              ]}
              />
          </div>
        </div>
      </DropdownWithPortal>
    </div>
  );
};

export default PriceFilter; 
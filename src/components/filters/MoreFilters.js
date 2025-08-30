import React, { useEffect } from 'react';
import { useTranslations } from "next-intl";

const MoreFilters = ({ value, onChange, onClose, onApply, onClear, config, metadata }) => {
  const t = useTranslations('filter')
  // 处理地图容器的z-index，确保弹窗显示在地图标记之上
  useEffect(() => {
    // 获取所有可能的地图相关元素
    const mapElements = [
      document.querySelector('.half_map_area'),
      document.querySelector('.map-canvas'),
      document.querySelector('[data-testid="map"]'),
      ...document.querySelectorAll('.google-map'),
      ...document.querySelectorAll('[class*="map"]'),
      ...document.querySelectorAll('[class*="Map"]'),
      ...document.querySelectorAll('[class*="google"]'),
      ...document.querySelectorAll('[class*="Google"]'),
      // 特别处理地图切换按钮
      ...document.querySelectorAll('.map-toggle-btn')
    ].filter(Boolean);

    // 保存原始样式
    const originalStyles = mapElements.map(el => ({
      element: el,
      zIndex: el.style.zIndex,
      position: el.style.position,
      transform: el.style.transform
    }));
    
    // 降低所有地图相关元素的z-index
    mapElements.forEach(el => {
      el.style.zIndex = '1';
      el.style.position = 'relative';
      // 移除可能影响层叠上下文的transform
      if (el.style.transform && el.style.transform.includes('translateZ')) {
        el.style.transform = el.style.transform.replace(/translateZ\([^)]*\)/g, '');
      }
    });
    
    // 清理函数：恢复原始样式
    return () => {
      originalStyles.forEach(({ element, zIndex, position, transform }) => {
        if (element) {
          element.style.zIndex = zIndex;
          element.style.position = position;
          element.style.transform = transform;
        }
      });
    };
  }, []);

  const handleChange = (field, newValue) => {
    onChange({
      ...value,
      [field]: newValue
    });
  };

  // 清理选项值，移除引号、方括号等特殊字符
  const cleanOptionValue = (value) => {
    if (typeof value === 'string') {
      return value.replace(/[\[\]'"]/g, '').trim();
    }
    return value;
  };

  return (
    <div 
      className="more-filters-modal"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2147483647,
        isolation: 'isolate',
        transform: 'translateZ(0)',
        willChange: 'transform'
      }}
    >
      <div 
        className="modal-overlay" 
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 2147483646,
          isolation: 'isolate'
        }}
      />
      <div 
        className="modal-content"
        style={{
          position: 'relative',
          zIndex: 2147483647,
          isolation: 'isolate',
          transform: 'translateZ(0)',
          willChange: 'transform'
        }}
      >
        <div className="modal-header">
          <h3>{t('More Filters')}</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body">
          {/* Bedrooms */}
          <div className="filter-section bedrooms">
            <h4>{t('Bedrooms')}</h4>
            <div className="options-grid" style={{ position: 'relative' }}>
              {config.bedrooms.options.map(option => (
                <button
                  key={option.value}
                  className={`option-btn ${value.bedrooms === option.value ? 'selected' : ''}`}
                  onClick={() => handleChange('bedrooms', value.bedrooms === option.value ? '' : option.value)}
                >
                  {option.label}
                </button>
              ))}
              {/* 滚动提示 */}
              {config.bedrooms.options.length > 8 && (
                <div style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '8px',
                  fontSize: '10px',
                  color: 'rgba(79, 172, 254, 0.7)',
                  fontWeight: '500',
                  pointerEvents: 'none'
                }}>
                  ↕️
                </div>
              )}
            </div>
          </div>

          {/* Bathrooms */}
          <div className="filter-section bathrooms">
            <h4>{t('Bathrooms')}</h4>
            <div className="options-grid" style={{ position: 'relative' }}>
              {config.bathrooms.options.map(option => (
                <button
                  key={option.value}
                  className={`option-btn ${value.bathrooms === option.value ? 'selected' : ''}`}
                  onClick={() => handleChange('bathrooms', value.bathrooms === option.value ? '' : option.value)}
                >
                  {option.label}
                </button>
              ))}
              {/* 滚动提示 */}
              {config.bathrooms.options.length > 8 && (
                <div style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '8px',
                  fontSize: '10px',
                  color: 'rgba(79, 172, 254, 0.7)',
                  fontWeight: '500',
                  pointerEvents: 'none'
                }}>
                  ↕️
                </div>
              )}
            </div>
          </div>

          {/* Garage/Covered Parking */}
          <div className="filter-section garage">
            <h4>{t('Parking')}</h4>
            <div className="options-grid" style={{ position: 'relative' }}>
              {config.garageParking.options.map(option => (
                <button key={option.label}
                  className={`option-btn ${value.garageParking.includes(option.label) ? 'selected' : ''}`}
                  onClick={() => {
                    const newGarageParking = value.garageParking.includes(option.label)
                        ? value.garageParking.filter(t => t !== option.label)
                        : [...value.garageParking, option.label];
                    handleChange('garageParking', newGarageParking);
                  }}>
                  {option.label}
                </button>
              ))}
              {/* 滚动提示 */}
              {config.garageParking.options.length > 8 && (
                <div style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '8px',
                  fontSize: '10px',
                  color: 'rgba(79, 172, 254, 0.7)',
                  fontWeight: '500',
                  pointerEvents: 'none'
                }}>
                  ↕️
                </div>
              )}
            </div>
          </div>

          {/* Basement */}
          <div className="filter-section basement">
            <h4>{t('Basement')}</h4>
            <div className="options-grid" style={{ position: 'relative' }}>
              {metadata.basementTypes && metadata.basementTypes.map(type => {
                // 清理值
                const cleanedType = cleanOptionValue(type);
                return (
                <button
                    key={cleanedType}
                    className={`option-btn ${value.basement.includes(cleanedType) ? 'selected' : ''}`}
                  onClick={() => {
                      const newBasement = value.basement.includes(cleanedType)
                        ? value.basement.filter(t => t !== cleanedType)
                        : [...value.basement, cleanedType];
                    handleChange('basement', newBasement);
                  }}
                >
                    {cleanedType}
                </button>
                );
              })}
              {/* 滚动提示 */}
              {metadata.basementTypes && metadata.basementTypes.length > 8 && (
                <div style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '8px',
                  fontSize: '10px',
                  color: 'rgba(79, 172, 254, 0.7)',
                  fontWeight: '500',
                  pointerEvents: 'none'
                }}>
                  ↕️
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="clear-btn" onClick={onClear}>
            {t('Clear All')}
          </button>
          <button className="apply-btn" onClick={onApply}>
            {t('Apply Filters')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoreFilters; 
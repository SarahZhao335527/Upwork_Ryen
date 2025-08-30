import React, { useState, useEffect, useRef } from 'react';
import SearchFilter from './SearchFilter';
import PropertyTabFilter from './PropertyTabFilter';
import TimeFilter from './TimeFilter';
import PropertyTypeFilter from './PropertyTypeFilter';
import PriceFilter from './PriceFilter';
import MoreFilters from './MoreFilters';
import filterConfig from '../../data/filterConfig';
import { listings } from "@/data/listingsData";
import { useTranslations } from "next-intl";

const PropertyFilters = ({ onFilterChange, metadata: externalMetadata }) => {
  const t = useTranslations('filter')
  const [filters, setFilters] = useState({
    search: '',
    propertyTab: filterConfig.propertyTab.defaultValue,
    timeFilter: filterConfig.timeFilter.defaultValue,
    propertyType: filterConfig.propertyType.defaultValue,
    priceRange: { min: filterConfig.price.min, max: filterConfig.price.max },
    moreFilters: {
      bedrooms: '',
      bathrooms: '',
      garageParking: [],
      basement: []
    }
  });

  // 从listings数据中提取garageTypes - 优化提取逻辑和默认值
  const internalGarageTypes = React.useMemo(() => {
    if (!listings || !Array.isArray(listings)) return ['Garage', 'Covered Parking', 'Carport'];
    const types = new Set();
    listings.forEach(listing => {
      if (listing.parkingFeatures && Array.isArray(listing.parkingFeatures)) {
        listing.parkingFeatures.forEach(feature => {
          if (feature && typeof feature === 'string') {
            types.add(feature);
          }
        });
      }
    });
    // 如果没有提取到任何类型，返回默认值
    return Array.from(types).length > 0 ? 
      Array.from(types) : 
      ['Garage', 'Covered Parking', 'Carport'];
  }, []);

  // 使用固定的 basement 选项
  const basementTypes = React.useMemo(() => {
    return filterConfig.moreFilters.basement.options.map(option => option.value);
  }, []);

  // 使用外部传入的元数据或使用内部计算的元数据
  const garageTypes = React.useMemo(() => {
    if (externalMetadata && externalMetadata.garageTypes && externalMetadata.garageTypes.length > 0) {
      return externalMetadata.garageTypes;
    }
    return internalGarageTypes;
  }, [externalMetadata, internalGarageTypes]);

  // 使用外部传入的元数据或使用内部计算的元数据
  const internalBasementTypes = React.useMemo(() => {
    if (!listings || !Array.isArray(listings)) return ['Finished', 'Unfinished', 'Partial'];
    const types = new Set();
    listings.forEach(listing => {
      if (listing.basement && Array.isArray(listing.basement)) {
        listing.basement.forEach(type => {
          if (type && typeof type === 'string') {
            types.add(type);
          }
        });
      }
    });
    // 如果没有提取到任何类型，返回默认值
    return Array.from(types).length > 0 ? 
      Array.from(types) : 
      ['Finished', 'Unfinished', 'Partial'];
  }, []);

  // 使用外部传入的元数据或使用内部计算的元数据
  const internalBasementTypesFixed = React.useMemo(() => {
    return basementTypes;
  }, [basementTypes]);

  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  const filtersRef = useRef(null);
  
  // Check if scroll buttons should be shown
  useEffect(() => {
    const checkScroll = () => {
      if (filtersRef.current) {
        const { scrollWidth, clientWidth } = filtersRef.current;
        setShowScrollButtons(scrollWidth > clientWidth);
      }
    };

    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  // Scroll handlers
  const scroll = (direction) => {
    if (filtersRef.current) {
      const scrollAmount = 200;
      filtersRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleSearchChange = (searchValue) => {
    setFilters(prev => ({ ...prev, search: searchValue }));
  };

  const handlePropertyTabChange = (tabValue) => {
    setFilters(prev => ({ 
      ...prev, 
      propertyTab: tabValue,
      // 当Tab改变时，重置时间筛选为默认值
      timeFilter: filterConfig.timeFilter.defaultValue
    }));
  };

  const handleTimeFilterChange = (timeFilter) => {
    setFilters(prev => ({ ...prev, timeFilter }));
  };

  const handlePropertyTypeChange = (propertyType) => {
    setFilters(prev => ({ ...prev, propertyType }));
  };

  const handlePriceChange = (range) => {
    setFilters(prev => ({ ...prev, priceRange: range }));
  };

  const handleMoreFiltersChange = (moreFilters) => {
    setFilters(prev => ({ ...prev, moreFilters }));
  };

  const handleClearAll = () => {
    // 首先打印当前状态和默认值，便于调试
    console.log("Clear All - 当前状态:", filters);
    console.log("Clear All - 默认值:", filterConfig.propertyType.defaultValue);
    
    // 然后彻底重置为默认值
    setFilters({
      search: '',
      propertyTab: filterConfig.propertyTab.defaultValue,
      timeFilter: filterConfig.timeFilter.defaultValue,
      propertyType: {...filterConfig.propertyType.defaultValue}, // 使用深拷贝确保引用变化
      priceRange: { min: filterConfig.price.min, max: filterConfig.price.max },
      moreFilters: {
        bedrooms: '',
        bathrooms: '',
        garageParking: [],
        basement: []
      }
    });
  };

  const handleApply = () => {
    onFilterChange(filters);
    setShowMoreFilters(false);
  };

  // 添加skipInitialRender状态，用于防止初始化时触发onFilterChange
  const [skipInitialRender, setSkipInitialRender] = useState(true);

  useEffect(() => {
    // 当筛选条件改变时，自动应用筛选（除了More Filters）
    // 但是跳过初始渲染，避免与PropertyFilteringTwo中的默认筛选冲突
    if (skipInitialRender) {
      setSkipInitialRender(false);
      return;
    }
    
    if (!showMoreFilters) {
      onFilterChange(filters);
    }
  }, [
    filters.search, 
    filters.propertyTab,
    filters.timeFilter,
    filters.propertyType, 
    filters.priceRange
  ]);

  // 创建metadata对象用于传递给MoreFilters
  const metadata = {
    garageTypes,
    basementTypes: internalBasementTypesFixed
  };

  return (
    <div className="property-filters">
      <div className="filters-container position-relative">
        {showScrollButtons && (
          <>
            <button 
              className="scroll-button scroll-left"
              onClick={() => scroll('left')}
              aria-label="Scroll left"
            >
              <i className="fas fa-chevron-left"></i>
            </button>
            <button 
              className="scroll-button scroll-right"
              onClick={() => scroll('right')}
              aria-label="Scroll right"
            >
              <i className="fas fa-chevron-right"></i>
            </button>
          </>
        )}
        
        <div 
          className="filters-row" 
          ref={filtersRef}
          style={{
            display: 'flex',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
      <div style={{
        display: 'flex',
        flexWrap: 'nowrap',
        gap: '2px',
        alignItems: 'center',
        width: '100%',
        padding: '4px 0'
      }}>
        <SearchFilter 
          value={filters.search}
          onChange={handleSearchChange}
          config={filterConfig.searchFilter}
        />
        
        <PropertyTabFilter
          value={filters.propertyTab}
          onChange={handlePropertyTabChange}
          config={filterConfig.propertyTab}
        />
        
        <TimeFilter
          value={filters.timeFilter}
          onChange={handleTimeFilterChange}
          config={filterConfig.timeFilter}
          currentTab={filters.propertyTab}
        />
        
        <PropertyTypeFilter
          value={filters.propertyType}
          onChange={handlePropertyTypeChange}
        />
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2px',
          flexShrink: 0
        }}>
          <PriceFilter
            value={filters.priceRange}
            onChange={handlePriceChange}
            config={filterConfig.price}
          />
          
          <button 
            className="more-filters-btn"
            onClick={() => setShowMoreFilters(true)}
            style={{
              minWidth: '110px',
              height: '32px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              border: '1px solid #e0e0e0',
              borderRadius: '4px',
              background: '#fff',
              color: '#333',
              cursor: 'pointer'
            }}
          >
            <i className="fas fa-sliders-h"></i>
            {t('More Filters')}
          </button>

          <button 
            className="clear-all-btn"
            onClick={handleClearAll}
            style={{
              minWidth: '80px',
              height: '32px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              border: '1px solid rgba(33, 150, 243, 0.3)',
              borderRadius: '6px',
              background: 'rgba(33, 150, 243, 0.04)',
              color: '#2196f3',
              cursor: 'pointer'
            }}
          >
            <i className="fas fa-times"></i>
            {t('Clear All')}
          </button>
            </div>
          </div>
        </div>
      </div>

      {showMoreFilters && (
        <MoreFilters
          value={filters.moreFilters}
          onChange={handleMoreFiltersChange}
          onClose={() => setShowMoreFilters(false)}
          onApply={handleApply}
          onClear={handleClearAll}
          config={filterConfig.moreFilters}
          metadata={metadata}
        />
      )}
    </div>
  );
};

export default PropertyFilters; 
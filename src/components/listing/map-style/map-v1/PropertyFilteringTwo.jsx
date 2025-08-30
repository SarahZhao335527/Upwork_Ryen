'use client'
import dynamic from "next/dynamic";
// import { listings } from "@/data/listingsData";
import React, { useState, useEffect, useMemo } from 'react'
import TopFilterBar from "./TopFilterBar";
import TopFilterBar2 from "./TopFilterBar2";
import FeaturedListings from "./FeatuerdListings";
import FilterDropdown from "@/components/common/FilterDropdown";
import AdvanceFilterModal from "@/components/common/advance-filter-two";
import PaginationTwo from "../../PaginationTwo";
const ListingMap1 = dynamic(() => import("./ListingMap1"), {
  ssr: false, // optional (if it uses window, document, or map APIs)
  loading: () => <p>Loading map...</p>, // fallback while loading
});
import PropertyFilters from "@/components/filters/PropertyFilters";
import "@/components/filters/filters.css";
import filterConfig from "@/data/filterConfig";
import ScreenSizeWarning from "@/components/common/ScreenSizeWarning";
import { useTranslations } from 'next-intl';
// 导入数据库连接工具
import mysql from 'mysql2/promise';
import listings from "@/data/listings";  // 假设的导入方式
import OptimizedImage from "@/components/SEO/OptimizedImage";

export default function PropertyFilteringTwo() {
    const t = useTranslations('filter');
    const [listings, setListings] = useState([]);
    const [filterMetadata, setFilterMetadata] = useState({
      propertyTypes: [],
      basementTypes: []
    });
      const [loading, setLoading] = useState(true);
  const [filteredData, setFilteredData] = useState(listings);
  const [mapFilteredData, setMapFilteredData] = useState(null);
  const [currentFilters, setCurrentFilters] = useState(null); // 保存当前筛选条件
    const [currentSortingOption, setCurrentSortingOption] = useState('Newest')
    const [sortedFilteredData, setSortedFilteredData] = useState([]);
    const [pageNumber, setPageNumber] = useState(1)
    const [colstyle, setColstyle] = useState(true)
    const [pageItems, setPageItems] = useState([])
    const [pageContentTrac, setPageContentTrac] = useState([])
    // 添加移动设备检测状态
    const [isMobile, setIsMobile] = useState(false);
    // 添加屏幕宽度检测
    const [isSmallScreen, setIsSmallScreen] = useState(false);
    // 添加地图全屏状态
    const [isMapFullscreen, setIsMapFullscreen] = useState(false);
    
    // 检测设备是否为移动设备
    useEffect(() => {
      const checkIfMobile = () => {
        setIsMobile(window.innerWidth < 992);
      };
      
      // 初始检测
      checkIfMobile();
      
      // 添加窗口大小变化监听器
      window.addEventListener('resize', checkIfMobile);
      
      // 清理监听器
      return () => {
        window.removeEventListener('resize', checkIfMobile);
      };
    }, []);

    // 检测屏幕宽度
    useEffect(() => {
      const checkScreenSize = () => {
        setIsSmallScreen(window.innerWidth <= 1200);
      };
      
      // 初始检测
      checkScreenSize();
      
      // 添加窗口大小变化监听器
      window.addEventListener('resize', checkScreenSize);
      
      // 清理监听器
      return () => {
        window.removeEventListener('resize', checkScreenSize);
      };
    }, []);
  
    // Helper function to build query parameters from filters
    const buildQueryParams = (filters) => {
      const params = new URLSearchParams();
      
      // Always add pagination
      params.append('page', '1');
      params.append('pageSize', '20'); // Large page size for grid view
      
      if (filters.search) {
        params.append('search', filters.search);
      }
      
      if (filters.propertyTab) {
        params.append('propertyTab', filters.propertyTab);
          }
          
      if (filters.timeFilter && filters.timeFilter.period) {
        params.append('timePeriod', filters.timeFilter.period);
      }
      
      if (filters.transactionType && filters.transactionType !== 'All') {
        params.append('transactionType', filters.transactionType);
      }
      
      if (filters.contractStatus && filters.contractStatus !== 'all') {
        params.append('contractStatus', filters.contractStatus);
      }
      
      if (filters.priceRange) {
        if (filters.priceRange.min > 0) {
          params.append('priceMin', filters.priceRange.min.toString());
        }
        if (filters.priceRange.max < 10000000) {
          params.append('priceMax', filters.priceRange.max.toString());
        }
      }
      
      if (filters.propertyType && filters.propertyType.type) {
        params.append('propertyType', filters.propertyType.type);
        if (filters.propertyType.subTypes && filters.propertyType.subTypes.length > 0) {
          params.append('propertySubTypes', filters.propertyType.subTypes.join(','));
        }
      }
      
      if (filters.moreFilters) {
        if (filters.moreFilters.bedrooms) {
          params.append('bedrooms', filters.moreFilters.bedrooms);
        }
        if (filters.moreFilters.bathrooms) {
          params.append('bathrooms', filters.moreFilters.bathrooms);
        }
        if (filters.moreFilters.garageParking && filters.moreFilters.garageParking.length > 0) {
          params.append('garageParking', filters.moreFilters.garageParking.join(','));
          }
        if (filters.moreFilters.basement && filters.moreFilters.basement.length > 0) {
          params.append('basement', filters.moreFilters.basement.join(','));
        }
      }
      
      return params;
    };

    // Fetch data from server with filters
    const fetchFilteredListings = async (filters) => {
      try {
        setLoading(true);
        console.log('Fetching data with server-side filters:', filters);
        
        const queryParams = buildQueryParams(filters);
        const response = await fetch(`/api/listings-filtered?${queryParams.toString()}`);
        
        if (!response.ok) {
          throw new Error('Failed to get filtered property listings');
        }
        
        const data = await response.json();
        console.log(`Server-side filtering returned ${data.listings.length} records out of ${data.pagination.totalRecords} total`);

        setListings(data.listings);
        setFilteredData(data.listings);

        // Update metadata if provided
        if (data.filterMetadata) {
          setFilterMetadata(prev => ({
            ...prev,
            basementTypes: data.filterMetadata.basementTypes || ['Finished', 'Unfinished', 'Partial']
          }));
        }
        
        // 确保数据加载完成后再设置loading为false
        setTimeout(() => {
          setLoading(false);
        }, 100); // 短暂延迟确保状态更新
        
      } catch (error) {
        console.error('Error getting filtered property data:', error);
        setLoading(false);
      }
    };


  
    // 检查经纬度数据
    /*
    useEffect(() => {
      if (listings.length > 0) {
        console.log("Listings data total:", listings.length);
        let validCoords = 0;
        listings.forEach(item => {
          if (item.lat && item.long && !isNaN(Number(item.lat)) && !isNaN(Number(item.long))) {
            validCoords++;
          }
        });
        console.log("Valid latitude and longitude data:", validCoords);
      }
    }, [listings]);
    */

    const [listingStatus, setListingStatus] = useState('All')
    const [propertyTypes, setPropertyTypes] = useState([])
    const [priceRange, setPriceRange] = useState([0,1000000])
    const [bedrooms, setBedrooms] = useState(0)
    const [bathroms, setBathroms] = useState(0)
    const [location, setLocation] = useState('All Cities')
    const [squirefeet, setSquirefeet] = useState([])
    const [yearBuild, setyearBuild] = useState([])
    const [categories, setCategories] = useState([])
    const [searchQuery, setSearchQuery] = useState('')
    
    // 新增的城市过滤器
    const [selectedCity, setSelectedCity] = useState('all');
    
    // 获取所有可用城市
    const availableCities = useMemo(() => {
      if (listings.length === 0) return [{ value: 'all', label: 'All Cities' }];
      
      const cities = [...new Set(listings.map(item => item.city))].filter(Boolean);
      return [
        { value: 'all', label: 'All Cities' },
        ...cities.map(city => ({ value: city, label: city }))
      ];
    }, [listings]);

    const resetFilter = () => {
      setListingStatus('All')
      setPropertyTypes([])
      setPriceRange([filterConfig.price.min, filterConfig.price.max])
      setBedrooms(0)
      setBathroms(0)
      setLocation('All Cities')
      setSquirefeet([])
      setyearBuild([0,2050])
      setCategories([])
      setCurrentSortingOption('Newest')
      setSearchQuery('')
      
      // 使用PropertyFilters组件的handleFilterChange函数，确保重置所有过滤器
      const defaultFilters = {
        search: '',
        transactionType: 'For Sale',
        contractStatus: 'Available',
        combinedStatus: filterConfig.combinedStatus.defaultValue,
        soldStatus: filterConfig.soldStatus.defaultValue,
        propertyType: {...filterConfig.propertyType.defaultValue}, // 使用深拷贝确保引用变化
        priceRange: { min: filterConfig.price.min, max: filterConfig.price.max },
        newIn: 'all',
        daysOnMarket: 'all',
        moreFilters: {
          bedrooms: '',
          bathrooms: '',
          garageParking: [],
          basement: [],
          soldPeriod: ''
        }
      };
      handleFilterChange(defaultFilters);
      
      document.querySelectorAll(".filterInput").forEach(function(element) {
        element.value = null;
      });

      document.querySelectorAll(".filterSelect").forEach(function(element) {
        element.value = 'All Cities';
      });
      setSelectedCity('all');
    }
    
    const handlelistingStatus = (elm) => {
      setListingStatus(pre => pre == elm ? 'All' : elm)
    }

    const handlepropertyTypes = (elm) => {
      if (elm == 'All') {
        setPropertyTypes([])
      } else {
        setPropertyTypes(pre => pre.includes(elm) ? [...pre.filter((el) => el != elm)] : [...pre, elm])
      }
    }
    
    const handlepriceRange = (elm) => {
      setPriceRange(elm)
    }
    
    const handlebedrooms = (elm) => {
      setBedrooms(elm)
    }
    
    const handlebathroms = (elm) => {
      setBathroms(elm)
    }
    
    const handlelocation = (elm) => {
      console.log(elm)
      setLocation(elm)
    }
    
    const handlesquirefeet = (elm) => {
      setSquirefeet(elm)
    }
    
    const handleyearBuild = (elm) => {
      setyearBuild(elm)
    }
    
    const handlecategories = (elm) => {
      if (elm == 'All') {
        setCategories([])
      } else {
        setCategories(pre => pre.includes(elm) ? [...pre.filter((el) => el != elm)] : [...pre, elm])
      }
    }
    
    const handleCityChange = (city) => {
      setSelectedCity(city);
    }

    const filterFunctions = {
      handlelistingStatus,
      handlepropertyTypes,
      handlepriceRange,
      handlebedrooms,
      handlebathroms,
      handlelocation,
      handlesquirefeet,
      handleyearBuild,
      handlecategories,
      priceRange,
      listingStatus,
      propertyTypes,
      categories,
      resetFilter,
      setSearchQuery
    }

      const handleFilterChange = (filters) => {
    console.log('Filters changed, calling server-side filtering:', filters);
    setCurrentFilters(filters); // 保存当前筛选条件
    fetchFilteredListings(filters);
  };

    // 提取元数据（车库类型和地下室类型）
    const extractMetadata = (listingsData) => {
      if (!listingsData || !Array.isArray(listingsData) || listingsData.length === 0) {
        // 使用固定的选项
        setFilterMetadata({
          propertyTypes: [],
          basementTypes: filterConfig.moreFilters.basement.options.map(option => option.value)
        });
        return;
      }

      // 使用固定的 basement 选项
      const basementTypes = filterConfig.moreFilters.basement.options.map(option => option.value);

      // Update metadata state
      setFilterMetadata(prev => ({
        ...prev,
        basementTypes
      }));

      // Output debugging information
      console.log('Using fixed basement types:', basementTypes);
    };

    // Apply initial filtering after component mounts
    useEffect(() => {
      // Use default filtering conditions
        const defaultFilters = {
          search: '',
          propertyTab: filterConfig.propertyTab.defaultValue,
          timeFilter: filterConfig.timeFilter.defaultValue,
        propertyType: {...filterConfig.propertyType.defaultValue},
          priceRange: { min: filterConfig.price.min, max: filterConfig.price.max },
          moreFilters: {
            bedrooms: '',
            bathrooms: '',
            garageParking: [],
            basement: [],
            soldPeriod: ''
          }
        };
        
      setCurrentFilters(defaultFilters); // 保存默认筛选条件
      fetchFilteredListings(defaultFilters);
    }, []);
    
    useEffect(() => {
      const a = mapFilteredData ?? sortedFilteredData
      setPageItems(a.slice((pageNumber - 1) * 4, pageNumber * 4))
      setPageContentTrac([((pageNumber - 1) * 4) + 1, pageNumber * 4, a.length])
    }, [pageNumber, sortedFilteredData, mapFilteredData])

    useEffect(() => {
      if(filteredData.length > 0) {
        // 判断第一条数据状态 即可知是 Active 还是 Sold/Leased
        const s = filteredData[0].MlsStatus
        // 排序
        filteredData.sort((a, b) => {
          if(s == 'Sold' || s == 'Leased') {
            if(currentSortingOption == 'Newest') {
              // 修复：返回数字而不是布尔值，使用Date对象进行正确的日期比较
              const dateA = new Date(a.PurchaseContractDate);
              const dateB = new Date(b.PurchaseContractDate);
              return dateB - dateA; // 最新的在前
            } else if(currentSortingOption == 'Price Low') {
              // 修复：返回数字而不是布尔值，添加安全的数字转换
              const priceA = parseFloat(a.ClosePrice) || 0;
              const priceB = parseFloat(b.ClosePrice) || 0;
              return priceA - priceB; // 价格从低到高
            } else if(currentSortingOption == 'Price High') {
              // 修复：返回数字而不是布尔值
              const priceA = parseFloat(a.ClosePrice) || 0;
              const priceB = parseFloat(b.ClosePrice) || 0;
              return priceB - priceA; // 价格从高到低
            }
          } else {
            if(currentSortingOption == 'Newest') {
              // 修复：返回数字而不是布尔值，使用Date对象进行正确的时间戳比较
              const dateA = new Date(a.OriginalEntryTimestamp);
              const dateB = new Date(b.OriginalEntryTimestamp);
              return dateB - dateA; // 最新的在前
            } else if(currentSortingOption == 'Price Low') {
              // 修复：返回数字而不是布尔值，添加安全的数字转换
              const priceA = parseFloat(a.ListPrice) || 0;
              const priceB = parseFloat(b.ListPrice) || 0;
              return priceA - priceB; // 价格从低到高
            } else if(currentSortingOption == 'Price High') {
              // 修复：返回数字而不是布尔值
              const priceA = parseFloat(a.ListPrice) || 0;
              const priceB = parseFloat(b.ListPrice) || 0;
              return priceB - priceA; // 价格从高到低
            }
          }
          // 修复：添加默认返回值
          return 0;
        })
      }
      setPageNumber(1)
      setSortedFilteredData([...filteredData])
    }, [filteredData, currentSortingOption])

    return (
      <>
        <ScreenSizeWarning />
        <div className="advance-feature-modal">
          <div
            className="modal fade"
            id="advanceSeachModal"
            tabIndex={-1}
            aria-labelledby="advanceSeachModalLabel"
            aria-hidden="true"
          >
            <AdvanceFilterModal filterFunctions={filterFunctions} />
          </div>
        </div>
        {/* <!-- Advance Feature Modal End --> */}

        {/* Property Filtering */}
        <section className="p-0 bgc-f7">
          <div className="container-fluid">
            <div className="col-12">
              <div className="advance-search-list property-filters-fixed">
                <PropertyFilters onFilterChange={handleFilterChange} metadata={filterMetadata} />
              </div>
            </div>
            
            <div className="row property-filtering-with-fixed-filters">
              {/* 在小屏幕上，地图显示在上方 */}
              {isSmallScreen && (
                <div className="col-12 mb-4">
                  <div className="map-container" style={{ height: '400px' }}>
                    {loading ? (
                      <div className="d-flex justify-content-center align-items-center h-100">
                        <div className="text-center">
                          <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          <p className="mt-2">{t('LoadingMapData')}</p>
                        </div>
                      </div>
                    ) : (
                      <ListingMap1 
                        displayListings={sortedFilteredData} 
                        setMapFilteredData={setMapFilteredData}
                        schoolData={[]}
                        externalSchoolDistrictPolygons={[]}
                      currentFilters={currentFilters}
                      />
                    )}
                  </div>
                </div>
              )}
              
              {/* 列表部分 */}
              <div className={isSmallScreen ? "col-12" : (isMapFullscreen ? "d-none" : "col-xl-5")}>
                <div className="half_map_area_content">
                  <h4 className="mb-2" style={{ fontSize: '18px', fontWeight: '600', color: '#333', marginBottom: '8px' }}>{t('Property Information')}</h4>

                  <div className="row align-items-center mb-3">
                    <TopFilterBar 
                      pageContentTrac={pageContentTrac} 
                      colstyle={colstyle} 
                      setColstyle={setColstyle} 
                      setCurrentSortingOption={setCurrentSortingOption}
                    />
                  </div>
                  
                  {loading ? (
                    <div className="row">
                      <div className="col-12 text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-2">{t('LoadingPropertyData')}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="row">
                      <FeaturedListings colstyle={colstyle} data={pageItems} />
                    </div>
                  )}

                  {!loading && (
                    <div className="row text-center">
                      <PaginationTwo 
                        pageCapacity={4} 
                        data={mapFilteredData ?? sortedFilteredData}
                        pageNumber={pageNumber} 
                        setPageNumber={setPageNumber}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* 在大屏幕上，地图显示在右侧 */}
              {!isSmallScreen && (
              <div className={`${isMapFullscreen ? "col-12 map-fullscreen" : "col-xl-7"}`} style={{ overflow: "hidden", position: "relative" }}>
                {/* 全屏切换按钮 */}
                <button
                  className="map-toggle-btn"
                  onClick={() => setIsMapFullscreen(!isMapFullscreen)}
                  title={isMapFullscreen ? t('ShowPropertyList') : t('MapFullscreen')}
                >
                  {isMapFullscreen ? '▶' : '◀'}
                </button>
                <div className="half_map_area map-canvas half_style">
                  {loading ? (
                    <div className="d-flex justify-content-center align-items-center h-100">
                      <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-2">{t('LoadingMapData')}</p>
                      </div>
                    </div>
                  ) : (
                    <ListingMap1 
                      displayListings={sortedFilteredData} 
                      setMapFilteredData={setMapFilteredData}
                      schoolData={[]}
                      externalSchoolDistrictPolygons={[]}
                      currentFilters={currentFilters}
                    />
                  )}
                </div>
              </div>
              )}
            </div>
            
            {/* 大屏幕时的固定地图（在布局外部） */}
            {!isSmallScreen && (
              <div className={`fixed-map-container d-none d-xl-block ${isMapFullscreen ? "map-fullscreen" : ""}`}>
                {/* 固定地图的全屏切换按钮 */}
                <button
                  className="map-toggle-btn"
                  onClick={() => setIsMapFullscreen(!isMapFullscreen)}
                  title={isMapFullscreen ? t('ShowPropertyList') : t('MapFullscreen')}
                >
                  {isMapFullscreen ? '▶' : '◀'}
                </button>
                <div className="half_map_area map-canvas half_style">
                  {loading ? (
                    <div className="d-flex justify-content-center align-items-center h-100">
                      <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
          </div>
                        <p className="mt-2">{t('LoadingMapData')}</p>
                      </div>
                    </div>
                  ) : (
                    <ListingMap1 
                      displayListings={sortedFilteredData} 
                      setMapFilteredData={setMapFilteredData}
                      schoolData={[]}
                      externalSchoolDistrictPolygons={[]}
                      currentFilters={currentFilters}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </>
    )
}

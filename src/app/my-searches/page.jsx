'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import DefaultHeader from '@/components/common/DefaultHeader';
import dynamic from 'next/dynamic';
import styles from './my-searches.module.css';

// 动态导入地图组件
const MapPreview = dynamic(() => import('./MapPreview'), { 
  ssr: false,
  loading: () => <div className="bg-light d-flex align-items-center justify-content-center" style={{height: '200px'}}>
    <span className="text-muted">加载地图中...</span>
  </div>
});

const MySearchesPage = () => {
  const t = useTranslations('common');
  const mapT = useTranslations('map');
  const locale = useLocale(); // 使用全局语言设置
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDetails, setExpandedDetails] = useState(new Set()); // 展开的详情卡片

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/');
      return;
    }

    if (isSignedIn) {
      fetchSearches();
    }
  }, [isSignedIn, isLoaded, router]);

  const fetchSearches = async () => {
    try {
      const response = await fetch('/api/user-searches');
      const result = await response.json();
      
      if (result.success) {
        setSearches(result.searches);
      } else {
        console.error('Failed to fetch searches:', result.error);
      }
    } catch (error) {
      console.error('Error fetching searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSearch = async (searchId) => {
    if (!confirm(t('Are you sure you want to delete this search?'))) {
      return;
    }

    try {
      const response = await fetch(`/api/user-searches?id=${searchId}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        setSearches(searches.filter(search => search.id !== searchId));
      } else {
        alert('Failed to delete search');
      }
    } catch (error) {
      console.error('Error deleting search:', error);
      alert('Failed to delete search');
    }
  };

  const handleEmailAlertsChange = async (searchId, newValue) => {
    try {
      const response = await fetch('/api/user-searches', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          searchId,
          emailAlerts: newValue,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setSearches(searches.map(search => 
          search.id === searchId 
            ? { ...search, email_alerts: newValue }
            : search
        ));
      } else {
        alert('Failed to update email alerts');
      }
    } catch (error) {
      console.error('Error updating email alerts:', error);
      alert('Failed to update email alerts');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSearchSummary = (searchData) => {
    if (!searchData) return { summary: '', details: [] };
    
    try {
      const data = typeof searchData === 'string' ? JSON.parse(searchData) : searchData;
      
      const polyCount = data.polygon ? data.polygon.length : 0;
      const filtered = data.filteredCount || 0;
      
      const details = [];
      
      // 搜索区域信息
      if (polyCount > 0) {
        details.push({ 
          icon: 'fas fa-draw-polygon', 
          label: '搜索区域', 
          value: `${polyCount}个坐标点`,
          labelEn: 'Search Area',
          valueEn: `${polyCount} coordinates`
        });
      }
      
      // 房源数量
      details.push({ 
        icon: 'fas fa-home', 
        label: '找到房源', 
        value: `${filtered} 个`,
        labelEn: 'Properties Found',
        valueEn: `${filtered} properties`
      });
      
      // 地图中心和缩放级别
      if (data.mapCenter) {
        details.push({ 
          icon: 'fas fa-map-marker', 
          label: '地图中心', 
          value: `${data.mapCenter.lat.toFixed(4)}, ${data.mapCenter.lng.toFixed(4)}`,
          labelEn: 'Map Center',
          valueEn: `${data.mapCenter.lat.toFixed(4)}, ${data.mapCenter.lng.toFixed(4)}`
        });
      }
      
      if (data.mapZoom) {
        details.push({ 
          icon: 'fas fa-search-plus', 
          label: '缩放级别', 
          value: `${data.mapZoom}x`,
          labelEn: 'Zoom Level',
          valueEn: `${data.mapZoom}x`
        });
      }
      
      // 筛选条件信息
      if (data.filters) {
        const filters = data.filters;
        
        // 搜索关键词
        if (filters.search) {
          details.push({ 
            icon: 'fas fa-search', 
            label: '搜索关键词', 
            value: filters.search,
            labelEn: 'Search Keywords',
            valueEn: filters.search
          });
        }
        
        // 房产类型
        if (filters.propertyTab) {
          const tabLabels = {
            'forSale': '出售',
            'forRent': '出租',
            'sold': '已售',
            'leased': '已租'
          };
          const tabLabelsEn = {
            'forSale': 'For Sale',
            'forRent': 'For Rent', 
            'sold': 'Sold',
            'leased': 'Leased'
          };
          details.push({ 
            icon: 'fas fa-tag', 
            label: '房产状态', 
            value: tabLabels[filters.propertyTab] || filters.propertyTab,
            labelEn: 'Property Status',
            valueEn: tabLabelsEn[filters.propertyTab] || filters.propertyTab
          });
        }
        
        // 价格范围
        if (filters.priceRange && (filters.priceRange.min > 0 || filters.priceRange.max < 5000000)) {
          const formatPrice = (price) => `$${(price / 1000).toFixed(0)}K`;
          details.push({ 
            icon: 'fas fa-dollar-sign', 
            label: '价格范围', 
            value: `${formatPrice(filters.priceRange.min)} - ${formatPrice(filters.priceRange.max)}`,
            labelEn: 'Price Range',
            valueEn: `${formatPrice(filters.priceRange.min)} - ${formatPrice(filters.priceRange.max)}`
          });
        }
        
        // 房型筛选
        if (filters.propertyType && filters.propertyType.type) {
          let typeValue = filters.propertyType.type;
          if (filters.propertyType.subTypes && filters.propertyType.subTypes.length > 0) {
            typeValue += ` (${filters.propertyType.subTypes.length} 子类型)`;
          }
          details.push({ 
            icon: 'fas fa-home', 
            label: '房屋类型', 
            value: typeValue,
            labelEn: 'Property Type',
            valueEn: typeValue
          });
        }
        
        // 更多筛选条件
        if (filters.moreFilters) {
          const moreFilters = filters.moreFilters;
          
          // 卧室数
          if (moreFilters.bedrooms) {
            details.push({ 
              icon: 'fas fa-bed', 
              label: '卧室数', 
              value: `${moreFilters.bedrooms}+ 间`,
              labelEn: 'Bedrooms',
              valueEn: `${moreFilters.bedrooms}+ bedrooms`
            });
          }
          
          // 浴室数
          if (moreFilters.bathrooms) {
            details.push({ 
              icon: 'fas fa-bath', 
              label: '浴室数', 
              value: `${moreFilters.bathrooms}+ 间`,
              labelEn: 'Bathrooms',
              valueEn: `${moreFilters.bathrooms}+ bathrooms`
            });
          }
          
          // 车库/停车位
          if (moreFilters.garageParking && moreFilters.garageParking.length > 0) {
            details.push({ 
              icon: 'fas fa-car', 
              label: '停车设施', 
              value: moreFilters.garageParking.join(', '),
              labelEn: 'Parking',
              valueEn: moreFilters.garageParking.join(', ')
            });
          }
          
          // 地下室
          if (moreFilters.basement && moreFilters.basement.length > 0) {
            details.push({ 
              icon: 'fas fa-layer-group', 
              label: '地下室', 
              value: moreFilters.basement.join(', '),
              labelEn: 'Basement',
              valueEn: moreFilters.basement.join(', ')
            });
          }
        }
      }
      
      // 时间戳
      if (data.timestamp) {
        const searchTime = new Date(data.timestamp);
        details.push({ 
          icon: 'fas fa-clock', 
          label: '搜索时间', 
          value: searchTime.toLocaleString('zh-CN'),
          labelEn: 'Search Time',
          valueEn: searchTime.toLocaleString('en-US')
        });
      }
      
      return {
        summary: `搜索区域: ${polyCount}个坐标点，找到 ${filtered} 个房源`,
        summaryEn: `Search Area: ${polyCount} coordinates, ${filtered} properties found`,
        details
      };
    } catch (e) {
      return { 
        summary: '搜索数据解析错误', 
        summaryEn: 'Search data parsing error',
        details: [] 
      };
    }
  };

  const safeParseSearchData = (searchData) => {
    if (!searchData) return null;
    
    try {
      return typeof searchData === 'string' ? JSON.parse(searchData) : searchData;
    } catch (e) {
      console.error('Error parsing search data:', e);
      return null;
    }
  };

  const getFilteredCount = (searchData) => {
    const data = safeParseSearchData(searchData);
    return data ? (data.filteredCount || 0) : 0;
  };

  const toggleDetails = (searchId) => {
    const newExpanded = new Set(expandedDetails);
    if (newExpanded.has(searchId)) {
      newExpanded.delete(searchId);
    } else {
      newExpanded.add(searchId);
    }
    setExpandedDetails(newExpanded);
  };

  if (!isLoaded || loading) {
    return (
      <div className="wrapper">
        <DefaultHeader />
        <div className="container mt-5">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">{t('Loading')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="wrapper">
      <DefaultHeader />
      
      <div className="container mt-5 pt-5 mb-5">
        {/* 页面标题 */}
        <div className="row mb-4">
          <div className="col-12">
            <div className={`${styles.pageHeader} d-flex align-items-start justify-content-between flex-column flex-md-row`}>
              <div>
                <h2 className="mb-1">
                  <i className="fas fa-bookmark text-primary me-2"></i>
                  {t('My Saved Searches')}
                </h2>
                <p className="text-muted mb-0">
                  {t('Manage your saved search areas and email alert settings')}
                </p>
              </div>
              <div className="text-end mt-3 mt-md-0">
                <div className="d-flex align-items-center gap-3">
                  {/* 搜索计数 */}
                  <div className="text-center">
                    <span className="badge bg-primary fs-6">{searches.length}/5</span>
                    <p className="small text-muted mb-0 mt-1">
                      {t('Saved Searches')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {searches.length === 0 ? (
          <div className="row">
            <div className="col-lg-8 mx-auto">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <div className="mb-4">
                    <i className="fas fa-map-marker-alt text-muted" style={{ fontSize: '4rem', opacity: 0.3 }}></i>
                  </div>
                  <h4 className="text-muted mb-3">{t('No saved searches')}</h4>
                  <p className="text-muted mb-4">
                    {locale === 'zh' 
                      ? '使用地图搜索功能画出区域后，点击"保存检索区域"按钮来保存您的搜索'
                      : 'After drawing an area using the map search function, click the "Save Search Area" button to save your search'
                    }
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => router.push('/')}
                  >
                    <i className="fas fa-search me-2"></i>
                    {locale === 'zh' ? '开始搜索' : 'Start Search'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="row">
            {searches.map((search) => {
              // 为每个搜索项添加错误边界
              try {
                return (
              <div key={search.id} className="col-md-6 col-lg-4 mb-4">
                <div className={`card h-100 ${styles.searchCard}`}>
                  {/* 地图预览 */}
                  <div className={`${styles.mapPreview} position-relative`}>
                    <MapPreview searchData={search.search_data} />
                    <div className="position-absolute top-0 end-0 m-2">
                      <span className={`badge ${styles.searchBadge}`}>
                        <i className="fas fa-map-marker-alt me-1"></i>
                        {getFilteredCount(search.search_data)} {locale === 'zh' ? '房源' : 'Listings'}
                      </span>
                    </div>
                  </div>
                  
                  {/* 卡片内容 */}
                  <div className={`card-body ${styles.cardBody} d-flex flex-column`}>
                    <div className="flex-grow-1">
                      <h5 className={`card-title ${styles.searchTitle} mb-2`}>
                        <i className="fas fa-bookmark me-2"></i>
                        {search.name}
                      </h5>
                      
                      {(() => {
                        const searchInfo = getSearchSummary(search.search_data);
                        return (
                          <>
                            <p className={`card-text ${styles.searchSummary} mb-2`}>
                              {locale === 'zh' ? searchInfo.summary : searchInfo.summaryEn}
                            </p>
                            
                            {/* 详细信息折叠区域 */}
                            {searchInfo.details && searchInfo.details.length > 0 && (
                              <div className="mb-3">
                                <button
                                  className="btn btn-link btn-sm p-0 text-decoration-none"
                                  onClick={() => toggleDetails(search.id)}
                                  style={{ fontSize: '0.85rem' }}
                                >
                                  <i className={`fas fa-chevron-${expandedDetails.has(search.id) ? 'up' : 'down'} me-1`}></i>
                                  {t('Details')}
                                </button>
                                
                                {expandedDetails.has(search.id) && (
                                  <div className="mt-2 p-2 bg-light rounded" style={{ fontSize: '0.8rem' }}>
                                    {searchInfo.details.map((detail, index) => (
                                      <div key={index} className="d-flex align-items-center mb-1">
                                        <i className={`${detail.icon} text-muted me-2`} style={{ width: '12px' }}></i>
                                        <span className="text-muted me-1">
                                          {locale === 'zh' ? detail.label : detail.labelEn}:
                                        </span>
                                        <span className="fw-medium">
                                          {locale === 'zh' ? detail.value : detail.valueEn}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        );
                      })()}
                      
                      <div className="mb-3">
                        <small className={styles.timeStamp}>
                          <i className="fas fa-clock me-1"></i>
                          {t('Created')}: {formatDate(search.created_at)}
                        </small>
                      </div>
                      
                      {/* 邮件提醒设置 */}
                      <div className={`${styles.emailAlertsSection} mb-3`}>
                        <label className="form-label small fw-bold mb-2">
                          <i className="fas fa-bell me-1"></i>
                          {t('Email Alerts')}
                        </label>
                        <select
                          className={`form-select form-select-sm ${styles.alertSelect}`}
                          value={search.email_alerts}
                          onChange={(e) => handleEmailAlertsChange(search.id, e.target.value)}
                        >
                          <option value="off">{t('Off')}</option>
                          <option value="daily">{t('Daily')}</option>
                          <option value="every_other_day">{t('Every Other Day')}</option>
                        </select>
                      </div>
                    </div>
                    
                    {/* 操作按钮 */}
                    <div className={`d-flex ${styles.actionButtons} mt-auto justify-content-end`}>
                      <button
                        className={`btn ${styles.deleteButton}`}
                        onClick={() => handleDeleteSearch(search.id)}
                        title={t('Delete')}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
                  );
              } catch (renderError) {
                console.error('Error rendering search item:', renderError, search);
                return (
                  <div key={search.id} className="col-md-6 col-lg-4 mb-4">
                    <div className="card h-100 border-danger">
                      <div className="card-body text-center">
                        <i className="fas fa-exclamation-triangle text-danger mb-2" style={{fontSize: '2rem'}}></i>
                        <h6 className="text-danger">
                          {locale === 'zh' ? '搜索项渲染错误' : 'Search Item Render Error'}
                        </h6>
                        <p className="text-muted small">{search.name || (locale === 'zh' ? '未知搜索' : 'Unknown Search')}</p>
                        <button 
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteSearch(search.id)}
                        >
                          {locale === 'zh' ? '删除此项' : 'Delete This Item'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
            })}
          </div>
        )}
        
        {/* 底部提示 */}
        <div className="row mt-4">
          <div className="col-12">
            {searches.length >= 5 && (
              <div className={`alert ${styles.limitAlert} shadow-sm`}>
                <div className="d-flex align-items-center">
                  <i className="fas fa-exclamation-triangle text-warning me-3" style={{fontSize: '1.5rem'}}></i>
                  <div>
                    <h6 className="alert-heading mb-1">{mapT('Maximum 5 searches allowed')}</h6>
                  </div>
                </div>
              </div>
            )}
            
            <div className="text-center">
              <p className="text-muted small">
                <i className="fas fa-info-circle me-1"></i>
                {t('Contact us for more searches')} · 
                <a href="/contact" className="text-decoration-none ms-1">
                  {locale === 'zh' ? '联系我们' : 'Contact Us'}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MySearchesPage;
'use client';

import { useCallback } from 'react';
import { 
  trackEvent, 
  trackUserAction, 
  trackPropertyView, 
  trackSearch, 
  trackLogin, 
  trackSignup, 
  trackContactSubmit 
} from '@/components/analytics/GoogleAnalytics';

// 自定义Google Analytics Hook
export const useGoogleAnalytics = () => {
  
  // 通用事件追踪
  const track = useCallback((action, category, label, value) => {
    trackEvent(action, category, label, value);
  }, []);

  // 用户行为追踪
  const trackUser = useCallback((action, details = {}) => {
    trackUserAction(action, details);
  }, []);

  // 房产查看追踪
  const trackProperty = useCallback((propertyId, propertyType) => {
    trackPropertyView(propertyId, propertyType);
  }, []);

  // 搜索追踪
  const trackSearchAction = useCallback((searchTerms, filters = {}) => {
    trackSearch(searchTerms, filters);
  }, []);

  // 登录追踪
  const trackLoginAction = useCallback((method = 'google') => {
    trackLogin(method);
  }, []);

  // 注册追踪
  const trackSignupAction = useCallback((method = 'google') => {
    trackSignup(method);
  }, []);

  // 联系表单提交追踪
  const trackContact = useCallback((type = 'general') => {
    trackContactSubmit(type);
  }, []);

  // 页面互动追踪
  const trackPageInteraction = useCallback((element, action, page) => {
    track(action, 'page_interaction', `${page}_${element}`);
  }, [track]);

  // 学校区域查看追踪
  const trackSchoolDistrictView = useCallback((schoolName, district) => {
    track('view_school_district', 'education', `${district}_${schoolName}`);
  }, [track]);

  // 地图操作追踪
  const trackMapInteraction = useCallback((action, details) => {
    track(action, 'map_interaction', JSON.stringify(details));
  }, [track]);

  // 筛选器使用追踪
  const trackFilterUsage = useCallback((filterType, filterValue) => {
    track('use_filter', 'property_filter', `${filterType}_${filterValue}`);
  }, [track]);

  // 保存搜索追踪
  const trackSaveSearch = useCallback((searchCriteria) => {
    track('save_search', 'user_action', JSON.stringify(searchCriteria));
  }, [track]);

  // 页面停留时间追踪
  const trackTimeOnPage = useCallback((page, timeSpent) => {
    track('time_on_page', 'engagement', page, timeSpent);
  }, [track]);

  // 错误追踪
  const trackError = useCallback((errorType, errorMessage, page) => {
    track('error', 'technical', `${page}_${errorType}`, errorMessage);
  }, [track]);

  return {
    track,
    trackUser,
    trackProperty,
    trackSearchAction,
    trackLoginAction,
    trackSignupAction,
    trackContact,
    trackPageInteraction,
    trackSchoolDistrictView,
    trackMapInteraction,
    trackFilterUsage,
    trackSaveSearch,
    trackTimeOnPage,
    trackError
  };
};

export default useGoogleAnalytics;
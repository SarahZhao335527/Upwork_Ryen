'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import useGoogleAnalytics from '@/hooks/useGoogleAnalytics';

// 创建一个上下文，用于在整个应用中跟踪用户行为
export default function UserActionTracker({ children }) {
  const router = useRouter();
  const { isSignedIn, user } = useUser();
  const ga = useGoogleAnalytics();
  // 使用 ref 来跟踪上一次的登录状态
  const prevIsSignedInRef = useRef(isSignedIn);
  // 跟踪上一次记录的URL，避免重复记录
  const lastRecordedUrlRef = useRef('');
  // 跟踪页面停留时间
  const [pageEnterTime, setPageEnterTime] = useState(null);
  
  // 记录用户行为的函数
  const trackUserAction = useCallback(async (actionData) => {
    try {
      console.log('准备跟踪用户行为:', actionData);
      
      // 同时发送到Google Analytics
      if (ga && actionData.action_type) {
        switch (actionData.action_type) {
          case 'login':
            ga.trackLoginAction('google');
            break;
          case 'logout':
            ga.trackUser('logout');
            break;
          case 'page_view':
            // 页面浏览已在GoogleAnalytics组件中自动处理
            break;
          case 'search':
            ga.trackSearchAction(actionData.description, actionData.additional_data);
            break;
          case 'page_exit':
            if (actionData.additional_data?.time_spent_ms) {
              ga.trackTimeOnPage(actionData.page_url, actionData.additional_data.time_spent_ms);
            }
            break;
          default:
            ga.trackUser(actionData.action_type, actionData.additional_data);
        }
      }
      
      const response = await fetch('/api/user-actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...actionData,
        }),
      });
      
      const responseData = await response.json();
      
      if (!response.ok) {
        console.error('跟踪用户行为失败:', responseData);
      } else {
        console.log('成功跟踪用户行为:', responseData);
      }
    } catch (error) {
      console.error('跟踪用户行为时发生错误:', error);
    }
  }, [ga]);
  
  // 跟踪页面浏览
  useEffect(() => {
    console.log('UserActionTracker 组件已加载');
    
    // 记录页面浏览行为
    const trackPageView = () => {
      const currentUrl = window.location.href;
      
      // 如果是同一个URL，避免重复记录
      if (lastRecordedUrlRef.current === currentUrl) {
        console.log('避免重复记录同一URL:', currentUrl);
        return;
      }
      
      console.log('准备记录页面浏览:', document.title);
      
      // 记录页面进入时间
      const now = new Date();
      setPageEnterTime(now);
      
      // 如果有上一个页面，记录页面停留时间
      if (lastRecordedUrlRef.current && pageEnterTime) {
        const timeSpentMs = now - pageEnterTime;
        if (timeSpentMs > 1000) { // 只记录停留超过1秒的页面
          trackUserAction({
            action_type: 'page_exit',
            description: `离开页面: ${document.title}`,
            page_url: lastRecordedUrlRef.current,
            additional_data: {
              next_url: currentUrl,
              time_spent_ms: timeSpentMs,
              time_spent_readable: formatTimeSpent(timeSpentMs)
            }
          });
        }
      }
      
      // 更新最后记录的URL
      lastRecordedUrlRef.current = currentUrl;
      
      // 收集额外的浏览器和设备信息
      const browserInfo = getBrowserInfo();
      const deviceInfo = getDeviceInfo();
      
      trackUserAction({
        action_type: 'page_view',
        description: `访问页面: ${document.title}`,
        page_url: currentUrl,
        additional_data: {
          referrer: document.referrer,
          url: currentUrl,
          path: window.location.pathname,
          query: window.location.search,
          screen_size: `${window.innerWidth}x${window.innerHeight}`,
          browser: browserInfo,
          device: deviceInfo,
          timestamp: now.toISOString()
        }
      });
    };
    
    // 获取浏览器信息
    const getBrowserInfo = () => {
      const ua = navigator.userAgent;
      let browserName = "未知";
      let browserVersion = "";
      
      // 检测Chrome
      if (ua.indexOf("Chrome") > -1) {
        browserName = "Chrome";
        const match = ua.match(/Chrome\/(\d+\.\d+)/);
        if (match) browserVersion = match[1];
      } 
      // 检测Firefox
      else if (ua.indexOf("Firefox") > -1) {
        browserName = "Firefox";
        const match = ua.match(/Firefox\/(\d+\.\d+)/);
        if (match) browserVersion = match[1];
      }
      // 检测Safari
      else if (ua.indexOf("Safari") > -1) {
        browserName = "Safari";
        const match = ua.match(/Version\/(\d+\.\d+)/);
        if (match) browserVersion = match[1];
      }
      // 检测Edge
      else if (ua.indexOf("Edg") > -1) {
        browserName = "Edge";
        const match = ua.match(/Edg\/(\d+\.\d+)/);
        if (match) browserVersion = match[1];
      }
      
      return {
        name: browserName,
        version: browserVersion,
        language: navigator.language,
        cookies_enabled: navigator.cookieEnabled
      };
    };
    
    // 获取设备信息
    const getDeviceInfo = () => {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      return {
        type: isMobile ? 'mobile' : 'desktop',
        platform: navigator.platform,
        online: navigator.onLine,
        screen_width: window.screen.width,
        screen_height: window.screen.height,
        pixel_ratio: window.devicePixelRatio
      };
    };
    
    // 格式化时间
    const formatTimeSpent = (ms) => {
      if (ms < 1000) return `${ms}毫秒`;
      if (ms < 60000) return `${Math.floor(ms / 1000)}秒`;
      return `${Math.floor(ms / 60000)}分${Math.floor((ms % 60000) / 1000)}秒`;
    };
    
    // 初始页面加载时记录
    trackPageView();
    
    // 监听路由变化
    const handleRouteChange = () => {
      // 延迟一点以确保标题已更新
      setTimeout(() => {
        trackPageView();
      }, 300);
    };
    
    // 创建一个 MutationObserver 来监听标题变化
    const titleObserver = new MutationObserver(() => {
      trackPageView();
    });
    
    // 开始观察标题变化
    if (document.querySelector('title')) {
      titleObserver.observe(document.querySelector('title'), {
        subtree: true,
        characterData: true,
        childList: true
      });
    }
    
    // 在页面卸载前记录停留时间
    const handleBeforeUnload = () => {
      if (pageEnterTime) {
        const timeSpentMs = new Date() - pageEnterTime;
        if (timeSpentMs > 1000) { // 只记录停留超过1秒的页面
          // 由于beforeunload事件中可能无法完成异步请求，
          // 这里使用同步的方式记录数据
          navigator.sendBeacon('/api/user-actions', JSON.stringify({
            action_type: 'page_exit',
            description: `关闭页面: ${document.title}`,
            page_url: window.location.href,
            additional_data: {
              time_spent_ms: timeSpentMs,
              time_spent_readable: formatTimeSpent(timeSpentMs),
              exit_type: 'browser_close'
            }
          }));
        }
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // 清理函数
    return () => {
      titleObserver.disconnect();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [trackUserAction, pageEnterTime]);
  
  // 监听用户登录状态变化，跟踪登录和登出事件
  useEffect(() => {
    // 如果用户登录状态发生变化
    if (prevIsSignedInRef.current !== isSignedIn) {
      if (isSignedIn) {
        // 用户登录
        trackUserAction({
          action_type: 'login',
          description: '用户登录',
          page_url: window.location.href,
          additional_data: {
            user_id: user?.id,
            user_email: user?.primaryEmailAddress?.emailAddress,
            user_name: user?.fullName || user?.username,
            login_time: new Date().toISOString()
          }
        });
      } else if (prevIsSignedInRef.current) {
        // 用户登出 - 只有在之前是登录状态时才记录登出
        trackUserAction({
          action_type: 'logout',
          description: '用户登出',
          page_url: window.location.href,
          additional_data: {
            // 无法获取已登出用户的信息
            logout_time: new Date().toISOString()
          }
        });
      }
      
      // 更新上一次的登录状态
      prevIsSignedInRef.current = isSignedIn;
    }
  }, [isSignedIn, user, trackUserAction]);
  
  // 跟踪点击事件
  useEffect(() => {
    const handleClick = (event) => {
      // 查找最近的带有 data-track 属性的元素
      let trackElement = event.target;
      while (trackElement && !trackElement.hasAttribute('data-track')) {
        trackElement = trackElement.parentElement;
      }
      
      // 如果找到了可跟踪的元素
      if (trackElement && trackElement.hasAttribute('data-track')) {
        const actionType = trackElement.getAttribute('data-track-type') || 'click';
        const componentId = trackElement.getAttribute('data-track-id');
        const description = trackElement.getAttribute('data-track-desc');
        
        // 捕获更多元素信息
        const elementInfo = {
          element_text: trackElement.innerText?.substring(0, 100),
          element_class: trackElement.className,
          element_tag: trackElement.tagName.toLowerCase(),
          element_id: trackElement.id,
          element_href: trackElement.href || null,
          x_position: event.clientX,
          y_position: event.clientY,
          timestamp: new Date().toISOString()
        };
        
        trackUserAction({
          action_type: actionType,
          description: description || `点击了 ${componentId || trackElement.tagName.toLowerCase()}`,
          component_id: componentId,
          additional_data: elementInfo
        });
      }
    };
    
    document.addEventListener('click', handleClick);
    
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [trackUserAction]);
  
  // 跟踪表单提交
  useEffect(() => {
    const handleFormSubmit = (event) => {
      if (event.target.tagName.toLowerCase() === 'form') {
        const form = event.target;
        const formId = form.id || form.getAttribute('name') || '未命名表单';
        const formAction = form.action || window.location.href;
        
        // 只记录表单字段名，不记录敏感信息
        const formFields = Array.from(form.elements)
          .filter(el => el.name)
          .map(el => ({
            name: el.name,
            type: el.type,
            has_value: el.value.length > 0
          }));
        
        trackUserAction({
          action_type: 'form_submit',
          description: `提交表单: ${formId}`,
          component_id: formId,
          page_url: window.location.href,
          additional_data: {
            form_action: formAction,
            form_method: form.method || 'get',
            form_fields: formFields,
            timestamp: new Date().toISOString()
          }
        });
      }
    };
    
    document.addEventListener('submit', handleFormSubmit);
    
    return () => {
      document.removeEventListener('submit', handleFormSubmit);
    };
  }, [trackUserAction]);
  
  return children;
} 
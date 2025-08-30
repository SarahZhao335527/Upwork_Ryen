'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Google Analytics配置
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

// 初始化gtag
export const initGA = () => {
  if (typeof window !== 'undefined' && GA_MEASUREMENT_ID) {
    // 创建gtag脚本
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, {
      page_title: document.title,
      page_location: window.location.href,
    });
  }
};

// 页面浏览事件
export const pageview = (url) => {
  if (typeof window !== 'undefined' && window.gtag && GA_MEASUREMENT_ID) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
      page_title: document.title,
      page_location: window.location.href,
    });
  }
};

// 自定义事件追踪
export const trackEvent = (action, category, label, value) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

// 特定事件追踪函数
export const trackUserAction = (action, details = {}) => {
  trackEvent(action, 'user_interaction', JSON.stringify(details));
};

export const trackPropertyView = (propertyId, propertyType) => {
  trackEvent('view_property', 'property', `${propertyType}_${propertyId}`);
};

export const trackSearch = (searchTerms, filters) => {
  trackEvent('search', 'property_search', JSON.stringify({ searchTerms, filters }));
};

export const trackLogin = (method) => {
  trackEvent('login', 'authentication', method);
};

export const trackSignup = (method) => {
  trackEvent('sign_up', 'authentication', method);
};

export const trackContactSubmit = (type) => {
  trackEvent('contact_submit', 'lead_generation', type);
};

// 主要的Google Analytics组件
const GoogleAnalytics = () => {
  const pathname = usePathname();

  useEffect(() => {
    if (GA_MEASUREMENT_ID) {
      initGA();
    }
  }, []);

  useEffect(() => {
    if (GA_MEASUREMENT_ID && pathname) {
      pageview(pathname);
    }
  }, [pathname]);

  if (!GA_MEASUREMENT_ID) {
    return null;
  }

  return (
    <>
      {/* Google Analytics Global Site Tag (gtag.js) */}
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              page_path: window.location.pathname,
              page_title: document.title,
              page_location: window.location.href,
            });
          `,
        }}
      />
    </>
  );
};

export default GoogleAnalytics;
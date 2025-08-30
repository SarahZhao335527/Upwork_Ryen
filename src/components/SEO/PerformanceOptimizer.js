'use client';

import { useEffect } from 'react';

export default function PerformanceOptimizer() {
  useEffect(() => {
    // 预加载关键资源
    const preloadCriticalResources = () => {
      // 仅预加载实际存在且必要的资源
      const criticalResources = [
        { href: '/images/reda-homes-logo.png', as: 'image' },
      ];

      criticalResources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource.href;
        link.as = resource.as;
        document.head.appendChild(link);
      });
    };

    // 懒加载非关键资源
    const lazyLoadNonCriticalResources = () => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              observer.unobserve(img);
            }
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        observer.observe(img);
      });
    };

    // 优化字体加载
    const optimizeFontLoading = () => {
      // 避免改变已有<link>的rel以免触发浏览器警告
    };

    // 延迟加载非关键CSS
    const lazyLoadNonCriticalCSS = () => {
      const nonCriticalCSS = [
        'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
      ];

      nonCriticalCSS.forEach(href => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.media = 'print';
        link.onload = function() { this.media = 'all'; };
        document.head.appendChild(link);
      });
    };

    // 优化图片加载
    const optimizeImageLoading = () => {
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        if (!img.loading) {
          img.loading = 'lazy';
        }
        
        // 添加错误处理
        img.onerror = function() {
          this.src = '/images/placeholder.jpg';
          this.alt = 'Image not available';
        };
      });
    };

    // 预连接到外部域名
    const preconnectToExternalDomains = () => {
      const domains = [
        'https://fonts.googleapis.com',
        'https://fonts.gstatic.com',
        'https://api.clerk.dev',
        'https://clerk.redahomes.ca',
      ];

      domains.forEach(domain => {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = domain;
        document.head.appendChild(link);
      });
    };

    // 优化JavaScript执行
    const optimizeJavaScriptExecution = () => {
      const scripts = document.querySelectorAll('script[data-lazy="true"]');
      scripts.forEach(script => {
        script.defer = true;
      });
    };

    // 添加性能监控
    const addPerformanceMonitoring = () => {
      if ('PerformanceObserver' in window) {
        // 监控LCP
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            console.log('LCP:', entry.startTime);
          }
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // 监控FID
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            console.log('FID:', entry.processingStart - entry.startTime);
          }
        }).observe({ entryTypes: ['first-input'] });

        // 监控CLS
        new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (!entry.hadRecentInput) {
              console.log('CLS:', entry.value);
            }
          }
        }).observe({ entryTypes: ['layout-shift'] });
      }
    };

    // 优化资源加载顺序
    const optimizeResourceLoading = () => {
      // 保持Next.js默认资源加载策略，避免手工修改引起hydration差异
    };

    // 执行所有优化
    const runOptimizations = () => {
      preloadCriticalResources();
      lazyLoadNonCriticalResources();
      optimizeFontLoading();
      lazyLoadNonCriticalCSS();
      optimizeImageLoading();
      preconnectToExternalDomains();
      optimizeJavaScriptExecution();
      addPerformanceMonitoring();
      optimizeResourceLoading();
    };

    // DOM加载完成后执行优化
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runOptimizations);
    } else {
      runOptimizations();
    }

    // 清理函数
    return () => {
      // 清理监听器
    };
  }, []);

  return null; // 此组件不渲染任何内容
}
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const DynamicCanonical = ({ baseUrl = 'https://redahomes.ca' }) => {
  const pathname = usePathname();

  useEffect(() => {
    // 动态添加规范链接
    const addCanonicalLink = () => {
      // 移除现有的规范链接
      const existingCanonical = document.querySelector('link[rel="canonical"]');
      if (existingCanonical) {
        existingCanonical.remove();
      }

      // 创建新的规范链接
      const canonicalUrl = `${baseUrl}${pathname}`;
      const canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      
      // 添加到head
      document.head.appendChild(canonicalLink);
    };

    // 添加规范链接
    addCanonicalLink();

    // 清理函数
    return () => {
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink) {
        canonicalLink.remove();
      }
    };
  }, [pathname, baseUrl]);

  // 返回null，因为这是一个纯功能组件
  return null;
};

export default DynamicCanonical; 
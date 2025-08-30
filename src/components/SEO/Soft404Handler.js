'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const Soft404Handler = ({ children, data, loading, error }) => {
  const router = useRouter();
  const [shouldShow404, setShouldShow404] = useState(false);

  useEffect(() => {
    // 检测软404情况
    const detectSoft404 = () => {
      // 情况1: 数据为空或null
      if (!loading && (!data || (Array.isArray(data) && data.length === 0))) {
        console.log('Soft404 detected: Empty data');
        return true;
      }

      // 情况2: 数据存在但内容为空
      if (!loading && data) {
        if (Array.isArray(data)) {
          // 检查数组中的项目是否有有效内容
          const hasValidContent = data.some(item => {
            if (typeof item === 'object' && item !== null) {
              // 检查对象是否有任何非空属性
              return Object.values(item).some(val => 
                val !== null && val !== undefined && val !== ''
              );
            }
            return item !== null && item !== undefined && item !== '';
          });
          
          if (!hasValidContent) {
            console.log('Soft404 detected: Array with no valid content');
            return true;
          }
        } else if (typeof data === 'object') {
          // 检查对象是否有有效内容
          const hasValidContent = Object.values(data).some(val => 
            val !== null && val !== undefined && val !== ''
          );
          
          if (!hasValidContent) {
            console.log('Soft404 detected: Object with no valid content');
            return true;
          }
        }
      }

      // 情况3: 错误状态
      if (error) {
        console.log('Soft404 detected: Error state');
        return true;
      }

      return false;
    };

    // 延迟检测，避免在加载过程中误判
    const timer = setTimeout(() => {
      if (detectSoft404()) {
        setShouldShow404(true);
        // 可以选择重定向到404页面或显示404内容
        // router.push('/404');
      }
    }, 1000); // 1秒延迟

    return () => clearTimeout(timer);
  }, [data, loading, error, router]);

  // 如果检测到软404，返回null或404内容
  if (shouldShow404) {
    return null; // 让父组件处理404
  }

  // 如果正在加载，显示加载状态
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // 正常情况，显示内容
  return children;
};

export default Soft404Handler; 
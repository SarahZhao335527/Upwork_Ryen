'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';

/**
 * 自定义Hook用于处理房源信息的模糊效果
 * 监听用户登录状态，并在登录成功后移除模糊效果
 */
export function useBlurEffect() {
  const { isSignedIn, isLoaded } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  
  // 监听登录状态变化
  useEffect(() => {
    if (isSignedIn && isLoaded) {
      console.log('User authenticated, refreshing blur effects');
      // 强制组件重新渲染以移除模糊效果
      setRefreshKey(prev => prev + 1);
      
      // 显示成功提示（可选）
      if (typeof window !== 'undefined') {
        console.log('Property information is now visible');
      }
    }
  }, [isSignedIn, isLoaded]);
  
  // 检查是否应该应用模糊效果
  const shouldBlur = (listing) => {
    if (!isLoaded) return false; // Clerk还在加载中，不应用模糊
    if (isSignedIn) return false; // 已登录用户，不应用模糊
    
    // 未登录用户且满足模糊条件
    return (
      listing.MlsStatus === 'Sold' || 
      listing.MlsStatus === 'Leased' || 
      listing.IsIDX === 0
    );
  };
  
  return {
    isSignedIn,
    isLoaded,
    shouldBlur,
    refreshKey // 可用于强制重新渲染
  };
} 
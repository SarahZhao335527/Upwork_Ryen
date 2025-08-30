"use client";
import React, { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import styles from './ScreenSizeWarning.module.css';

const ScreenSizeWarning = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const locale = useLocale();

  // 根据当前语言获取提示文本
  const getWarningText = () => {
    if (locale === 'zh') {
      return {
        title: '更好的体验，推荐使用大屏设备',
        description: '为了更方便地查看我们精细的学区地图，建议您使用平板或电脑浏览，会有更好的体验哦！',
        closeLabel: '关闭通知'
      };
    } else {
      return {
        title: 'Better Experience on Larger Screens',
        description: 'To fully explore our detailed school district maps, we strongly recommend using a larger screen such as a tablet or laptop.',
        closeLabel: 'Close notification'
      };
    }
  };

  const warningText = getWarningText();

  useEffect(() => {
    const checkScreenSize = () => {
      const screenWidth = window.innerWidth;
      const isSmall = screenWidth <= 1200;
      setIsSmallScreen(isSmall);
      
      if (isSmall && !sessionStorage.getItem('screenWarningDismissed')) {
        setIsVisible(true);
        
        // 4秒后自动关闭（增加时间让用户看到更美观的提示）
        const timer = setTimeout(() => {
          handleAutoClose();
        }, 4000);
        
        return () => clearTimeout(timer);
      }
    };

    // 初始检查
    checkScreenSize();
    
    // 监听窗口大小变化
    window.addEventListener('resize', checkScreenSize);
    
    return () => {
      window.removeEventListener('resize', checkScreenSize);
    };
  }, []);

  const handleAutoClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
    }, 300); // 匹配fadeOut动画时间
  };

  const handleClose = () => {
    setIsClosing(true);
    sessionStorage.setItem('screenWarningDismissed', 'true');
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
    }, 300); // 匹配fadeOut动画时间
  };

  if (!isVisible || !isSmallScreen) {
    return null;
  }

  return (
    <div className={`${styles.screenSizeWarning} ${isClosing ? styles.fadeOut : ''}`}>
      <div className={styles.content}>
        <span className={styles.icon}>🗺️</span>
        <div className={styles.message}>
          <div className={styles.title}>{warningText.title}</div>
          <div className={styles.description}>
            {warningText.description}
          </div>
        </div>
      </div>
      
      <button
        onClick={handleClose}
        className={styles.closeButton}
        aria-label={warningText.closeLabel}
      >
        ✕
      </button>
    </div>
  );
};

export default ScreenSizeWarning; 
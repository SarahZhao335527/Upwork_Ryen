"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";

const ScrollingNotification = () => {
  const t = useTranslations('common');
  const messages = [
    t('MapBasedHomeSearch'),
    t('UnlockEveryEducationalOpportunity'),
    t('ServingOttawaArea'),
    t('SchoolBoardsCovered'),
    t('CompleteSchoolInfo'),
    t('SpotIncorrectInfo'),
    t('RewardsForFeedback')
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    const interval = setInterval(() => {
      setIsAnimating(true);
      
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % messages.length);
        setIsAnimating(false);
      }, 600); // Animation duration
      
    }, 4000); // 4 seconds interval

    return () => clearInterval(interval);
  }, [messages.length, mounted]);

  if (!mounted) {
    return (
      <div className="scrolling-notification">
        <div className="notification-container">
          <div className="notification-content">
            <div className="notification-text">
              <div className="message-line">{messages[0]}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scrolling-notification">
      <div className="notification-container">
        <div className={`notification-content ${isAnimating ? 'sliding' : ''}`}>
          <div className="notification-text">
            <div className="message-line">{messages[currentIndex]}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScrollingNotification; 
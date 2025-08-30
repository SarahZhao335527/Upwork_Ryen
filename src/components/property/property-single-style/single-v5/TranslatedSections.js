"use client";

import React from "react";
import { useTranslations } from 'next-intl';

const TranslatedSections = ({ children, sectionType, className = "ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative" }) => {
  const t = useTranslations('common');
  
  const getTranslatedTitle = () => {
    switch(sectionType) {
      case 'overview':
        return t('Overview');
      case 'property-description':
        return t('Property Description');
      case 'property-details':
        return t('Property Details');
      case 'property-history':
        return t('Property History');
      case 'address':
        return t('Address');
      case 'features-amenities':
        return t('Features & Amenities');
      case 'schedule-tour':
        return t('Schedule a tour');
      case 'nearby-similar':
        return t('Nearby Similar Homes');
      default:
        return '';
    }
  };

  return (
    <div className={className}>
      <h4 className="title fz17 mb30">{getTranslatedTitle()}</h4>
      {children}
    </div>
  );
};

export default TranslatedSections; 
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
      case 'listing-history':
        return t('Listing History');
      case 'comparable-properties':
        return t('Comparable Properties');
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
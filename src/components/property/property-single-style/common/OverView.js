import listings from "@/data/listings";
import React from "react";
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';

const OverView = ({property}) => {
  const t = useTranslations('common');
  const locale = useLocale();
  
  // Helper function to translate property values based on current locale
  const translateValue = (key, value) => {
    if (!value) return '-';
    
    // If current locale is English, return the original English value
    if (locale === 'en') {
      return value;
    }
    
    // Chinese translations for zh locale
    const commonValues = {
      '2-Storey': '2层',
      '1-Storey': '1层',
      '3-Storey': '3层',
      'Bungalow': '平房',
      'Bungalow-Raised': '错层平房',
      'Raised': '错层',
      'Split Level': '分层',
      'Bi-Level': '双层',
      'Tri-Level': '三层',
      'Attached': '连接式',
      'Detached': '独立式',
      'Semi-Detached': '半独立式',
      'Residential Freehold': '独立产权住宅',
      'Residential Condo': '公寓住宅',
      'Att/Row/Townhouse': '联排住宅',
      'Condo Apartment': '共管公寓',
      'Condo Townhouse': '共管联排别墅',
      'Detached Condo': '独立共管住宅',
      'Semi-Detached Condo': '半独立共管住宅',
      'Parking Space': '停车位',
      'Common Element Condo': '共构共管住宅',
      'Co-op Apartment': '合作公寓',
      'Leasehold Condo': '租赁式共管住宅',
      'Sale Of Business': '商业转让',
      'Land': '土地',
      'Commercial Retail': '商业零售地产',
      'Investment': '投资型物业',
      'Industrial': '工业地产',
      'Office': '办公用房',
      'Store W Apt/Office': '带公寓或办公用房的商铺',
      'Farm': '农场',
      'MobileTrailer': '移动房屋',
      'Other': '其他',
      'Link': '连接式住宅',
      'Modular Home': '模块化住宅',
      'Vacant Land': '空置土地',
      'Duplex': '双拼住宅',
      'Triplex': '三拼住宅',
      'Fourplex': '四拼住宅',
      'Multiplex': '多拼住宅',
      'Rural Residential': '乡村住宅'
    };
    
    // Check if the value is in our common values mapping
    if (commonValues[value]) {
      return commonValues[value];
    }
    
    // For complex values like "Residential Freehold-Att/Row/Townhouse", 
    // try to translate individual parts
    if (value.includes('-')) {
      const parts = value.split('-');
      const translatedParts = parts.map(part => commonValues[part.trim()] || part.trim());
      return translatedParts.join('-');
    }
    
    return value;
  };
  
  const overviewData = [
    {
      icon: "flaticon-bed",
      label: t('Bedroom'),
      value: property.BedroomsTotal,
    },
    {
      icon: "flaticon-shower",
      label: t('Bath'),
      value: property.BathroomsTotalInteger,
    },

    {
      icon: "flaticon-garage",
      label: t('Garage'),
      value: translateValue('GarageType', property.GarageType),
      xs: true,
    },
    {
      icon: "flaticon-expand",
      label: t('sqft'),
      value: property.BuildingAreaTotal ? property.BuildingAreaTotal + (property.BuildingAreaUnits || t('sqft')) : '-',
      xs: true,
    },
    {
      icon: "flaticon-home-1",
      label: t('Property Type'),
      value: translateValue('PropertyType', property.PropertyType + '-' + property.PropertySubType)
    },
  ];
  
 
  return (
    <div className="overview-section">
      <div className="row">
        {overviewData.map((item, index) => (
          <div
            key={index}
            className="col-sm-6 mb20"
          >
            <div className="overview-element d-flex align-items-start feature-item">
              <div>
                <span className={`icon ${item.icon}`} />
              </div>
              <div className="ml15">
                <h6 className="mb-0 label">{item.label}</h6>
                <p className="text mb-0 fz15 value">{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OverView;

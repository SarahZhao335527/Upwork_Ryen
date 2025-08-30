import React from "react";
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';

const getTax = (propertyTransaction) => {
  let tax = propertyTransaction.TaxAnnualAmount || propertyTransaction.TaxesExpense || propertyTransaction.TaxAssessedValue;
  if(tax != null) {
    tax = '$' + tax;
    if(propertyTransaction.TaxYear != null) {
      tax = tax + '(' + propertyTransaction.TaxYear + ')'
    }
  }
  return tax;
}

const getBathroomsDetail = (property, n) => {
  let f1 = eval(`property.WashroomsType${n}`);
  let f2 = eval(`property.WashroomsType${n}Pcs`);
  let f3 = eval(`property.WashroomsType${n}Level`);
  let ret = null;
  if(f1) {
    if(f2) {
      ret = f1 + 'x' + f2 + '-pc bath';
      if(f3) {
        ret = ret + '-' + f3 + ' level';
      }
    } else {
      ret = f1 + ' bath';
    }
  }
  return ret;
}

const PropertyDetails = ({property, propertyLocation, propertyTransaction}) => {
  const t = useTranslations('common');
  const locale = useLocale();
  
  // Helper function to translate property values based on current locale
  const translateValue = (value) => {
    if (!value || value === '-') return '-';
    
    // If current locale is English, return the original English value
    if (locale === 'en') {
      return value;
    }
    
    // Chinese translations for zh locale
    const commonValues = {
      // Property types
      'Att/Row/Townhouse': '联排住宅',
      'Detached': '独立式',
      'Semi-Detached': '半独立式',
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
      'Rural Residential': '乡村住宅',
      
      // Architectural styles
      '2-Storey': '2层',
      '1-Storey': '1层',
      '3-Storey': '3层',
      'Bungalow': '平房',
      'Bungalow-Raised': '错层平房',
      'Split Level': '错层',
      'Bi-Level': '双层',
      'Tri-Level': '三层',
      
      // Directions
      'South': '南',
      'North': '北',
      'East': '东',
      'West': '西',
      'North-East': '东北',
      'North-West': '西北',
      'South-East': '东南',
      'South-West': '西南',
      
      // Construction materials
      'Brick': '砖',
      'Hardboard': '硬板',
      'Vinyl': '乙烯基',
      'Aluminum': '铝',
      'Wood': '木材',
      'Stone': '石材',
      'Stucco': '灰泥',
      'Concrete': '混凝土',
      
      // Utilities
      'Municipal': '市政',
      'Central Air': '中央空调',
      'Forced Air': '强制通风',
      'Gas': '天然气',
      'Electric': '电力',
      'Oil': '燃油',
      'Propane': '丙烷',
      'Sewer': '下水道',
      'Septic': '化粪池',
      'Well': '井水',
      'Available': '可用',
      'Yes': '是',
      'No': '否',
      
      // Parking and garage features
      'Inside Entry': '带室内入口',
      'Attached': '连体式',
      
      // Basement types
      'Full': '全地下室',
      'Finished': '已装修',
      'Unfinished': '未装修',
      'Partial': '部分地下室',
      'None': '无',
      
      // Bathroom details
      'Main level': '主层',
      'Second level': '二层',
      'Basement level': '地下室层',
      'Upper level': '上层',
      'Lower level': '下层',
      'Ground level': '地面层',
      
      // Units
      'Feet': '英尺',
      'Meters': '米',
      'Acres': '英亩'
    };
    
    // Check if the value is in our common values mapping
    if (commonValues[value]) {
      return commonValues[value];
    }
    
    // For complex values with commas, try to translate each part
    if (value.includes(',')) {
      const parts = value.split(',').map(part => part.trim());
      const translatedParts = parts.map(part => commonValues[part] || part);
      return translatedParts.join(', ');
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
  
  const columns = [
    {label: t('Property')},
    {label: t('Property Type'), value: translateValue(property.PropertySubType)},
    {label: t('Fronting on'), value: translateValue(property.DirectionFaces)},
    {label: t('Community'), value: propertyLocation.CityRegion?.replace(/^\d+ - /, '') || '-'},
    {label: t('City'), value: propertyLocation.City || '-'},
    {label: t('Tax'), value: getTax(propertyTransaction)},
    {label: t('Building')},
    {label: t('Size'), value: (property.BuildingAreaTotal != null && property.BuildingAreaUnits != null) ? property.BuildingAreaTotal + ' ' + property.BuildingAreaUnits : '-'},
    {label: t('Building Age'), value: property.ApproximateAge || '-'},
    {label: t('Construction'), value: translateValue((property.ConstructionMaterials || []).join(', '))},
    {label: t('Parking')},
    {label: t('Driveway'), value: translateValue((property.ParkingFeatures || []).join(', '))},
    {label: t('Garage Type'), value: translateValue(property.GarageType)},
    {label: t('Garage'), value: (property.CoveredSpaces || '-').replace(/\.0+$/, '')},
    {label: t('Parking Places'), value: property.ParkingSpaces || '-'},
    {label: t('Total Parking Space'), value: property.ParkingTotal || '-'},
    {label: t('Highlights')},
    {label: t('Property Features'), value: translateValue((property.PropertyFeatures || []).join(', '))},
    {label: t('Inside')},
    {label: t('Bedrooms'), value: property.BedroomsTotal || '-'},
    {label: t('Bathrooms'), value: property.BathroomsTotalInteger || '-'},
    {label: t('Bathrooms Detail'), value: translateValue(getBathroomsDetail(property, 1))},
    {label: t('Bathrooms Detail'), value: translateValue(getBathroomsDetail(property, 2))},
    {label: t('Bathrooms Detail'), value: translateValue(getBathroomsDetail(property, 3))},
    {label: t('Bathrooms Detail'), value: translateValue(getBathroomsDetail(property, 4))},
    {label: t('Bathrooms Detail'), value: translateValue(getBathroomsDetail(property, 5))},
    {label: t('Basement Type'), value: translateValue((property.Basement || []).join(', '))},
    {label: t('Kitchens'), value: property.KitchensTotal || '-'},
    {label: t('Rooms'), value: property.RoomsTotal || '-'},
    {label: t('Family Room'), value: property.DenFamilyroomYN ? (property.DenFamilyroomYN == 'True' ? t('Yes') : t('No')) : null},
    {label: t('Fireplace'), value: property.FireplaceYN ? (property.FireplaceYN == 'True' ? t('Yes') : t('No')) : null},
    {label: t('Land')},
    {label: t('Sewer'), value: translateValue(property.Sewer)},
    {label: t('Frontage'), value: property.FrontageLength || '-'},
    {label: t('Depth'), value: property.LotDepth || '-'},
    {label: t('Lot Size'), value: property.LotSizeDimensions || '-'},
    {label: t('Lot Size Unit'), value: translateValue(property.LotSizeUnits)},
    {label: t('Acreage'), value: property.LotSizeRangeAcres},
    {label: t('Cross Street'), value: propertyLocation.CrossStreet},
    {label: t('Utillites')},
    {label: t('Water'), value: translateValue(propertyLocation.Water)},
    {label: t('Cooling'), value: translateValue(property.Cooling == 'True' ? 'Yes' : property.Cooling)},
    {label: t('Heating Type'), value: translateValue(property.HeatType)},
    {label: t('Heating Fuel'), value: translateValue(property.HeatSource)},
    {label: t('Electricity'), value: translateValue(property.ElectricYNA)},
    {label: t('Gas'), value: translateValue((property.GasYNA == 'Yes' || property.GasYNA == 'Available') ? (property.GasYNA == 'Available' ? 'Available' : property.GasYNA) : null)},
    {label: t('Cable'), value: translateValue(property.CableYNA)},
    {label: t('Telephone'), value: translateValue(property.TelephoneYNA)},
  ];
  
  let back1 = '#fafafa';
  let back2 = '#eee';
  return (
    <div style={{display:'flex',flexWrap:'wrap',flexDirection:'column',height:'900px'}}>
    {
      columns.map((item, index) => {
        if(item.value !== null) {
          if(!item.value) {
            [back1, back2] = [back2, back1]
          }
          return (
            <div key={index} className="d-flex justify-content-between mr10" style={{width:'50%',background:back1}}>
              <div className="pd-list ml10" style={{width:'45%'}}>
                <p className={`mb10 ff-heading dark-color ${item.value ? '' : 'fw600'}`}>
                  {item.label}
                </p>
              </div>
              <div className="pd-list" style={{width:'55%'}}>
                <p className="text mb10">{item.value}</p>
              </div>
            </div>
          )
        }
      })
    }
    </div>
  )
};

export default PropertyDetails;

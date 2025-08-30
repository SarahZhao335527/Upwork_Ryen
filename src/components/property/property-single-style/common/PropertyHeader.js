"use client";

import React from "react"
import {formatDays} from "@/utilis/dates"
import {formatPrice} from "@/utilis/price"
import { useTranslations } from 'next-intl'

const PropertyHeader = ({property, propertyLocation, propertyTransaction}) => {
  const t = useTranslations('common');

  // 专门用于正在挂牌房产的时间显示
  const getListedTime = (date) => {
    if(!date || date == '******' || date == 'null' || date == 'undefined') {
      return t('Date not available')
    }
    
    let d = new Date(date)
    if (isNaN(d.getTime())) {
      return t('Date not available')
    }
    
    let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
    if (diff < 60) {
      return `${t('Days on Site')} ${diff} ${t('days')}`
    } else {
      const transMonth = (m) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return months[m]
      }
      return `${t('On Site Since')} ${transMonth(d.getMonth())} ${d.getFullYear()}`
    }
  }

  // 专门用于已售房产的时间显示
  const getSoldTime = (date) => {
    if(!date || date == '******' || date == 'null' || date == 'undefined') {
      return t('Date not available')
    }
    
    let d = new Date(date)
    if (isNaN(d.getTime())) {
      return t('Date not available')
    }
    
    let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
    if (diff < 60) {
      return `${diff} ${t('days')} ${t('ago')}`
    } else {
      const transMonth = (m) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return months[m]
      }
      return `${transMonth(d.getMonth())} ${d.getFullYear()}`
    }
  }

  const getListed = () => {
    // 确保 propertyTransaction 存在
    if (!propertyTransaction) {
      return (
        <>
          {t('Listed For')}: <h3 className="price mb-0" style={{display:'inline'}}>
            {t('Price on request')}
          </h3>
          <p className="text space fz15">
            {t('Date not available')}
          </p>
        </>
      )
    }

    // 正在挂牌的房源
    if((propertyTransaction.TransactionType == 'For Sale' || 
      propertyTransaction.TransactionType == 'For Lease' || propertyTransaction.TransactionType == 'For Sub-Lease') && 
      propertyTransaction.ContractStatus == 'Available') {
      return (
        <>
          {t('Listed For')}: <h3 className="price mb-0" style={{display:'inline'}}>
            {propertyTransaction.ListPrice ? formatPrice(propertyTransaction.ListPrice) : t('Price on request')}
          </h3>
          <p className="text space fz15">
            {propertyTransaction.OriginalEntryTimestamp ? getListedTime(propertyTransaction.OriginalEntryTimestamp) : t('Date not available')}
          </p>
        </>
      )
    }
    
    // 已售出的房源
    if((propertyTransaction.TransactionType == 'For Sale' && propertyTransaction.MlsStatus == 'Sold') || 
      ((propertyTransaction.TransactionType == 'For Lease' || propertyTransaction.TransactionType == 'For Sub-Lease') && 
      propertyTransaction.MlsStatus == 'Leased')) {
      return (
        <>
          {t('Sold')}: <h3 className="price mb-0" style={{display:'inline',color:'#c7756c'}}>
            {propertyTransaction.ClosePrice ? formatPrice(propertyTransaction.ClosePrice) : t('Price not available')}
          </h3><br/>
          {t('Listed')}: <h3 className="price mb-0" style={{display:'inline',color:'#ccc',textDecoration:'line-through'}}>
            {propertyTransaction.ListPrice ? formatPrice(propertyTransaction.ListPrice) : t('Price not available')}
          </h3>
          <p className="text space fz15">
            {t('Sold in')} {propertyTransaction.PurchaseContractDate ? getSoldTime(propertyTransaction.PurchaseContractDate) : t('Date not available')}
          </p>
        </>
      )
    }
    
    // 其他状态的房源（默认显示）
    return (
      <>
        {t('Listed For')}: <h3 className="price mb-0" style={{display:'inline'}}>
          {propertyTransaction.ListPrice ? formatPrice(propertyTransaction.ListPrice) : t('Price on request')}
        </h3>
        <p className="text space fz15">
          {propertyTransaction.OriginalEntryTimestamp ? getListedTime(propertyTransaction.OriginalEntryTimestamp) : t('Date not available')}
        </p>
      </>
    )
  }

  return (
    <>
      <div className="col-lg-9">
        <div className="single-property-content mb30-md property-header">
          <div className="d-md-flex">
            <a className="ff-heading text-thm fz15 pr10 ml0-sm ml10" style={{lineHeight:'45px',width:'150px'}}>
              <i className="fas fa-circle fz10 pe-2" />
              {propertyTransaction.TransactionType ? t(propertyTransaction.TransactionType) : t('For Sale')}
            </a>
            <h2 className="sp-lg-title">{propertyLocation.UnparsedAddress || propertyLocation.Address || 'Address not available'}</h2>
          </div>

          <div className="property-meta d-flex align-items-center">
            <a className="text fz15" style={{fontWeight: 500}}>
              {t('Listing Number')} {property.ListingKey || 'N/A'}
            </a>
            <a className="text ml20 fz15" href="#">
              <i className="flaticon-bed pe-2 align-text-top" />
              {property.BedroomsTotal || 0} {t('bed')}
            </a>
            <a className="text ml20 fz15" href="#">
              <i className="flaticon-shower pe-2 align-text-top" />
              {property.BathroomsTotalInteger || 0} {t('bath')}
            </a>
            <a className="text ml20 fz15" href="#">
              <i className="flaticon-expand pe-2 align-text-top" />
              {property.BuildingAreaTotal ? property.BuildingAreaTotal + ' ' + (property.BuildingAreaUnits || t('sqft')) : '-'}
            </a>
          </div>
        </div>
      </div>
      {/* End .col-lg--8 */}

      <div className="col-lg-3">
        <div className="single-property-content">
          <div className="property-action text-lg-end">
            {/*
            <div className="d-flex mb20 mb10-md align-items-center justify-content-lg-end">
              <a className="icon mr10" href="#">
                <span className="flaticon-like" />
              </a>
              <a className="icon mr10" href="#">
                <span className="flaticon-new-tab" />
              </a>
              <a className="icon mr10" href="#">
                <span className="flaticon-share-1" />
              </a>
              <a className="icon" href="#">
                <span className="flaticon-printer" />
              </a>
            </div>
            */}
            {getListed()}
          </div>
        </div>
      </div>
      {/* End .col-lg--4 */}
    </>
  );
};

export default PropertyHeader;

"use client";
import React, {useState, useEffect} from "react";
// 使用原生 img 标签以确保外部图片稳定显示
 import Image from "next/image";
import Link from "next/link";
import {formatDays} from "@/utilis/dates"
import {formatPrice} from "@/utilis/price"
import ReactPaginate from 'react-paginate'
import {useAuth, SignInButton} from '@clerk/nextjs'
import { useTranslations } from 'next-intl'
import 'react-paginate/theme/basic/react-paginate.css'

const PropertyComparable = ({ListingKey, City, PropertySubType, longitude, latitude}) => {
  const t = useTranslations('common');
  
  // Helper function to translate property types
  const translatePropertyType = (propertyType) => {
    if (!propertyType) return '';
    
    const propertyTypeTranslations = {
      'Detached': '独立式',
      'Semi-Detached': '半独立式',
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
    
    return propertyTypeTranslations[propertyType] || propertyType;
  };

  // 专门用于已售房产的时间显示
  const getSoldTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
    let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
    if (diff < 60) {
      return `${diff} ${t('days')} ago`
    } else {
      const transMonth = (m) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return months[m]
      }
      return `${transMonth(d.getMonth())} ${d.getFullYear()}`
    }
  }

  // 专门用于正在挂牌房产的时间显示
  const getListedTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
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
  
  const tabs = [
    {id: "sold", label: t("Sold")},
    {id: "sale", label: t("For Sale")},
    {id: "rent", label: t("Rent")},
  ]
  const {isSignedIn} = useAuth()
  
  // 监听登录状态变化，确保用户登录后能正确显示房源信息
  useEffect(() => {
    if (isSignedIn) {
      // 用户已登录，移除模糊效果
      console.log('User signed in, removing blur effects from comparable properties');
    }
  }, [isSignedIn]);
  const [activeTab, setActiveTab] = useState("sold")
  const [loadData, setLoadData] = useState({})
  const [loadPagination, setLoadPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)

  const fetchData = async (tab, page) => {
    setLoading(true)
    const rt = await fetch(`/api/property-comparable?type=${tab}&listingKey=${ListingKey}&city=${City}&propertySubType=${PropertySubType}&longitude=${longitude}&latitude=${latitude}&page=${page}&pageSize=6`)
    const rs = await rt.json()
    setLoadData(prev => ({...prev, [tab]: rs.listings}))
    setLoadPagination(prev => ({...prev, [tab]: rs.pagination}))
    setLoading(false)
  }

  useEffect(() => {
    if(!loadData[activeTab]) {
      fetchData(activeTab, 1)
    }
  }, [activeTab])

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  }

  const handleShowMore = () => {
    setMore(!more)
  }
  
  const handlePageClick = (event) => {
    fetchData(activeTab, event.selected + 1)
  }

  return (
    <div>
      <style jsx>{`
        .blur-display{
          filter: blur(4px);
          pointer-events: none;
          cursor: default;
        }
      `}</style>
      <ul className="nav nav-tabs nav-fill p-0 m-0">
        {tabs.map(tab => (
          <li className="nav-item" key={tab.id}>
            <button className={`nav-link ${activeTab === tab.id ? "active" : ""}`} onClick={() => handleTabClick(tab.id)}>
              {tab.label}
            </button>
          </li>
        ))}
      </ul>
      <div className="tab-content">
        {tabs.map(tab => (
          <div className={`${activeTab === tab.id ? "active" : ""} tab-pane`} key={tab.id}>
          {
            loading ? (
              <div className="row">
                <div className="col-12 text-center py-5">
                  <div className="spinner-border text-primary" role="status" />
                  <p className="mt-2">{t('LoadingPropertyData')}</p>
                </div>
              </div>
            ) : (
              (loadPagination[tab.id] && parseInt(loadPagination[tab.id].totalRecords) == 0) ? (
                <div className="row">
                  <div className="col-12 text-center py-5">
                    <p className="mt-2">{t('No Comparable Properties')}</p>
                  </div>
                </div>
              ) : (
              <>
                <div className="row mt20" style={more ? {} : {height: '300px', overflow: 'hidden'}}>
                {loadData[tab.id] && loadData[tab.id].map(d => {
                  const blur = !isSignedIn && (d.MlsStatus == 'Sold' || d.MlsStatus == 'Leased')
                  let left = ''
                  let right1 = ''
                  let right2 = ''
                  if(tab.id == 'sold') {
                    left = `${t('Sold in')} ${getSoldTime(d.PurchaseContractDate)}`
                    right1 = `${t('Sold')}: ${formatPrice(d.ClosePrice)}`
                    right2 = `${t('Sold')} ${t('date')}: ${d.PurchaseContractDate.substring(0, 7)}`
                  } else {
                    left = getListedTime(d.OriginalEntryTimestamp)
                    right1 = `${t('Listed')}: ${formatPrice(d.ListPrice)}`
                    right2 = `${t('Listed')} ${t('date')}: ${d.OriginalEntryTimestamp.substring(0, 7)}`
                  }
                  return (
                  <div key={d.ListingKey} className="col-md-6 mb20" style={{position:'relative',overflow:'hidden'}}>
                    <div className={`comparable-property-card ${blur ? 'blur-display' : ''}`}
                      style={{width: '100%',border: '1px solid #ddd',borderRadius:'10px',position:'relative'}} key={d.ListingKey}>
                      <div className="card-image">
                      <Link href={`/single-v3/${d.ListingKey}`}>





{/* Using standard img tag for better external image handling 
                    
                        <img 
                          src={d.MediaURL} 
                          alt="Comparable property image"
                          style={{
                            width: '100%',
                            height: '230px',
                            objectFit: 'cover',
                            borderRadius: '10px 10px 0 0'
                          }}
                          onError={(e) => { e.target.src = '/images/listings/g1-1.jpg'; }}
                        />

  */}
    {/* Block updated to use Next.js Image component  */}
<Image
  src={d.MediaURL}
  alt="Comparable property image"
  width={500}        // must provide width
  height={230}       // must provide height
  style={{
    width: '100%',
    height: '230px',
    objectFit: 'cover',
    borderRadius: '10px 10px 0 0'
  }}
/>


                      </Link>
                      </div>
                                              <div className="price-badge" style={{position:'absolute',top:'10px',left:'10px',padding:'0 15px',background:'#51a1b1',color:'white',width:'auto',borderRadius:'5px'}}>
                        {left}
                      </div>
                      <div style={{position:'absolute',top:'10px',right:'10px',color:'white',textAlign:'right'}}>
                        <div style={{fontSize:'16px'}}>{right1}</div>
                        <div style={{fontSize:'12px'}}>{right2}</div>
                      </div>
                      <div className="d-flex justify-content-around w-100" style={{position:'absolute',top:150,color:'white'}}>
                        <div className="text-center">
                          <div><span className="icon flaticon-bed" style={{fontSize:'25px'}}/></div>
                          <div>{d.BedroomsTotal} {t('bed')}</div>
                        </div>
                        <div className="text-center">
                          <div><span className="icon flaticon-shower" style={{fontSize:'25px'}}/></div>
                          <div>{d.BathroomsTotalInteger} {t('bath')}</div>
                        </div>
                        <div className="text-center">
                          <div><span className="icon flaticon-garage" style={{fontSize:'25px'}}/></div>
                          <div>{d.ParkingTotal} {t('Parking')}</div>
                        </div>
                      </div>
                      <div className="card-content">
                      <div className="row">
                        <div className="col pl20">{d.distance ? parseFloat(d.distance.toFixed(2)) + ' ' + t('km') : ''}</div>
                        <div className="col text-end pr20">{translatePropertyType(d.PropertySubType)}</div>
                      </div>
                      <div className="row">
                        <div className="pl20 pr20 pb10" style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
                          <Link href={`/single-v3/${d.ListingKey}`}>
                            {d.Address}
                          </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                    {
                      blur && (
                        <SignInButton 
                          mode="modal"
                          redirectUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                          afterSignInUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                          afterSignUpUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                        >
                          <button className="btn btn-info" style={{
                            position:'absolute',
                            top:'40%',
                            left:'50%',
                            transform:'translate(-50%, -50%)',
                            color:'white',
                            minWidth: '110px',
                            whiteSpace: 'nowrap',
                            fontSize: '13px',
                            fontWeight: '500',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            border: 'none',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                          }}>
                            {t('LoginRequired')}
                          </button>
                        </SignInButton>
                      )
                    }
                  </div>
                )})}
                </div>
              </>
          ))}
          {
            (loadPagination[tab.id] && more) ? (
              <div>
                <ReactPaginate
                  containerClassName="react-paginate"
                  onPageChange={handlePageClick}
                  forcePage={parseInt(loadPagination[tab.id].page) - 1}
                  pageCount={loadPagination[tab.id].totalPages} />
              </div>
            ) : ''
          }
          {
            (loadPagination[tab.id] && parseInt(loadPagination[tab.id].totalRecords) > 2) ? (
              <div className="mt20">
                <button className="btn btn-outline-success w-100" onClick={handleShowMore}>
                  {t('Show')} {more ? t('Less') : t('More')}
                  <span className={"icon " + `${more ? 'flaticon-up-arrow' : 'flaticon-down-arrow'}`} style={{position:'relative',top:'3px',left:'20px'}}/>
                </button>
              </div>
            ) : ''
          }
        </div>
        ))}
      </div>
    </div>
  )
}

export default PropertyComparable
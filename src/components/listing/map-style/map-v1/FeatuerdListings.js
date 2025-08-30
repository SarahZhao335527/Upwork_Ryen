// 使用原生 img 标签，避免外部图片在地图列表中被优化管道影响
// import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {formatPrice} from "@/utilis/price"
import {formatDays} from "@/utilis/dates"
import {useAuth, SignInButton} from "@clerk/nextjs"
import { useTranslations } from 'next-intl'

const FeaturedListings = ({data,colstyle}) => {
  const t = useTranslations('common');
  const [isMobile, setIsMobile] = useState(false);

  const {isSignedIn} = useAuth()
  
  // 监听登录状态变化，确保用户登录后能正确显示房源信息
  useEffect(() => {
    if (isSignedIn) {
      // 用户已登录，移除模糊效果
      console.log('User signed in, removing blur effects from property listings');
    }
  }, [isSignedIn]);
  
  // 检测是否为移动设备
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // 初始检测
    checkIfMobile();
    
    // 添加窗口大小变化监听器
    window.addEventListener('resize', checkIfMobile);
    
    // 清理监听器
    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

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

  // 专门用于已售房产的时间显示
  const getSoldTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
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

  // 专门用于已租房产的时间显示
  const getLeasedTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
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

  const listPrice = (listing) => {
    if(listing.MlsStatus == 'Sold') {
      return <>
        <div>{t('Sold at')} <span style={{color:'red'}}>{formatPrice(listing.ClosePrice)}</span></div>
        <div style={{fontSize:'14px',textDecoration:'line-through'}}>{formatPrice(listing.ListPrice)}</div>
      </>
    } else if(listing.MlsStatus == 'Leased') {
      return <>
        <div>{t('Leased at')} <span style={{color:'red'}}>{formatPrice(listing.ClosePrice)}{parseFloat(listing.ClosePrice) < 100 ? '' : '/' + t('mo')}</span></div>
        <div style={{fontSize:'14px',textDecoration:'line-through'}}>{formatPrice(listing.ListPrice)}{parseFloat(listing.ListPrice) < 100 ? '' : '/' + t('mo')}</div>
      </>
    } else if(listing.MlsStatus == 'Price Change') {
      return <>
        <div>{t('Price Change')}</div>
        <div>{formatPrice(listing.ListPrice)}{(listing.TransactionType == 'For Sale' || ((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.ListPrice) < 100)) ? '' : '/' + t('mo')}</div>
        <div style={{fontSize:'14px',textDecoration:'line-through'}}>{formatPrice(listing.OriginalListPrice)}{(listing.TransactionType == 'For Sale' || ((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.OriginalListPrice) < 100)) ? '' : '/' + t('mo')}</div>
      </>
    } else {
      return <div>
        {formatPrice(listing.ListPrice)}
        {(listing.TransactionType == 'For Sale' || ((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.ListPrice) < 100)) ? '' : '/' + t('mo')}
      </div>
    }
  }

  const forWhat = (listing) => {
    if(listing.TransactionType == 'For Sale') {
      if(listing.MlsStatus == 'Sold') {
        return t('Sold')
      } else if(listing.MlsStatus == 'Sold Conditional') {
        return t('Sold Conditional')
      } else {
        return t('For Sale')
      }
    } else {  // For Lease or For Sub-Lease
      if(listing.MlsStatus == 'Leased') {
        return t('Leased')
      } else if(listing.MlsStatus == 'Leased Conditional') {
        return t('Leased Conditional')
      } else {
        return listing.TransactionType === 'For Lease' ? t('For Lease') : listing.TransactionType
      }
    }
  }

  const listTime = (listing) => {
    if(listing.MlsStatus == 'Sold') {
      return t('Sold in') + " " + getSoldTime(listing.PurchaseContractDate)
    } else if(listing.MlsStatus == 'Leased') {
      return t('Leased in') + " " + getLeasedTime(listing.PurchaseContractDate)
    } else {
      return getListedTime(listing.OriginalEntryTimestamp)
    }
  }

  return (
    <>
      <style jsx>{`
        .blur-display{
          filter: blur(4px);
          pointer-events: none;
          cursor: default;
        }
      `}</style>
      {data.map((listing) => {
        const blur = !isSignedIn && (listing.MlsStatus == 'Sold' || listing.MlsStatus == 'Leased' || listing.IsIDX == 0)
        return (
        <div className={`${colstyle ? 'col-12' : 'col-12 col-md-6'}`} key={listing.id}>
          <div className={`${colstyle ? "listing-style1 listCustom listing-type" : "listing-style1"}
            ${isMobile ? "mobile-view" : ""}`}
              style={isMobile ? {
                display: 'flex',
                flexDirection: 'column'
              } : {}}>
              <div className="list-thumb " style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '4 / 3',
                overflow: 'hidden',
                borderRadius: '8px'
              }}>
                <div className={`${blur ? 'blur-display' : ''}`} style={{height:'100%'}}>
                  <img 
                    src={listing.thumbnail || '/images/listings/g1-1.jpg'} 
                    alt="image" 
                    style={{width:'100%', height:'100%', objectFit: 'cover'}}
                    onError={(e) => { e.target.src = '/images/listings/g1-1.jpg'; }}
                  />
                  <div className="list-price">{listPrice(listing)}</div>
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
                        top:'50%',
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
            
            <div className={`list-content ${blur ? 'blur-display' : ''}`} style={isMobile ? { width: '100%' } : {}}>
              <h6 className="list-title">
                <Link href={`/single-v3/${listing.id}`}>{listing.title}</Link>
              </h6>
              <p className="list-text">{listing.location}</p>
              <div className="list-meta d-flex align-items-center">
                <a href="#">
                  <span className="flaticon-bed" />{listing.bedrooms} {t('bed')}
                </a>
                <a href="#">
                  <span className="flaticon-shower" />{listing.bathrooms} {t('bath')}
                </a>
                <a href="#">
                  <svg 
                    width="16" 
                    height="16" 
                    viewBox="0 0 24 24" 
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ 
                      marginRight: '8px',
                      transform: 'translateY(-1px)',
                      width: '16px',
                      height: '16px'
                    }}
                  >
                    <path d="M3 12h18v5H3z"/>
                    <path d="M6 12l2.5-7h7l2.5 7"/>
                    <circle cx="7" cy="17" r="1.8"/>
                    <circle cx="17" cy="17" r="1.8"/>
                  </svg>
                  {listing.GarageType === 'Attached' ? t('Attached') : (listing.GarageType || t('Unknown'))}
                </a>
              </div>
              <hr className="mt-2 mb-2" />
              <div className="list-meta2 d-flex justify-content-between align-items-center">
                <span className="for-what">{forWhat(listing)}</span>
                <div className="icons d-flex align-items-center">{listTime(listing)}</div>
              </div>
            </div>
          </div>
          
        </div>
      )})}
    </>
  );
};

export default FeaturedListings;

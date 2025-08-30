'use client'

import React, {useState, useEffect} from "react";
import { useTranslations } from 'next-intl';

const PropertyTable = ({StreetNumber, StreetName, StreetSuffix, CountyOrParish, StateOrProvince, PostalCode}) => {
  const t = useTranslations('common');
  const [listing, setListing] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      const a = await fetch(`/api/property-history?StreetNumber=${StreetNumber}&StreetName=${StreetName}&StreetSuffix=${StreetSuffix}&CountyOrParish=${CountyOrParish}&StateOrProvince=${StateOrProvince}&PostalCode=${PostalCode}`)
      const b = await a.json()
      
      // 确保返回的数据是数组
      if (Array.isArray(b)) {
        setListing(b)
      } else if (b.error) {
        // 处理API返回的错误
        console.error("API返回错误:", b.error)
        setError(b.error)
        setListing([])
      } else {
        // 处理非数组的响应
        console.error("API返回的数据不是数组:", b)
        setListing([])
      }
    } catch (err) {
      console.error("获取数据时出错:", err)
      setError("获取数据失败")
      setListing([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="ps-widget bgc-white bdrs12 default-box-shadow2 overflow-hidden position-relative property-details-table">
      {loading ? (
        <div className="p-4 text-center">
          <p className="m-0">{t('Loading data')}</p>
        </div>
      ) : error ? (
        <div className="p-4 text-center">
          <p className="m-0 text-danger">{error}</p>
        </div>
      ) : !Array.isArray(listing) || listing.length === 0 ? (
        <div className="p-4 text-center">
          <p className="m-0">{t('No related history found')}</p>
        </div>
      ) : (
        <table className="w-100">
          <thead>
            <tr>
              <th className="px-4 py-2 text-start fz14 bgc-f7">{t('Date Start')}</th>
              <th className="px-4 py-2 text-start fz14 bgc-f7">{t('Date End')}</th>
              <th className="px-4 py-2 text-start fz14 bgc-f7">{t('Price')}</th>
              <th className="px-4 py-2 text-start fz14 bgc-f7">{t('Status')}</th>
              <th className="px-4 py-2 text-start fz14 bgc-f7">{t('Listing ID')}</th>
            </tr>
          </thead>
          <tbody>
          {Array.isArray(listing) && listing.map((item, index) => {
            let dateEnd = ''
            if(item.MlsStatus == 'Sold' || item.MlsStatus == 'Leased') {
              dateEnd = item.PurchaseContractDate || ''
            }
            if(item.MlsStatus == 'Terminated') {
              dateEnd = item.TerminatedDate || ''
            }
            if(item.MlsStatus == 'Expired') {
              dateEnd = item.ExpirationDate || ''
            }
            if(item.MlsStatus == 'Suspended') {
              dateEnd = item.SuspendedEntryTimestamp || ''
            }

            return (
              <tr key={index}>
                <td className="px-4 py-2 fz13">
                  {item.OriginalEntryTimestamp ? item.OriginalEntryTimestamp.split('T')[0] : ''}
                </td>
                <td className="px-4 py-2 fz13">
                  {dateEnd ? dateEnd.split('T')[0] : ''}
                </td>
                <td className="px-4 py-2 fz13">
                  ${typeof item.ListPrice === 'string' ? 
                    ((item.MlsStatus == 'Sold' || item.MlsStatus == 'Leased') ? 
                      (item.ClosePrice || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ",").replace(/\.00$/, '') : 
                      (item.ListPrice || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ",").replace(/\.00$/, '')) : 
                    '0'}
                </td>
                <td className="px-4 py-2 fz13">
                  {t(item.MlsStatus)}
                </td>
                <td className="px-4 py-2 fz13">
                  {item.ListingKey}
                </td>
              </tr>
            )
          })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PropertyTable;


'use client'
import React from "react";
import { useTranslations } from 'next-intl';

const TopFilterBar = ({setCurrentSortingOption,colstyle,setColstyle,pageContentTrac}) => {
  const t = useTranslations('filter');
  
  return (
    <>
      <div className="col-sm-6">
        <div className="text-center text-sm-start">
          <p className="pagination_page_count mb-0" style={{ fontSize: '14px', fontWeight: '500', color: '#666' }}>
            {pageContentTrac[0]}–{pageContentTrac[2] < pageContentTrac[1] ? pageContentTrac[2] : pageContentTrac[1]} {t('of')} {pageContentTrac[2]} {t('results')}
          </p>
        </div>
      </div>
      {/* End .col-sm-6 */}

      <div className="col-sm-6">
        <div className="page_control_shorting d-flex align-items-center justify-content-center justify-content-sm-end">
          <div className="pcs_dropdown pr10 d-flex align-items-center">
            <span style={{ minWidth: "60px" }}>{t('Sort by')}</span>
            <select 
              className="form-select" 
              onChange={(e)=>setCurrentSortingOption && setCurrentSortingOption(e.target.value)}
              defaultValue="Newest"
            >
              <option value="Newest">{t('Newest')}</option>
              <option value="Best Seller">{t('Best Seller')}</option>
              <option value="Best Match">{t('Best Match')}</option>
              <option value="Price Low">{t('Price Low')}</option>
              <option value="Price High">{t('Price High')}</option>
            </select>
          </div>
          <div className={`pl15 pr15 bdrl1 bdrr1 d-none d-md-block cursor  ${!colstyle? 'menuActive':'#' } `}   onClick={()=>setColstyle(false)}>
            {t('Grid')}
          </div>
          <div className={`pl15 d-none d-md-block cursor  ${colstyle? 'menuActive':'#' }`} onClick={()=>setColstyle(true)}>
            {t('List')}
          </div>
        </div>
      </div>
      {/* End .col-sm-6 */}
    </>
  );
};

export default TopFilterBar;

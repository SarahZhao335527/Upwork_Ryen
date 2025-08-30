
'use client'

import React from "react";
import { useTranslations } from 'next-intl';

const TopFilterBar = ({setCurrentSortingOption,colstyle,setColstyle,pageContentTrac}) => {
  const t = useTranslations('filter');
  
  return (
    <>
      <div className="col-12 col-sm-6 mb-2 mb-sm-0">
        <div className="text-center text-sm-start">
          <p className="pagination_page_count mb-0" style={{ fontSize: '13px', fontWeight: '500', color: '#666', lineHeight: '1.4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {pageContentTrac[0]}–{pageContentTrac[2] < pageContentTrac[1] ? pageContentTrac[2] : pageContentTrac[1]} {t('of')} {pageContentTrac[2]} {t('results')}
          </p>
        </div>
      </div>
      {/* End .col-sm-6 */}

      <div className="col-12 col-sm-6">
        <div className="page_control_shorting d-flex align-items-center justify-content-center justify-content-sm-end flex-wrap" style={{ gap: '8px' }}>
          <div className="pcs_dropdown d-flex align-items-center" style={{ flexShrink: 0 }}>
            <span style={{ minWidth: "50px", fontSize: '13px', marginRight: '6px' }}>{t('Sort by')}</span>
            <select 
              className="form-select" 
              style={{ fontSize: '13px', padding: '4px 8px', minWidth: '100px' }}
              onChange={(e)=>setCurrentSortingOption && setCurrentSortingOption(e.target.value)}
            >
              <option value="Newest">{t('Newest')}</option>
              <option value="Best Seller">{t('Best Seller')}</option>
              <option value="Best Match">{t('Best Match')}</option>
              <option value="Price Low">{t('Price Low')}</option>
              <option value="Price High">{t('Price High')}</option>
            </select>
          </div>
          <div className="d-flex align-items-center" style={{ flexShrink: 0 }}>
            <div 
              className={`px-2 py-1 cursor border-end ${!colstyle? 'menuActive':'text-muted' }`} 
              style={{ fontSize: '13px', borderColor: '#ddd', cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={()=>setColstyle(false)}
            >
            {t('Grid')}
          </div>
            <div 
              className={`px-2 py-1 cursor ${colstyle? 'menuActive':'text-muted' }`}
              style={{ fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={()=>setColstyle(true)}
            >
            {t('List')}
            </div>
          </div>
        </div>
      </div>
      {/* End .col-sm-6 */}
    </>
  );
};

export default TopFilterBar;

'use client'

import React from 'react';

const FilterTopBar = ({ itemsCount, defaultSort = 'newest', onSortChange }) => {
  const handleSortChange = (e) => {
    onSortChange(e.target.value);
  };
  
  return (
    <div className="col-sm-12">
      <div className="grid_list_search_result">
        <div className="row align-items-center">
          <div className="col-sm-6 col-lg-9">
            <div className="left_area">
              <p>
                找到 <span>{itemsCount}</span> 个房源
              </p>
            </div>
          </div>
          {/* End .col */}

          <div className="col-sm-6 col-lg-3">
            <div className="right_area style1 text-end">
              <select 
                className="form-select show-tick" 
                onChange={handleSortChange}
                value={defaultSort}
              >
                <option value="newest">最新</option>
                <option value="price-asc">价格从低到高</option>
                <option value="price-desc">价格从高到低</option>
              </select>
            </div>
          </div>
          {/* End .col */}
        </div>
      </div>
      {/* End .row */}
    </div>
  );
};

export default FilterTopBar; 
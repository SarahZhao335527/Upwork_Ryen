'use client'

import React from 'react';

const PaginationData = ({ totalItems, itemsPerPage, currentPage, onItemsPerPageChange }) => {
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  
  const handleItemsPerPageChange = (e) => {
    onItemsPerPageChange(parseInt(e.target.value));
  };
  
  return (
    <div className="pagination_page_count">
      <div className="page-item">
        显示 <span className="pcount">{startItem}-{endItem}</span> 共 {totalItems} 个房源
      </div>
      <div className="page-item">
        <select 
          className="form-select" 
          value={itemsPerPage} 
          onChange={handleItemsPerPageChange}
        >
          <option value={8}>8</option>
          <option value={12}>12</option>
          <option value={16}>16</option>
          <option value={24}>24</option>
          <option value={48}>48</option>
        </select>
      </div>
    </div>
  );
};

export default PaginationData; 
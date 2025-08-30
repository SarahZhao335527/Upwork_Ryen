'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Pagination from '@/components/common/Pagination';
import FeaturedListings from '@/components/listing/grid-view/grid-full-4-col/FeaturedListings';
import PaginationData from '@/components/listing/grid-view/grid-full-4-col/PaginationData';
import FilterTopBar from '@/components/common/listing/FilterTopBar';

const PropertyFiltering = () => {
  const router = useRouter();
  
  // 状态管理
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 12,
    totalRecords: 0,
    totalPages: 0
  });
  const [filterState, setFilterState] = useState({
    location: '',
    propertyType: '',
    priceRange: [0, 10000000],
    bedrooms: '',
    bathrooms: '',
    sort: 'newest'
  });

  // 构建查询参数
  const buildQueryParams = useCallback((filters) => {
    const params = new URLSearchParams();
    
    if (filters.location) {
      params.append('location', filters.location);
    }
    if (filters.propertyType) {
      params.append('propertyType', filters.propertyType);
    }
    if (filters.priceRange && filters.priceRange.length === 2) {
      params.append('priceRange', JSON.stringify(filters.priceRange));
    }
    if (filters.bedrooms) {
      params.append('bedrooms', filters.bedrooms.toString());
    }
    if (filters.bathrooms) {
      params.append('bathrooms', filters.bathrooms.toString());
    }
    if (filters.sort) {
      params.append('sortOption', filters.sort);
    }
    
    // 分页参数
    params.append('page', currentPage.toString());
    params.append('pageSize', itemsPerPage.toString());
    
    return params;
  }, [currentPage, itemsPerPage]);

  // 从服务端获取过滤后的数据
  const fetchFilteredListings = useCallback(async (filters) => {
    try {
      setLoading(true);
      const queryParams = buildQueryParams(filters);
      const response = await fetch(`/api/listings-filtered-general?${queryParams.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to get filtered property listings');
      }
      
      const data = await response.json();
      setFilteredData(data.listings);
      setPagination(data.pagination);
      
    } catch (error) {
      console.error('Error getting filtered property data:', error);
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams]);

  // 初始化数据
  useEffect(() => {
    fetchFilteredListings(filterState);
  }, []);

  // 处理筛选变化
  const handleFilterChange = (filterName, value) => {
    const newFilterState = {
      ...filterState,
      [filterName]: value
    };
    setFilterState(newFilterState);
    setCurrentPage(1); // 重置到第一页
    fetchFilteredListings(newFilterState);
  };

  // 页面变化处理
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    fetchFilteredListings(filterState);
  };

  return (
    <>
      <div className="row align-items-center mb20">
        <FilterTopBar 
          itemsCount={pagination.totalRecords}
          defaultSort={filterState.sort}
          onSortChange={(value) => handleFilterChange('sort', value)}
        />
      </div>
      {/* End .row */}

      <div className="row">
        <FeaturedListings data={filteredData} />
      </div>
      {/* End .row */}

      <div className="row">
        <div className="col-lg-12">
          <div className="mbp_pagination mt30">
            <Pagination
              totalItems={pagination.totalRecords}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
      {/* End .row */}
    </>
  );
};

export default PropertyFiltering; 
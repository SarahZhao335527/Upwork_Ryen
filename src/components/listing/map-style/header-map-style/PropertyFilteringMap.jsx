


'use client'


import React, { useState, useEffect, useCallback } from 'react'
import AdvanceFilterModal from '@/components/common/advance-filter-two'
import TopFilterBar2 from './TopFilterBar2'
import TopFilterBar from './TopFilterBar'
import FeaturedListings from './FeatuerdListings'
import Pagination from '../../Pagination'
import PaginationTwo from "../../PaginationTwo";
import ListingMap1 from "../map-v1/ListingMap1";
import { useTranslations } from 'next-intl';

export default function PropertyFilteringMap() {
    const t = useTranslations('filter');
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentSortingOption, setCurrentSortingOption] = useState('Newest')
    const [sortedFilteredData, setSortedFilteredData] = useState([]);
    const [pageNumber, setPageNumber] = useState(1)
    const [colstyle, setColstyle] = useState(false)
    const [pageItems, setPageItems] = useState([])
    const [pageContentTrac, setPageContentTrac] = useState([])
    const [pagination, setPagination] = useState({
        currentPage: 1,
        pageSize: 9,
        totalRecords: 0,
        totalPages: 0
    });

    // 构建查询参数
    const buildQueryParams = useCallback((filters) => {
        const params = new URLSearchParams();
        
        if (filters.listingStatus && filters.listingStatus !== 'All') {
            params.append('listingStatus', filters.listingStatus);
        }
        if (filters.propertyTypes && filters.propertyTypes.length > 0) {
            params.append('propertyTypes', filters.propertyTypes.join(','));
        }
        if (filters.priceRange && filters.priceRange.length === 2) {
            params.append('priceRange', JSON.stringify(filters.priceRange));
        }
        if (filters.bedrooms && filters.bedrooms > 0) {
            params.append('bedrooms', filters.bedrooms.toString());
        }
        if (filters.bathrooms && filters.bathrooms > 0) {
            params.append('bathrooms', filters.bathrooms.toString());
        }
        if (filters.location && filters.location !== 'All Cities') {
            params.append('location', filters.location);
        }
        if (filters.squirefeet && filters.squirefeet.length === 2) {
            params.append('squirefeet', JSON.stringify(filters.squirefeet));
        }
        if (filters.yearBuild && filters.yearBuild.length === 2) {
            params.append('yearBuild', JSON.stringify(filters.yearBuild));
        }
        if (filters.categories && filters.categories.length > 0) {
            params.append('categories', filters.categories.join(','));
        }
        if (filters.searchQuery && filters.searchQuery.trim()) {
            params.append('searchQuery', filters.searchQuery.trim());
        }
        if (filters.sortOption) {
            params.append('sortOption', filters.sortOption);
        }
        
        // 分页参数
        params.append('page', pageNumber.toString());
        params.append('pageSize', '9');
        
        return params;
    }, [pageNumber]);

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
            setSortedFilteredData(data.listings);
            setPagination(data.pagination);
            
        } catch (error) {
            console.error('Error getting filtered property data:', error);
        } finally {
            setLoading(false);
        }
    }, [buildQueryParams]);

    const [listingStatus, setListingStatus] = useState('All')
    const [propertyTypes, setPropertyTypes] = useState([])
    const [priceRange, setPriceRange] = useState([0,100000])
    const [bedrooms, setBedrooms] = useState(0)
    const [bathroms, setBathroms] = useState(0)
    const [location, setLocation] = useState('All Cities')
    const [squirefeet, setSquirefeet] = useState([])
    const [yearBuild, setyearBuild] = useState([])
    const [categories, setCategories] = useState([])

    const resetFilter = ()=>{
      setListingStatus('All')
      setPropertyTypes([])
      setPriceRange([0,100000])
      setBedrooms(0)
      setBathroms(0)
      setLocation('All Cities')
      setSquirefeet([])
      setyearBuild([0,2050])
      setCategories([])
      setCurrentSortingOption('Newest')
      setSearchQuery('')
      setPageNumber(1)
      
      // 重置后重新获取数据
      const defaultFilters = {
        listingStatus: 'All',
        propertyTypes: [],
        priceRange: [0, 100000],
        bedrooms: 0,
        bathrooms: 0,
        location: 'All Cities',
        squirefeet: [],
        yearBuild: [0, 2050],
        categories: [],
        searchQuery: '',
        sortOption: 'Newest'
      };
      fetchFilteredListings(defaultFilters);
      
      document.querySelectorAll(".filterInput").forEach(function(element) {
        element.value = null;
      });

      document.querySelectorAll(".filterSelect").forEach(function(element) {
        element.value = 'All Cities';
      });
    }
    const [searchQuery, setSearchQuery] = useState('')

    const handlelistingStatus = (elm) => {
      const newStatus = listingStatus === elm ? 'All' : elm;
      setListingStatus(newStatus);
      
      const filters = {
        listingStatus: newStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlepropertyTypes = (elm) => {
      let newPropertyTypes;
      if (elm === 'All') {
        newPropertyTypes = [];
      } else {
        newPropertyTypes = propertyTypes.includes(elm) 
          ? propertyTypes.filter((el) => el !== elm)
          : [...propertyTypes, elm];
      }
      setPropertyTypes(newPropertyTypes);
      
      const filters = {
        listingStatus,
        propertyTypes: newPropertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlepriceRange = (elm) => {
      setPriceRange(elm);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange: elm,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlebedrooms = (elm) => {
      setBedrooms(elm);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms: elm,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlebathroms = (elm) => {
      setBathroms(elm);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: elm,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlelocation = (elm) => {
      setLocation(elm);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location: elm,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlesquirefeet = (elm) => {
      setSquirefeet(elm);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet: elm,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handleyearBuild = (elm) => {
      setyearBuild(elm);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild: elm,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }

    const handlecategories = (elm) => {
      let newCategories;
      if (elm === 'All') {
        newCategories = [];
      } else {
        newCategories = categories.includes(elm)
          ? categories.filter((el) => el !== elm)
          : [...categories, elm];
      }
      setCategories(newCategories);
      
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories: newCategories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }
   const filterFunctions={
    handlelistingStatus,
    handlepropertyTypes,
    handlepriceRange,
    handlebedrooms,
    handlebathroms,
    handlelocation,
    handlesquirefeet,
    handleyearBuild,
    handlecategories,
    priceRange,
    listingStatus,
    propertyTypes,
    resetFilter,
    bedrooms,
    bathroms,
    location,
    squirefeet,
    yearBuild,
    categories,
    setPropertyTypes,
    setSearchQuery,
    loading,
    pagination,
    handlePageChange
  }



    // 初始化数据获取
    useEffect(() => {
      const defaultFilters = {
        listingStatus: 'All',
        propertyTypes: [],
        priceRange: [0, 100000],
        bedrooms: 0,
        bathrooms: 0,
        location: 'All Cities',
        squirefeet: [],
        yearBuild: [0, 2050],
        categories: [],
        searchQuery: '',
        sortOption: 'Newest'
      };
      fetchFilteredListings(defaultFilters);
    }, []);

    // 处理搜索查询变化
    useEffect(() => {
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }, [searchQuery]);

    // 处理排序变化
    useEffect(() => {
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    }, [currentSortingOption]);

    // 更新分页数据
    useEffect(() => {
      setPageItems(sortedFilteredData);
      setPageContentTrac([
        ((pagination.currentPage - 1) * pagination.pageSize) + 1,
        Math.min(pagination.currentPage * pagination.pageSize, pagination.totalRecords),
        pagination.totalRecords
      ]);
    }, [sortedFilteredData, pagination]);

    // 处理页码变化
    const handlePageChange = (newPage) => {
      setPageNumber(newPage);
      const filters = {
        listingStatus,
        propertyTypes,
        priceRange,
        bedrooms,
        bathrooms: bathroms,
        location,
        squirefeet,
        yearBuild,
        categories,
        searchQuery,
        sortOption: currentSortingOption
      };
      fetchFilteredListings(filters);
    };
  return (
    <>
      <section className="advance-search-menu style2 position-relative pt15 pb5 bb1 dn-992">
        {/* <!-- Advance Feature Modal Start --> */}
        <div className="advance-feature-modal">
          <div
            className="modal fade"
            id="advanceSeachModal"
            tabIndex={-1}
            aria-labelledby="advanceSeachModalLabel"
            aria-hidden="true"
          >
            <AdvanceFilterModal  filterFunctions={filterFunctions}   />
          </div>
        </div>
        {/* <!-- Advance Feature Modal End --> */}

        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="advance-search-list at-1col-v2 no-box-shadow d-flex justify-content-between">
                <div className="dropdown-lists">
                  <ul className="p-0 mb-0">
                    <TopFilterBar2  filterFunctions={filterFunctions}  />
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* End Advance Search */}

      {/* Start Header Map */}
      <section className="property-header-map p-0">
        <div className="inner-style1">
          <div className="container-fluid p-0">
            <div id="map" style={{ height: "650px" }}>
              <ListingMap1/>

            </div>
          </div>
        </div>
      </section>
      {/* End Header Map */}

      {/* Breadcumb Sections */}
      <section className="breadcumb-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="breadcumb-style1">
                <h2 className="title">{t('Property Information')}

</h2>
                <div className="breadcumb-list">
                  <a href="#">Home</a>
                  <a href="#">For Rent</a>
                </div>
                <a
                  className="filter-btn-left mobile-filter-btn d-block d-lg-none"
                  data-bs-toggle="offcanvas"
                  href="#listingSidebarFilter"
                  role="button"
                  aria-controls="listingSidebarFilter"
                >
                  <span className="flaticon-settings" /> {t('Filter')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* End Breadcumb Sections */}

      {/* Property Filtering */}
      <section className="pt0 pb90">
        <div className="container">
          <div className="row gx-xl-5">
            <div className="col-lg-12">
              <div className="row align-items-center mb20">
                <TopFilterBar pageContentTrac={pageContentTrac}   colstyle ={colstyle} setColstyle={setColstyle}   setCurrentSortingOption={setCurrentSortingOption} />
              </div>
              <div className="row mt15">
                <FeaturedListings  colstyle ={colstyle}   data={pageItems} />
              </div>
              {/* End .row */}

              <div className="row text-center">
              <PaginationTwo pageCapacity={9} data={sortedFilteredData} pageNumber={pageNumber} setPageNumber={setPageNumber}/>
         
              </div>
              {/* End .row */}
            </div>
            {/* End col-8 */}
          </div>
          {/* End TopFilterBar */}
        </div>
        {/* End .container */}
      </section>
    </>
  )
}

'use client'

import React, { useState, useEffect } from 'react'
import "@/components/filters/filters.css";
import filterConfig from "@/data/filterConfig";
import PropertyFilters from "@/components/filters/PropertyFilters";
import ListingMap1 from "./ListingMap1";
import { useTranslations } from 'next-intl';

// Helper function to build query parameters from filters
function buildQueryParams(filters) {
  const params = new URLSearchParams();
  
  // Always add pagination
  params.append('page', '1');
  params.append('pageSize', '10000'); // Large page size for map view
  
  if (filters.search) {
    params.append('search', filters.search);
  }
  
  if (filters.transactionType && filters.transactionType !== 'All') {
    params.append('transactionType', filters.transactionType);
  }
  
  if (filters.contractStatus && filters.contractStatus !== 'all') {
    params.append('contractStatus', filters.contractStatus);
  }
  
  if (filters.priceRange) {
    if (filters.priceRange.min > 0) {
      params.append('priceMin', filters.priceRange.min.toString());
    }
    if (filters.priceRange.max < 10000000) {
      params.append('priceMax', filters.priceRange.max.toString());
    }
  }
  
  if (filters.propertyType && filters.propertyType.type) {
    params.append('propertyType', filters.propertyType.type);
    if (filters.propertyType.subTypes && filters.propertyType.subTypes.length > 0) {
      params.append('propertySubTypes', filters.propertyType.subTypes.join(','));
    }
  }
  
  if (filters.moreFilters) {
    if (filters.moreFilters.bedrooms) {
      params.append('bedrooms', filters.moreFilters.bedrooms);
    }
    if (filters.moreFilters.bathrooms) {
      params.append('bathrooms', filters.moreFilters.bathrooms);
    }
    if (filters.moreFilters.garageParking && filters.moreFilters.garageParking.length > 0) {
      params.append('garageParking', filters.moreFilters.garageParking.join(','));
    }
    if (filters.moreFilters.basement && filters.moreFilters.basement.length > 0) {
      params.append('basement', filters.moreFilters.basement.join(','));
    }
  }
  
  return params;
}

export default function PropertyFilteringMobile() {
    const t = useTranslations('map');
    const [listings, setListings] = useState([]);
    const [filterMetadata, setFilterMetadata] = useState({
      propertyTypes: [],
      garageTypes: [],
      basementTypes: []
    });
    const [loading, setLoading] = useState(true);
    const [filteredData, setFilteredData] = useState([]);
    const [isMobile, setIsMobile] = useState(true); // Default to mobile view
    const [currentFilters, setCurrentFilters] = useState(null);
    
    // Check if device is mobile
    useEffect(() => {
      const checkIfMobile = () => {
        setIsMobile(window.innerWidth < 992);
      };
      
      // Initial check
      checkIfMobile();
      
      // Add window size change listener
      window.addEventListener('resize', checkIfMobile);
      
      // Clean up listener
      return () => {
        window.removeEventListener('resize', checkIfMobile);
      };
    }, []);
  
    // Fetch data from server with filters
    const fetchFilteredListings = async (filters) => {
        try {
          setLoading(true);
        console.log('Fetching data with server-side filters:', filters);
        
        const queryParams = buildQueryParams(filters);
        const response = await fetch(`/api/listings-filtered?${queryParams.toString()}`);
          
          if (!response.ok) {
          throw new Error('Failed to get filtered property listings');
          }
          
          const data = await response.json();
        console.log(`Server-side filtering returned ${data.listings.length} records out of ${data.pagination.totalRecords} total`);
          
          setListings(data.listings);
          setFilteredData(data.listings);
          
        // Update metadata if provided
          if (data.filterMetadata) {
            setFilterMetadata(prev => ({
              ...prev,
              basementTypes: data.filterMetadata.basementTypes || ['Finished', 'Unfinished', 'Partial']
            }));
          }
          
        // 确保数据加载完成后再设置loading为false
        setTimeout(() => {
          setLoading(false);
        }, 100); // 短暂延迟确保状态更新
        
      } catch (error) {
        console.error('Error getting filtered property data:', error);
        setLoading(false);
      }
    };

    // Handle filter changes - now calls server instead of client-side filtering
    const handleFilterChange = (filters) => {
      console.log('Filters changed, calling server-side filtering:', filters);
      setCurrentFilters(filters);
      fetchFilteredListings(filters);
    };

    // Apply initial filtering after component mounts
    useEffect(() => {
      // Use default filtering conditions
        const defaultFilters = {
          search: '',
          transactionType: 'For Sale',
          contractStatus: 'Available',
          combinedStatus: filterConfig.combinedStatus.defaultValue,
          soldStatus: filterConfig.soldStatus.defaultValue,
        propertyType: {...filterConfig.propertyType.defaultValue},
          priceRange: { min: filterConfig.price.min, max: filterConfig.price.max },
          newIn: 'all',
          daysOnMarket: 'all',
          moreFilters: {
            bedrooms: '',
            bathrooms: '',
            garageParking: [],
            basement: [],
            soldPeriod: ''
          }
        };
        
      setCurrentFilters(defaultFilters);
      fetchFilteredListings(defaultFilters);
    }, []);

    // Calculate map container height, adapt to mobile device screen height
    const getMapContainerHeight = () => {
      // Calculate map container height dynamically based on mobile device screen height
      // Mobile device height minus bottom navigation bar height and top filtering conditions height
      return isMobile 
        ? 'calc(100vh - 200px)' // Mobile device view height
        : 'calc(100vh - 250px)'; // Desktop view height (keep original setting)
    };

    return (
      <>
        <section className="p-0 bgc-f7">
          <div className="container-fluid pt-2"> {/* Add top padding */}
            <div className="row" data-aos="fade-up" data-aos-duration="200">
              <div className="col-12">
                <div className="advance-search-list">
                  <PropertyFilters 
                    onFilterChange={handleFilterChange} 
                    metadata={filterMetadata}
                  />
                </div>
              </div>
              {/* End .col-12 */}

              <div 
                className="col-12 overflow-hidden position-relative map-container" 
                style={{ 
                  height: getMapContainerHeight(), 
                  minHeight: '400px',
                  marginBottom: '60px' // Reserve space for bottom navigation bar
                }}
              >
                {loading ? (
                  <div className="d-flex justify-content-center align-items-center h-100">
                    <div className="text-center">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p className="mt-2">{t('LoadingMapData')}</p>
                      <small className="text-muted">Using server-side filtering...</small>
                    </div>
                  </div>
                ) : (
                  <ListingMap1 
                    displayListings={filteredData} 
                    setDisplayListings={setFilteredData}
                    schoolData={[]}
                    externalSchoolDistrictPolygons={[]}
                  />
                )}
              </div>
              {/* End map container */}
            </div>
            {/* End row */}
          </div>
          {/* End .container */}
        </section>
      </>
    )
} 
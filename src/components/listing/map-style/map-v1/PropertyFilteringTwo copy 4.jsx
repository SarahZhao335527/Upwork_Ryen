'use client'

import listings from "@/data/listings";
import React, { useState, useEffect } from 'react'
import TopFilterBar from "./TopFilterBar";
import TopFilterBar2 from "./TopFilterBar2";
import FeaturedListings from "./FeatuerdListings";
import FilterDropdown from "@/components/common/FilterDropdown";
import AdvanceFilterModal from "@/components/common/advance-filter-two";
import PaginationTwo from "../../PaginationTwo";
import ListingMap1 from "./ListingMap1";

export default function PropertyFilteringTwo() {
    const [filteredData, setFilteredData] = useState([]);
    const [currentSortingOption, setCurrentSortingOption] = useState('Newest')
    const [sortedFilteredData, setSortedFilteredData] = useState([]);
    const [pageNumber, setPageNumber] = useState(1)
    const [colstyle, setColstyle] = useState(true)
    const [pageItems, setPageItems] = useState([])
    const [pageContentTrac, setPageContentTrac] = useState([])
  
    // 检查经纬度数据
    useEffect(() => {
      console.log("Listings数据总数:", listings.length);
      let validCoords = 0;
      listings.forEach(item => {
        if (item.lat && item.long && !isNaN(Number(item.lat)) && !isNaN(Number(item.long))) {
          validCoords++;
        }
      });
      console.log("有效经纬度数据:", validCoords);
    }, []);
  
    useEffect(() => {
      setPageItems(sortedFilteredData
        .slice((pageNumber - 1) * 4, pageNumber * 4))
        setPageContentTrac([((pageNumber - 1) * 4) + 1, pageNumber * 4, sortedFilteredData.length])
    }, [pageNumber, sortedFilteredData])
    
    const [listingStatus, setListingStatus] = useState('All')
    const [propertyTypes, setPropertyTypes] = useState([])
    const [priceRange, setPriceRange] = useState([0,100000])
    const [bedrooms, setBedrooms] = useState(0)
    const [bathroms, setBathroms] = useState(0)
    const [location, setLocation] = useState('All Cities')
    const [squirefeet, setSquirefeet] = useState([])
    const [yearBuild, setyearBuild] = useState([])
    const [categories, setCategories] = useState([])
    const [searchQuery, setSearchQuery] = useState('')
    
    // 新增的城市过滤器
    const [selectedCity, setSelectedCity] = useState('all');
    
    // 获取所有可用城市
    const availableCities = React.useMemo(() => {
      const cities = [...new Set(listings.map(item => item.city))].filter(Boolean);
      return [
        { value: 'all', label: 'All Cities' },
        ...cities.map(city => ({ value: city, label: city }))
      ];
    }, []);

    const resetFilter = () => {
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
      document.querySelectorAll(".filterInput").forEach(function(element) {
        element.value = null;
      });

      document.querySelectorAll(".filterSelect").forEach(function(element) {
        element.value = 'All Cities';
      });
      setSelectedCity('all');
    }
    
    const handlelistingStatus = (elm) => {
      setListingStatus(pre => pre == elm ? 'All' : elm)
    }

    const handlepropertyTypes = (elm) => {
      if (elm == 'All') {
        setPropertyTypes([])
      } else {
        setPropertyTypes(pre => pre.includes(elm) ? [...pre.filter((el) => el != elm)] : [...pre, elm])
      }
    }
    
    const handlepriceRange = (elm) => {
      setPriceRange(elm)
    }
    
    const handlebedrooms = (elm) => {
      setBedrooms(elm)
    }
    
    const handlebathroms = (elm) => {
      setBathroms(elm)
    }
    
    const handlelocation = (elm) => {
      console.log(elm)
      setLocation(elm)
    }
    
    const handlesquirefeet = (elm) => {
      setSquirefeet(elm)
    }
    
    const handleyearBuild = (elm) => {
      setyearBuild(elm)
    }
    
    const handlecategories = (elm) => {
      if (elm == 'All') {
        setCategories([])
      } else {
        setCategories(pre => pre.includes(elm) ? [...pre.filter((el) => el != elm)] : [...pre, elm])
      }
    }
    
    const handleCityChange = (city) => {
      setSelectedCity(city);
    }

    const filterFunctions = {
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
      categories,
      resetFilter,
      setSearchQuery
    }

    useEffect(() => {
      const allData = [...listings]
      let tempData = [...allData]

      // 按列表状态筛选
      if (listingStatus !== 'All') {
        if (listingStatus === 'Rent') {
          tempData = tempData.filter((elm) => elm.forRent)
        } else {
          tempData = tempData.filter((elm) => !elm.forRent)
        }
      }

      // 按房产类型筛选
      if (propertyTypes.length !== 0) {
        tempData = tempData.filter((elm) => propertyTypes.includes(elm.propertyType))
      }

      // 按价格范围筛选
      tempData = tempData.filter((elm) => {
        const price = Number(elm.price.split('$')[1].split(',').join(''))
        return price >= priceRange[0] && price <= priceRange[1]
      })

      // 按卧室数筛选
      if (bedrooms !== 0) {
        tempData = tempData.filter((elm) => Number(elm.bed) >= bedrooms)
      }

      // 按浴室数筛选
      if (bathroms !== 0) {
        tempData = tempData.filter((elm) => Number(elm.bath) >= bathroms)
      }

      // 按位置筛选
      if (location !== 'All Cities') {
        tempData = tempData.filter((elm) => elm.city === location)
      }

      // 按平方英尺筛选
      if (squirefeet.length !== 0) {
        tempData = tempData.filter((elm) => elm.sqft >= squirefeet[0] && elm.sqft <= squirefeet[1])
      }

      // 按建造年份筛选
      if (yearBuild.length !== 0) {
        tempData = tempData.filter((elm) => elm.yearBuilding >= yearBuild[0] && elm.yearBuilding <= yearBuild[1])
      }

      // 按类别筛选
      if (categories.length !== 0) {
        tempData = tempData.filter((elm) => {
          let result = false
          for (let i = 0; i < categories.length; i++) {
            if (elm.tags.includes(categories[i])) {
              result = true
              break
            }
          }
          return result
        })
      }

      // 按搜索查询筛选
      if (searchQuery !== '') {
        tempData = tempData.filter(
          (elm) =>
            elm.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            elm.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
            elm.city.toLowerCase().includes(searchQuery.toLowerCase())
        )
      }

      // 按城市过滤
      if (selectedCity !== 'all') {
        tempData = tempData.filter((item) => item.city === selectedCity);
      }

      setFilteredData(tempData)
      setPageNumber(1)
    }, [
      listingStatus,
      propertyTypes,
      priceRange,
      bedrooms,
      bathroms,
      location,
      squirefeet,
      yearBuild,
      categories,
      searchQuery,
      selectedCity,
    ])

    useEffect(() => {
      setPageNumber(1)
      if (currentSortingOption == 'Newest') {
        const sorted = [...filteredData].sort((a, b) => a.yearBuilding - b.yearBuilding)
        setSortedFilteredData(sorted)
      } 
      else if (currentSortingOption.trim() == 'Price Low') {
        const sorted = [...filteredData].sort((a, b) => 
          a.price.split('$')[1].split(',').join('') - b.price.split('$')[1].split(',').join('')
        )
        setSortedFilteredData(sorted)
      } 
      else if (currentSortingOption.trim() == 'Price High') {
        const sorted = [...filteredData].sort((a, b) => 
          b.price.split('$')[1].split(',').join('') - a.price.split('$')[1].split(',').join('')
        )
        setSortedFilteredData(sorted)
      } 
      else {
        setSortedFilteredData(filteredData)
      }
    }, [filteredData, currentSortingOption])
    
    return (
      <>
        <div className="advance-feature-modal">
          <div
            className="modal fade"
            id="advanceSeachModal"
            tabIndex={-1}
            aria-labelledby="advanceSeachModalLabel"
            aria-hidden="true"
          >
            <AdvanceFilterModal filterFunctions={filterFunctions} />
          </div>
        </div>
        {/* <!-- Advance Feature Modal End --> */}

        {/* Property Filtering */}
        <section className="p-0 bgc-f7">
          <div className="container-fluid">
            <div className="row" data-aos="fade-up" data-aos-duration="200">
              <div className="col-xl-5">
                <div className="half_map_area_content mt30">
                  <div className="col-lg-12">
                    <div className="advance-search-list d-flex justify-content-between">
                      <div className="dropdown-lists">
                        <ul className="p-0 mb-0">
                          <FilterDropdown 
                            label="City"
                            options={availableCities}
                            selectedValue={selectedCity}
                            onChange={handleCityChange}
                          />
                          <TopFilterBar2 filterFunctions={filterFunctions} />
                        </ul>
                      </div>
                    </div>
                  </div>
                  {/* End .col-12 */}

                  <h4 className="mb-1">New York Homes for Sale</h4>

                  <div className="row align-items-center mb10">
                    <TopFilterBar 
                      pageContentTrac={pageContentTrac} 
                      colstyle={colstyle} 
                      setColstyle={setColstyle} 
                      setCurrentSortingOption={setCurrentSortingOption}
                    />
                  </div>
                  <div className="row">
                    <FeaturedListings colstyle={colstyle} data={pageItems} />
                  </div>
                  {/* End .row */}

                  <div className="row text-center">
                    <PaginationTwo 
                      pageCapacity={4} 
                      data={sortedFilteredData} 
                      pageNumber={pageNumber} 
                      setPageNumber={setPageNumber}
                    />
                  </div>
                  {/* End .row */}
                </div>
                {/* End .half_map_area_content */}
              </div>
              {/* End col-5 */}

              <div className="col-xl-7 overflow-hidden position-relative">
                <div className="half_map_area map-canvas half_style">
                  <ListingMap1 listingsData={filteredData} />
                </div>
              </div>
              {/* End col-7 */}
            </div>
            {/* End TopFilterBar */}
          </div>
          {/* End .container */}
        </section>
      </>
    )
}

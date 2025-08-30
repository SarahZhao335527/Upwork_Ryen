'use client'

import listings from "@/data/listings";
import React, { useState, useEffect } from 'react'
import FeaturedListings from "./FeatuerdListings";
import PaginationTwo from "../../PaginationTwo";
import ListingMap1 from "./ListingMap1";

export default function PropertyFilteringTwo() {
  const [colstyle, setColstyle] = useState(true)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageItems, setPageItems] = useState([])
  const [pageContentTrac, setPageContentTrac] = useState([])
  
  // 直接使用所有listings数据，不进行过滤
  const allListings = listings;
  
  // 检查经纬度数据
  useEffect(() => {
    console.log("Listings数据总数:", allListings.length);
    let validCoords = 0;
    allListings.forEach(item => {
      if (item.lat && item.long && !isNaN(item.lat) && !isNaN(item.long)) {
        validCoords++;
      }
    });
    console.log("有效经纬度数据:", validCoords);
  }, [allListings]);
  
  // 每页显示4个项目
  const itemsPerPage = 4;
  
  useEffect(() => {
    setPageItems(allListings.slice((pageNumber - 1) * itemsPerPage, pageNumber * itemsPerPage))
    setPageContentTrac([((pageNumber - 1) * itemsPerPage) + 1, pageNumber * itemsPerPage, allListings.length])
  }, [pageNumber, allListings])
  
  // 列表样式切换功能
  const toggleColStyle = () => {
    setColstyle(!colstyle);
  }

  return (
    <>
      {/* Property Listing Section */}
      <section className="p-0 bgc-f7">
        <div className="container-fluid">
          <div className="row" data-aos="fade-up" data-aos-duration="200">
            <div className="col-xl-5">
              <div className="half_map_area_content mt30">
                <h4 className="mb-1">房产列表</h4>

                <div className="row align-items-center mb10">
                  <div className="col-sm-6">
                    <div className="text-center text-sm-start">
                      <p className="pagination_page_count mb-0">
                        显示 {pageContentTrac[0]}-{Math.min(pageContentTrac[1], pageContentTrac[2])} 共 {pageContentTrac[2]} 个房产
                      </p>
                    </div>
                  </div>
                  
                  <div className="col-sm-6">
                    <div className="page_control_shorting d-flex align-items-center justify-content-center justify-content-sm-end">
                      <div className="pcs_dropdown">
                        <ul className="d-flex align-items-center">
                          <li className="list-inline-item">
                            <button 
                              className={`${colstyle ? "active" : ""}`}
                              onClick={() => toggleColStyle()}
                            >
                              <span className="fa fa-th-large"></span>
                            </button>
                          </li>
                          <li className="list-inline-item">
                            <button 
                              className={`${!colstyle ? "active" : ""}`}
                              onClick={() => toggleColStyle()}
                            >
                              <span className="fa fa-th-list"></span>
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="row">
                  <FeaturedListings colstyle={colstyle} data={pageItems} />
                </div>
                
                <div className="row text-center">
                  <PaginationTwo 
                    pageCapacity={itemsPerPage} 
                    data={allListings} 
                    pageNumber={pageNumber} 
                    setPageNumber={setPageNumber} 
                  />
                </div>
              </div>
            </div>
            
            <div className="col-xl-7 overflow-hidden position-relative">
              <div className="half_map_area map-canvas half_style">
                <ListingMap1 listingsData={allListings} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

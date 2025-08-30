'use client'

import React from 'react';
import Link from 'next/link';
// 使用原生 img 标签确保外部图片显示
// import Image from 'next/image';

const FeaturedListings = ({ data = [] }) => {
  return (
    <>
      {data.length === 0 ? (
        <div className="col-lg-12">
          <div className="alert alert-warning text-center">
            没有找到符合条件的房源
          </div>
        </div>
      ) : (
        data.map((listing) => (
          <div className="col-sm-6 col-lg-4 col-xl-3" key={listing.id}>
            <div className="listing-style1">
              <div className="list-thumb">
                <img
                  src={listing.image || '/images/listings/default-listing.jpg'}
                  alt={listing.title}
                  className="w-100 h-100 cover"
                  style={{ width: '382px', height: '248px', objectFit: 'cover' }}
                  onError={(e) => { e.target.src = '/images/listings/default-listing.jpg'; }}
                />
                <div className="list-price">
                  {typeof listing.price === 'string' 
                    ? listing.price 
                    : `$${listing.price.toLocaleString()}`}
                </div>
              </div>
              <div className="list-content">
                <h6 className="list-title">
                  <Link href={`/single-v1/${listing.id}`}>{listing.title}</Link>
                </h6>
                <p className="list-text">{listing.location}</p>
                <div className="list-meta d-flex align-items-center">
                  <a href="#">
                    <span className="flaticon-bed" /> {listing.bed} 卧室
                  </a>
                  <a href="#">
                    <span className="flaticon-shower" /> {listing.bath} 浴室
                  </a>
                  <a href="#">
                    <span className="flaticon-expand" /> {listing.sqft} 平方英尺
                  </a>
                </div>
                <hr className="mt-2 mb-2" />
                <div className="list-meta2 d-flex justify-content-between align-items-center">
                  <span className="for-what">{listing.forRent ? '出租' : '出售'}</span>
                  <div className="icons d-flex align-items-center">
                    <a href="#">
                      <span className="flaticon-fullscreen" />
                    </a>
                    <a href="#">
                      <span className="flaticon-new-tab" />
                    </a>
                    <a href="#">
                      <span className="flaticon-like" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </>
  );
};

export default FeaturedListings; 
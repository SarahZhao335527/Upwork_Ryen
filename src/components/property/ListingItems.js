
// 使用原生 img 标签以避免远程图片加载受限
// import Image from "next/image";
import Link from "next/link";
import React from "react";

const ListingItems = ({data}) => {
  return (
    <>
      {data?.map((listing) => (
        <div className="col-md-6" key={listing.id}>
          <div className="listing-style1">
            <div className="list-thumb">
              <img
                src={listing.thumbnail || listing.image || '/images/listings/g1-1.jpg'}
                alt="listings"
                className="w-100 h-100 cover"
                style={{ width: '382px', height: '248px', objectFit: 'cover' }}
                onError={(e) => { e.target.src = '/images/listings/g1-1.jpg'; }}
              />
              <div className="sale-sticker-wrap">
                {listing.featured && (
                  <div className="list-tag fz12">
                    <span className="flaticon-electricity me-2" />
                    FEATURED
                  </div>
                )}
              </div>

              <div className="list-price">
                {listing.price} / <span>mo</span>
              </div>
            </div>
            <div className="list-content">
              <h6 className="list-title">
                <Link href={`/single-v1/${listing.id}`}>{listing.title}</Link>
              </h6>
              <p className="list-text">{listing.location}</p>
              <div className="list-meta d-flex align-items-center">
                <a href="#">
                  <span className="flaticon-bed" /> {listing.bed} bed
                </a>
                <a href="#">
                  <span className="flaticon-shower" /> {listing.bath} bath
                </a>
                <a href="#">
                  <span className="flaticon-expand" /> {listing.sqft} sqft
                </a>
              </div>
              <hr className="mt-2 mb-2" />
              <div className="list-meta2 d-flex justify-content-between align-items-center">
                <span className="for-what">For Rent</span>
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
      ))}
    </>
  );
};

export default ListingItems;

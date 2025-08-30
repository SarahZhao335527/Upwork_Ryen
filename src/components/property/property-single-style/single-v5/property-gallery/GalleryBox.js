"use client";
import Image from "next/image";
import { Navigation, Pagination } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper-bundle.min.css";
import { useEffect, useState } from "react";

const GalleryBox = (params) => {
  const [open, setOpen] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);

  // 从listings数据中找到对应id的listing
  const listings = require("@/data/listings.js");
  const listing = listings.find((item) => item.id === params.id);
  console.log(typeof params.id, params.id);

  // 获取所有图片URL
  const imageUrls =
  listing && listing.mediaList?.length > 0
    ? listing.mediaList.map((media) => media.MediaURL)
    : listing?.thumbnail
    ? [listing.thumbnail]
    : ["/images/listings/g1-1.jpg"]; // 默认图片作为后备

  console.log(imageUrls);
  // 添加调试信息
  useEffect(() => {
    console.log("GalleryBox 组件接收到的 listingId:", params.id);
    console.log("找到的 listing:", listing);
    console.log("图片URLs:", imageUrls);
    
    if (!imageUrls || imageUrls.length === 0) {
      console.error("没有接收到图片数据或图片数组为空");
    } else {
      console.log("第一张图片URL:", imageUrls[0]);
      console.log("图片总数:", imageUrls.length);
    }
  }, [params.id, listing, imageUrls]);

  // 处理图片加载错误
  const handleImageError = (e, index) => {
    console.error(`图片加载失败 (索引 ${index}):`, e);
    console.log("尝试加载的图片URL:", imageUrls[index]);
    // 设置默认图片
    e.target.src = "/images/listings/g1-1.jpg";
  };

  // 处理点击打开灯箱 - 现在只记录点击事件
  const handleImageClick = (index) => {
    console.log("点击图片，索引:", index);
    console.log("图片URL:", imageUrls[index]);
    // 暂时不使用 Lightbox
    // setImgIndex(index);
    // setOpen(true);
  };

  return (
    <>
      <Swiper
        spaceBetween={0}
        modules={[Navigation, Pagination]}
        navigation={{
          nextEl: ".single-pro-slide-next__active",
          prevEl: ".single-pro-slide-prev__active",
        }}
        slidesPerView={1}
        loop={true}
        speed={1000}
      >
        {imageUrls.map((imageUrl, index) => (
          <SwiperSlide key={index}>
            <div style={{width:"100%", height:"500px", maxHeight:"500px", position:"relative"}}>
              <Image
                layout="fill"
                objectFit="cover"
                objectPosition="center"
                src={imageUrl}
                alt={`Image ${index + 1}`}
                onClick={() => handleImageClick(index)}
                onError={(e) => handleImageError(e, index)}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="rounded-arrow arrowY-center-position">
        <button className="single-pro-slide-prev__active swiper_button _prev">
          <i className="far fa-arrow-left-long" />
        </button>
        {/* End prev */}

        <button className="single-pro-slide-next__active swiper_button _next">
          <i className="far fa-arrow-right-long" />
        </button>
        {/* End Next */}
      </div>
      {/* End .col for navigation  */}
    </>
  );
};

export default GalleryBox;

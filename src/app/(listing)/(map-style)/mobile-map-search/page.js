import DefaultHeader from "@/components/common/DefaultHeader";
import MobileMenu from "@/components/common/mobile-menu";
import PropertyFilteringMobile from "@/components/listing/map-style/map-v1/PropertyFilteringMobile";
import React from "react";

export const metadata = {
  title: "移动地图搜索 || RedaHomes - 房地产NextJS模板",
};

const MobileMapSearch = () => {
  return (
    <>
      {/* Main Header Nav */}
      <DefaultHeader />
      {/* End Main Header Nav */}

      {/* Mobile Nav */}
      <MobileMenu />
      {/* End Mobile Nav */}
      
      {/* Property Filtering Mobile */}
      <PropertyFilteringMobile />
      {/* End Property Filtering */}
    </>
  );
};

export default MobileMapSearch; 
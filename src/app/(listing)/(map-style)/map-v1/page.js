
"use client"; 
import DefaultHeader from "@/components/common/DefaultHeader";
import MobileMenu from "@/components/common/mobile-menu";
import dynamic from "next/dynamic";
const PropertyFilteringTwo = dynamic(
  () => import("@/components/listing/map-style/map-v1/PropertyFilteringTwo"),
  { ssr: false } // disable server-side rendering
);

import React from "react";


const MapV1 = () => {
  return (
    <>
      {/* Main Header Nav */}
      <DefaultHeader />
      {/* End Main Header Nav */}

      {/* Mobile Nav  */}
      <MobileMenu />
      {/* End Mobile Nav  */}
      
      <PropertyFilteringTwo/>

      {/* <!-- Advance Feature Modal Start --> */}
     
      {/* Property Filtering */}
    </>
  );
};

export default MapV1;

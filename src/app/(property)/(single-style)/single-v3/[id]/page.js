import DefaultHeader from "@/components/common/DefaultHeader";
import Footer from "@/components/common/default-footer";
import MobileMenu from "@/components/common/mobile-menu";
import NearbySimilarProperty from "@/components/property/property-single-style/common/NearbySimilarProperty";
import OverView from "@/components/property/property-single-style/common/OverView";
import PropertyAddress from "@/components/property/property-single-style/common/PropertyAddress";
import PropertyDetails from "@/components/property/property-single-style/common/PropertyDetails";
import PropertyFeaturesAminites from "@/components/property/property-single-style/common/PropertyFeaturesAminites";
import PropertyHeader from "@/components/property/property-single-style/common/PropertyHeader";
import ProperytyDescriptions from "@/components/property/property-single-style/common/ProperytyDescriptions";
import ContactUs from "@/components/property/property-single-style/single-v3/ContactUs";
import PropertyGallery from "@/components/property/property-single-style/single-v3/PropertyGallery";
import PropertyComparable from "@/components/property/property-single-style/single-v3/PropertyComparable";
import Map from "@/components/property/property-single-style/single-v3/Map";
import PropertyTable from "@/components/property/property-single-style/single-v5/PropertyTable";
import TranslatedSections from "@/components/property/property-single-style/single-v3/TranslatedSections";
import React from "react";
import { pool } from '@/config/database';
import { notFound } from 'next/navigation';

// 动态生成metadata
export async function generateMetadata({ params }) {
  const { id } = await params;
  
  return {
    title: "Ottawa Property Details - RedaHomes",
    description: "View detailed information about this Ottawa property. Find comprehensive property details, photos, and school district information.",
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: `https://redahomes.ca/single-v3/${id}`,
    },
    openGraph: {
      title: "Ottawa Property Details - RedaHomes",
      description: "View detailed information about this Ottawa property.",
      url: `https://redahomes.ca/single-v3/${id}`,
      siteName: 'RedaHomes',
      locale: 'en_US',
      type: 'website',
    },
  };
}

const SingleV3 = async ({ params }) => {
  const {id} = await params;

  // 参数验证
  if (!id || typeof id !== 'string' || id.trim() === '') {
    console.log('Property ID is invalid or missing:', id);
    notFound();
  }
  
  // 验证ID格式（假设ID应该是字母数字组合）
  if (!/^[A-Z0-9]+$/.test(id)) {
    console.log('Property ID format is invalid:', id);
    notFound();
  }
  
  // 验证ID长度
  if (id.length < 5 || id.length > 20) {
    console.log('Property ID length is invalid:', id);
    notFound();
  }

  try {
    const propertyQuery = `select * from Property where ListingKey = ?`;
    const [propertyRows] = await pool.query(propertyQuery, [id]);
    const property = propertyRows[0] || {};

    // 如果找不到房源，返回404
    if (!property || Object.keys(property).length === 0) {
      console.log('Property not found in database:', id);
      notFound();



    }



    // Optimized property-related queries to run in parallel with Promise.all for faster data fetching
    const [
  [propertyLocationRows],
  [propertyTransactionRows],
  [propertyLocationAllSourcesRows]
] = await Promise.all([
  pool.query(`SELECT * FROM PropertyLocation WHERE ListingKey = ?`, [id]),
  pool.query(`SELECT * FROM PropertyTransaction WHERE ListingKey = ?`, [id]),
  pool.query(`SELECT * FROM property_location_all_sources WHERE ListingKey = ?`, [id])
]);

const propertyLocation = propertyLocationRows[0] || {};
const propertyTransaction = propertyTransactionRows[0] || {};
const propertyLocationAllSources = propertyLocationAllSourcesRows[0] || {};

    
/*
    const propertyLocationQuery = `select * from PropertyLocation where ListingKey = ?`;
    const [propertyLocationRows] = await pool.query(propertyLocationQuery, [id]);
    const propertyLocation = propertyLocationRows[0] || {};

    const propertyTransactionQuery = `select * from PropertyTransaction where ListingKey = ?`;
    const [propertyTransactionRows] = await pool.query(propertyTransactionQuery, [id]);
    const propertyTransaction = propertyTransactionRows[0] || {};

    const propertyLocationAllSourcesQuery = `select * from property_location_all_sources where ListingKey = ?`;
    const [propertyLocationAllSourcesRows] = await pool.query(propertyLocationAllSourcesQuery, [id]);
    const propertyLocationAllSources = propertyLocationAllSourcesRows[0] || {};
*/
    return (
      <>
        {/* Main Header Nav */}
        <DefaultHeader />
        {/* End Main Header Nav */}

        {/* Mobile Nav  */}
        <MobileMenu />
        {/* End Mobile Nav  */}

        {/* Property All Single V1 */}
        <section className="pt80 pb90 bgc-white single-property-v3">
          <div className="container">
            <div className="row">
              <PropertyHeader property={property} propertyLocation={propertyLocation} propertyTransaction={propertyTransaction}/>
            </div>
            {/* End .row */}

            <div className="row mb30 mt10">
              <PropertyGallery id={id} />
            </div>
            {/* End .row */}

            <div className="row wrap">
              <div className="col-lg-8">
                <TranslatedSections sectionType="overview">
                  <div className="row">
                    <OverView property={property} />
                  </div>
                </TranslatedSections>
              
                <TranslatedSections sectionType="property-description">
                  <ProperytyDescriptions />
                  {/* End property description */}
                </TranslatedSections>

                <TranslatedSections sectionType="property-details">
                  <div className="row">
                    <PropertyDetails property={property} propertyLocation={propertyLocation} propertyTransaction={propertyTransaction}/>
                  </div>
                </TranslatedSections>
                
                <TranslatedSections sectionType="listing-history" className="ps-widget bgc-white bdrs12 default-box-shadow2 px10 py30 mb30 overflow-hidden position-relative">
                  <div className="px20">
                  <PropertyTable
                    StreetNumber={propertyLocation.StreetNumber}
                    StreetName={propertyLocation.StreetName}
                    StreetSuffix={propertyLocation.StreetSuffix}
                    CountyOrParish={propertyLocation.CountyOrParish}
                    StateOrProvince={propertyLocation.StateOrProvince}
                    PostalCode={propertyLocation.PostalCode} />
                </div>
                </TranslatedSections>

                <TranslatedSections sectionType="comparable-properties">
                  <div className="row">
                    <PropertyComparable ListingKey={id} City={propertyLocation.City} PropertySubType={property.PropertySubType}
                      longitude={propertyLocationAllSources.longitude} latitude={propertyLocationAllSources.latitude}/>
                  </div>
                </TranslatedSections>
                
                <div className="ps-widget bgc-white bdrs12 default-box-shadow2 mb30 overflow-hidden position-relative" style={{height: '300px'}}>
                  <Map title={propertyLocation.UnparsedAddress}
                    longitude={propertyLocationAllSources.longitude} latitude={propertyLocationAllSources.latitude} />
                </div>

                {/*
              <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30 mt30">Address</h4>
                <div className="row">
                  <PropertyAddress />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/*
              <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Features &amp; Amenities</h4>
                <div className="row">
                  <PropertyFeaturesAminites />
                </div>
              </div>*/}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Energy Class</h4>
                <div className="row">
                  <EnergyClass />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Floor Plans</h4>
                <div className="row">
                  <div className="col-md-12">
                    <div className="accordion-style1 style2">
                      <FloorPlans />
                    </div>
                  </div>
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 ">
                <h4 className="title fz17 mb30">Video</h4>
                <div className="row">
                  <PropertyVideo />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">360° Virtual Tour</h4>
                <div className="row">
                  <VirtualTour360 />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">What&apos;s Nearby?</h4>
                <div className="row">
                  <PropertyNearby />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Walkscore</h4>
                <div className="row">
                  <div className="col-md-12">
                    <h4 className="fw400 mb20">
                      10425 Tabor St Los Angeles CA 90034 USA
                    </h4>
                    <WalkScore />
                  </div>
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Mortgage Calculator</h4>
                <div className="row">
                  <MortgageCalculator />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <div className="row">
                  <PropertyViews />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Home Value</h4>
                <div className="row">
                  <HomeValueChart />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Get More Information</h4>
                <InfoWithForm />
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <div className="row"> */}
                  {/* <AllComments /> */}
                  {/* <AllReviews />
                </div>
              </div> */}
                {/* End .ps-widget */}

                {/* <div className="ps-widget bgc-white bdrs12 default-box-shadow2 p30 mb30 overflow-hidden position-relative">
                <h4 className="title fz17 mb30">Leave A Review</h4>
                <div className="row">
                  <ReviewBoxForm />
                </div>
              </div> */}
                {/* End .ps-widget */}
              </div>
              {/* End .col-8 */}
              
              <div className="col-lg-4">
                <div className="column position-relative">
                  <ContactUs />
                </div>
              </div>
            </div>
            {/* End .row */}

            <div className="row">
              <div className="col-lg-12">
                <div className="property-city-slider">
                  <NearbySimilarProperty id={id} />
                </div>
              </div>
            </div>
            {/* End .row */}
          </div>
          {/* End .container */}
        </section>
        {/* End Property All Single V1  */}

        {/* Start Our Footer 
        <section className="footer-style1 pt60 pb-0">
          <Footer />
        </section>
         End Our Footer */}
      </>
    );
  } catch (error) {
    console.error('Error fetching property details:', error);
    notFound();
  }
};

export default SingleV3;

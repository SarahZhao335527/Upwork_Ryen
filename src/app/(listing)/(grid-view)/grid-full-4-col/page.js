import DefaultHeader from "@/components/common/DefaultHeader";
import Footer from "@/components/common/default-footer";
import MobileMenu from "@/components/common/mobile-menu";
import PropertyFiltering from "@/components/listing/grid-view/grid-full-4-col/PropertyFiltering";
import { notFound } from 'next/navigation';

export const metadata = {
  title: "Ottawa Real Estate Listings - Search Properties by School Districts | RedaHomes",
  description: "Search Ottawa real estate properties by school districts. Find homes in top school zones with detailed property information and school boundary data.",
  keywords: "Ottawa real estate, school districts, property search, homes for sale, school boundaries, RedaHomes",
  openGraph: {
    title: "Ottawa Real Estate Listings - Search Properties by School Districts",
    description: "Search Ottawa real estate properties by school districts. Find homes in top school zones.",
    url: 'https://redahomes.ca/grid-full-4-col',
    siteName: 'RedaHomes',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Ottawa Real Estate Listings - Search Properties by School Districts",
    description: "Search Ottawa real estate properties by school districts. Find homes in top school zones.",
  },
  canonical: 'https://redahomes.ca/grid-full-4-col',
  robots: {
    index: true,
    follow: true,
  },
};

const GridFull4Col = ({ params, searchParams }) => {
  // 参数验证
  if (params && Object.keys(params).length > 0) {
    console.warn('Unexpected params received:', params);
    // 对于意外的参数，返回404
    notFound();
  }
  
  // 搜索参数验证
  if (searchParams) {
    const validParams = ['page', 'limit', 'sort', 'filter', 'search', 'price', 'bedrooms', 'bathrooms', 'propertyType', 'location'];
    const invalidParams = Object.keys(searchParams).filter(param => !validParams.includes(param));
    
    if (invalidParams.length > 0) {
      console.warn('Invalid search parameters:', invalidParams);
      // 对于无效参数，返回404
      notFound();
    }
    
    // 验证页码参数
    if (searchParams.page) {
      const page = parseInt(searchParams.page, 10);
      if (isNaN(page) || page < 1 || page > 1000) {
        console.warn('Invalid page parameter:', searchParams.page);
        notFound();
      }
    }
  }
  
  try {
    return (
      <>
        {/* Main Header Nav */}
        <DefaultHeader />
        {/* End Main Header Nav */}

        {/* Mobile Nav  */}
        <MobileMenu />
        {/* End Mobile Nav  */}

        {/* Grid View Section Area */}
        <section className="pt0 pb90 bgc-f7">
          <div className="container">
            <div className="row">
              <div className="col-lg-12">
                <PropertyFiltering />
              </div>
            </div>
          </div>
        </section>
        {/* End Grid View Section */}

        {/* Start Our Footer */}
        <section className="footer-style1 pt60 pb-0">
          <Footer />
        </section>
        {/* End Our Footer */}
      </>
    );
  } catch (error) {
    console.error('Error loading grid view:', error);
    // 对于任何错误，都返回404而不是显示错误页面
    notFound();
  }
};

export default GridFull4Col;

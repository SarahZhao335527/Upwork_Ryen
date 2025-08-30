import DefaultHeader from "@/components/common/DefaultHeader";
import Footer from "@/components/common/default-footer";
import MobileMenu from "@/components/common/mobile-menu";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { notFound } from 'next/navigation';

export const metadata = {
  title: "Page Not Found - RedaHomes Ottawa Real Estate",
  description: "The page you're looking for doesn't exist. Return to RedaHomes to search for Ottawa real estate properties.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  alternates: {
    canonical: 'https://redahomes.ca/404',
  },
  other: {
    'googlebot': 'noindex, nofollow',
  },
  openGraph: {
    title: "Page Not Found - RedaHomes Ottawa Real Estate",
    description: "The page you're looking for doesn't exist. Return to RedaHomes to search for Ottawa real estate properties.",
    url: 'https://redahomes.ca/404',
    siteName: 'RedaHomes',
    locale: 'en_US',
    type: 'website',
  },
};

const NotFound = ({ params }) => {
  // 检查是否为有效的404请求
  const pathname = params?.slug?.join('/') || '';
  
  // 如果路径看起来像是有效的页面路径，尝试重定向
  if (pathname && (
    pathname.startsWith('home') || 
    pathname.startsWith('blog') || 
    pathname.startsWith('contact') || 
    pathname.startsWith('about') ||
    pathname.startsWith('map-v')
  )) {
    // 对于看起来像有效路径的请求，使用notFound()
    notFound();
  }

  return (
    <>
      {/* Main Header Nav */}
      <DefaultHeader />
      {/* End Main Header Nav */}

      {/* Mobile Nav  */}
      <MobileMenu />
      {/* End Mobile Nav  */}

      {/* Error/404 Section Area */}
      <section className="our-error">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-xl-6" data-aos="fade-left">
              <div className="animate_content text-center text-xl-start">
                <div className="animate_thumb">
                  <Image
                    width={591}
                    height={452}
                    className="w-100 h-100 cover"
                    src="/images/icon/error-page-img.svg"
                    alt="404 Error - Page Not Found"
                    priority
                  />
                </div>
              </div>
            </div>
            {/* End .col-6 */}

            <div
              className="col-xl-5 offset-xl-1 wow fadeInLeft"
              data-aos="fade-right"
            >
              <div className="error_page_content mt80 mt50-lg text-center text-xl-start">
                <div className="erro_code">
                  <span className="text-thm">40</span>4
                </div>
                <div className="h2 error_title">
                  Oops! It looks like you&apos;re lost.
                </div>
                <p className="text fz15 mb20">
                  The page you&apos;re looking for isn&apos;t available. Try to
                  search again <br className="d-none d-lg-block" /> or use the
                  go to.
                </p>
                <Link href="/" className="ud-btn btn-dark">
                  Go Back To Homepages
                  <i className="fal fa-arrow-right-long" />
                </Link>
                
                {/* 添加有用的链接 */}
                <div className="mt-4">
                  <p className="text fz14 mb-2">Or try these popular pages:</p>
                  <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-xl-start">
                    <Link href="/map-v1" className="btn btn-outline-primary btn-sm">
                      Search Properties
                    </Link>
                    <Link href="/blog" className="btn btn-outline-primary btn-sm">
                      Blog
                    </Link>
                    <Link href="/contact" className="btn btn-outline-primary btn-sm">
                      Contact Us
                    </Link>
                    <Link href="/about" className="btn btn-outline-primary btn-sm">
                      About Us
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            {/* End .col-6 */}
          </div>
        </div>
      </section>
      

      {/* Start Our Footer */}
      <section className="footer-style1 pt60 pb-0">
        <Footer />
      </section>
      {/* End Our Footer */}
    </>
  );
};

export default NotFound;

"use client";
import Blog from "@/components/blog/blog/Blog";
import BlogSidebar from "@/components/blog/sidebar";
import DefaultHeader from "@/components/common/DefaultHeader";
import Footer from "@/components/common/default-footer";
import MobileMenu from "@/components/common/mobile-menu";
import { blogDataTwo } from "@/data/blogs";
import Pagination from "@/components/blog/Pagination";
import { useState } from "react";
import { useTranslations } from "next-intl";

const BlogPageClient = () => {
  const t = useTranslations('common');
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 3; // As seen in the screenshot
  const totalPages = Math.ceil(blogDataTwo.length / postsPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="bgc-f7">
      {/* Main Header Nav */}
      <DefaultHeader />
      {/* End Main Header Nav */}

      {/* Mobile Nav  */}
      <MobileMenu />
      {/* End Mobile Nav  */}

      {/* Breadcrumb Start */}
      <section className="breadcumb-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="breadcumb-style1">
                <h2 className="title">{t('Blog')}</h2>
                <div className="breadcumb-list">
                  <a href="#">{t('Home')}</a>
                  <a href="#">{t('Blog')}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* End Breadcrumb Start */}

      {/* Blog Section Area */}
      <section className="our-blog pt-0">
        <div className="container">
          <div className="row" data-aos="fade-up" data-aos-delay="300">
            <div className="col-lg-8">
              <Blog currentPage={currentPage} postsPerPage={postsPerPage} />
              <div className="row">
                <div className="mbp_pagination text-center">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              </div>
              {/* End .row */}
            </div>
            {/* End .col-lg-8 */}

            <div className="col-lg-4">
              <BlogSidebar />
            </div>
            {/* End .col-lg-4 */}
          </div>
          {/* End .row */}
        </div>
        {/* End .container */}
      </section>
      {/* End Blog Section Area */}

      {/* Start Our Footer */}
      {/*
      <section className="footer-style1 pt60 pb-0">
        <Footer />
      </section>
      */}
      {/* End Our Footer */}
    </div>
  );
};

export default BlogPageClient; 
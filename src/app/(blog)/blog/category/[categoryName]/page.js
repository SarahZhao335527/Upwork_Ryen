"use client";
import Blog from "@/components/blog/blog/Blog";
import { allblogs } from "@/data/blogs";
import { useTranslations } from "next-intl";

const BlogCategoryPage = ({ params }) => {
  const t = useTranslations('common');
  const { categoryName } = params;

  // 将URL中的短横线分隔的分类名转换回原始的、带空格的分类名
  const originalCategoryName = categoryName.replace(/-/g, ' ');

  // 根据分类名筛选文章，同时检查 tag 和 category 字段
  const filteredBlogs = allblogs.filter(blog => {
    const tags = (blog.tag && Array.isArray(blog.tag) ? blog.tag : [blog.tag]).map(t => t && t.toLowerCase());
    const categories = (blog.category && Array.isArray(blog.category) ? blog.category : [blog.category]).map(c => c && c.toLowerCase());
    
    return tags.includes(originalCategoryName) || categories.includes(originalCategoryName);
  });

  return (
    <>
      <section className="breadcumb-section bgc-f7">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="breadcumb-style1">
                <h2 className="title">Category: {originalCategoryName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</h2>
                <div className="breadcumb-list">
                  <a href="/">{t('Home')}</a>
                  <a href="/blog">{t('Blog')}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="blog-section">
        <div className="container">
          <div className="row">
            <Blog blogs={filteredBlogs} />
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogCategoryPage; 
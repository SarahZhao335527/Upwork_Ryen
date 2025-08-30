import Details from "@/components/blog/blog-single/Details";
import DefaultHeader from "@/components/common/DefaultHeader";
import Footer from "@/components/common/default-footer";
import MobileMenu from "@/components/common/mobile-menu";
import { notFound } from 'next/navigation';

export const metadata = {
  title: "Blog Post - RedaHomes Ottawa",
  description: "Read the latest Ottawa real estate insights and market updates from RedaHomes.",
  robots: {
    index: true,
    follow: true,
  },
};

const BlogSingle = async (props) => {
  const { params } = await props;
  const id = params?.id;
  
  // 参数验证
  if (!id || typeof id !== 'string' || id.trim() === '') {
    console.log('Blog ID is invalid or missing:', id);
    notFound();
  }
  
  // 验证ID格式（假设ID应该是数字）
  if (!/^\d+$/.test(id)) {
    console.log('Blog ID format is invalid:', id);
    notFound();
  }
  
  // 验证ID范围（防止无效ID）
  const numericId = parseInt(id, 10);
  if (numericId <= 0 || numericId > 999999) {
    console.log('Blog ID out of valid range:', id);
    notFound();
  }
  
  try {
    // 这里可以添加数据库查询来验证博客是否存在
    // 如果博客不存在，返回404
    
    // 模拟数据验证（实际项目中应该查询数据库）
    const isValidBlog = await validateBlogExists(id);
    if (!isValidBlog) {
      console.log('Blog not found in database:', id);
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

        {/* Blog Section Area */}
        <section className="our-blog pt150">
          <Details id={id} />
        </section>
        {/* End Blog Details */}

        {/* Start Our Footer */}
        {/*
        <section className="footer-style1 pt60 pb-0">
          <Footer />
        </section>
        */}
        {/* End Our Footer */}
      </>
    );
  } catch (error) {
    console.error('Error loading blog post:', error);
    // 对于任何错误，都返回404而不是显示错误页面
    notFound();
  }
};

// 验证博客是否存在的函数
async function validateBlogExists(id) {
  try {
    // 这里应该查询数据库验证博客是否存在
    // 暂时返回true，实际项目中需要实现数据库查询
    return true;
  } catch (error) {
    console.error('Error validating blog:', error);
    return false;
  }
}

export default BlogSingle;

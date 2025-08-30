'use client';

import { useEffect } from 'react';
import Head from 'next/head';

const PageQualityOptimizer = ({ 
  title, 
  description, 
  keywords, 
  canonicalUrl, 
  structuredData,
  imageUrl,
  publishDate,
  author,
  readingTime
}) => {
  
  useEffect(() => {
    // 添加结构化数据到页面
    if (structuredData) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(structuredData);
      document.head.appendChild(script);
      
      return () => {
        document.head.removeChild(script);
      };
    }
  }, [structuredData]);

  // 生成默认的结构化数据
  const generateDefaultStructuredData = () => {
    const baseData = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "publisher": {
        "@type": "Organization",
        "name": "RedaHomes",
        "url": "https://redahomes.ca"
      }
    };

    // 如果有图片，添加图片信息
    if (imageUrl) {
      baseData.image = {
        "@type": "ImageObject",
        "url": imageUrl,
        "width": 1200,
        "height": 630
      };
    }

    // 如果有发布日期，添加日期信息
    if (publishDate) {
      baseData.datePublished = publishDate;
      baseData.dateModified = publishDate;
    }

    // 如果有作者，添加作者信息
    if (author) {
      baseData.author = {
        "@type": "Person",
        "name": author
      };
    }

    return baseData;
  };

  const finalStructuredData = structuredData || generateDefaultStructuredData();

  return (
    <Head>
      {/* 基本SEO标签 */}
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      
      {/* 规范链接 */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      
      {/* Open Graph标签 */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="RedaHomes" />
      {imageUrl && <meta property="og:image" content={imageUrl} />}
      
      {/* Twitter Card标签 */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}
      
      {/* 阅读时间（如果提供） */}
      {readingTime && <meta name="twitter:label1" content="Reading time" />}
      {readingTime && <meta name="twitter:data1" content={`${readingTime} min read`} />}
      
      {/* 结构化数据 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(finalStructuredData)
        }}
      />
      
      {/* 额外的质量优化标签 */}
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      
      {/* 移动端优化 */}
      <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
      <meta name="theme-color" content="#007bff" />
      
      {/* 性能优化 */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="//www.google-analytics.com" />
      
      {/* 安全性 */}
      <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
      <meta httpEquiv="X-Frame-Options" content="DENY" />
      <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
    </Head>
  );
};

export default PageQualityOptimizer; 
export default async function sitemap() {
  const baseUrl = 'https://redahomes.ca';
  
  // 静态页面 - 只包含重要的公开页面，避免重复内容
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
      // 添加规范链接
      alternates: {
        canonical: baseUrl,
      },
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: {
        canonical: `${baseUrl}/blog`,
      },
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
      alternates: {
        canonical: `${baseUrl}/contact`,
      },
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
      alternates: {
        canonical: `${baseUrl}/about`,
      },
    },
    {
      url: `${baseUrl}/map-v1`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: {
        canonical: `${baseUrl}/map-v1`,
      },
    },
    {
      url: `${baseUrl}/map-v2`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: {
        canonical: `${baseUrl}/map-v2`,
      },
    },
    {
      url: `${baseUrl}/map-v3`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: {
        canonical: `${baseUrl}/map-v3`,
      },
    },
    {
      url: `${baseUrl}/map-v4`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: {
        canonical: `${baseUrl}/map-v4`,
      },
    },
    {
      url: `${baseUrl}/home-v10`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: {
        canonical: `${baseUrl}/home-v10`,
      },
    },
  ];

  // 动态生成博客页面sitemap - 只包含已发布的博客，避免重复内容
  const blogPages = [
    {
      url: `${baseUrl}/blogs/1`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
      alternates: {
        canonical: `${baseUrl}/blogs/1`,
      },
    },
    {
      url: `${baseUrl}/blogs/2`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
      alternates: {
        canonical: `${baseUrl}/blogs/2`,
      },
    },
  ];

  // 动态生成房产详情页面sitemap - 只包含有效的房产页面，避免重复内容
  const propertyPages = [
    {
      url: `${baseUrl}/single-v3/X12183385`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: {
        canonical: `${baseUrl}/single-v3/X12183385`,
      },
    },
  ];

  // 过滤重复内容 - 确保每个URL只出现一次
  const allPages = [...staticPages, ...blogPages, ...propertyPages];
  const uniquePages = allPages.filter((page, index, self) => 
    index === self.findIndex(p => p.url === page.url)
  );

  return uniquePages;
} 
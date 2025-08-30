import BlogPageClient from "./BlogPageClient";

export const metadata = {
  title: "Ottawa Real Estate Blog | Market Insights & Property Tips - RedaHomes",
  description: "Stay updated with Ottawa real estate market insights, property tips, school district information, and expert advice from RedaHomes. Your trusted source for Ottawa property news.",
  keywords: "Ottawa real estate blog, Ottawa property market, real estate tips, Ottawa housing market, property insights, Ottawa real estate news",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "Ottawa Real Estate Blog | Market Insights & Property Tips - RedaHomes",
    description: "Stay updated with Ottawa real estate market insights, property tips, school district information, and expert advice from RedaHomes.",
    url: 'https://redahomes.ca/blog',
    siteName: 'RedaHomes',
    images: [
      {
        url: '/images/reda-homes-logo.png',
        width: 800,
        height: 600,
        alt: 'RedaHomes Ottawa Real Estate Blog',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Ottawa Real Estate Blog | Market Insights & Property Tips - RedaHomes",
    description: "Stay updated with Ottawa real estate market insights, property tips, and expert advice.",
    images: ['/images/reda-homes-logo.png'],
  },
};

const BlogPage = () => {
  return <BlogPageClient />;
};

export default BlogPage;

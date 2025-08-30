
"use client";
import DefaultHeader from "@/components/common/DefaultHeader";
import MobileMenu from "@/components/common/mobile-menu";
import dynamic from "next/dynamic";
const PropertyFilteringTwo = dynamic(
  () => import("@/components/listing/map-style/map-v1/PropertyFilteringTwo"),
  { ssr: false } // disable server-side rendering
);
import SEOHead from "@/components/SEO/SEOHead";
/*
export const metadata = {
  title: "Ottawa School District Real Estate Search | Find Homes by School Zones",
  description: "Find homes by school zones in Ottawa. Search properties by school districts, view school boundaries, and discover family-friendly neighborhoods.",
  keywords: "Ottawa real estate, school districts, homes for sale, school zones, Ottawa properties, real estate search, school boundaries, family homes",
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
    title: "Ottawa School District Real Estate Search | Find Homes by School Zones",
    description: "Find homes by school zones in Ottawa. Search properties by school districts, view school boundaries, and discover family-friendly neighborhoods.",
    url: 'https://redahomes.ca',
    siteName: 'RedaHomes',
    images: [
      {
        url: '/images/reda-homes-logo.png',
        width: 800,
        height: 600,
        alt: 'RedaHomes Ottawa Real Estate',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Ottawa School District Real Estate Search | Find Homes by School Zones",
    description: "Find homes by school zones in Ottawa. Search properties by school districts.",
    images: ['/images/reda-homes-logo.png'],
  },
  alternates: {
    canonical: 'https://redahomes.ca',
  },
};
*/
export default function Home() {
  return (
    <>
      <SEOHead
        title="Ottawa School District Real Estate Search"
        description="Find homes by school zones in Ottawa. Search properties by school districts, view school boundaries, and discover family-friendly neighborhoods."
        keywords="Ottawa real estate, school districts, homes for sale, school zones, Ottawa properties, real estate search, school boundaries, family homes"
        url="/"
        type="website"
        image="/images/reda-homes-logo.png"
      />
      <DefaultHeader />
      <MobileMenu />
      <PropertyFilteringTwo />
    </>
  );
}

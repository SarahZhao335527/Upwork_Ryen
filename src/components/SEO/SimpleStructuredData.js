import React from 'react';

const SimpleStructuredData = () => {
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "name": "RedaHomes",
    "url": "https://redahomes.ca",
    "description": "Ottawa School District Real Estate Search - Find Homes by School Zones",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Ottawa",
      "addressRegion": "ON",
      "addressCountry": "CA"
    }
  };

  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "RedaHomes",
    "url": "https://redahomes.ca",
    "description": "Ottawa School District Real Estate Search - Find Homes by School Zones"
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationData)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteData)
        }}
      />
    </>
  );
};

export default SimpleStructuredData; 
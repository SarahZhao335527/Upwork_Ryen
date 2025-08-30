export default function StructuredData({ type, data }) {
  const getStructuredData = () => {
    switch (type) {
      case 'organization':
        return {
          "@context": "https://schema.org",
          "@type": "RealEstateAgent",
          "name": "RedaHomes",
          "url": "https://redahomes.ca",
          "logo": "https://redahomes.ca/images/reda-homes-logo.png",
          "description": "Ottawa School District Real Estate Search - Find Homes by School Zones",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Ottawa",
            "addressRegion": "ON",
            "addressCountry": "CA"
          },
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+1-613-XXX-XXXX",
            "contactType": "customer service",
            "email": process.env.EMAIL_USER || "info@redahomes.ca"
          },
          "sameAs": [
            "https://www.facebook.com/redahomes",
            "https://www.linkedin.com/company/redahomes"
          ]
        };

      case 'website':
        return {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "RedaHomes",
          "url": "https://redahomes.ca",
          "description": "Ottawa School District Real Estate Search - Find Homes by School Zones",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://redahomes.ca/search?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        };

      case 'property':
        return {
          "@context": "https://schema.org",
          "@type": "House",
          "name": data.name || "Ottawa Property",
          "description": data.description || "Beautiful property in Ottawa",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": data.address || "",
            "addressLocality": "Ottawa",
            "addressRegion": "ON",
            "addressCountry": "CA"
          },
          "numberOfRooms": data.bedrooms,
          "floorSize": {
            "@type": "QuantitativeValue",
            "value": data.sqft,
            "unitCode": "SQF"
          },
          "price": data.price,
          "priceCurrency": "CAD",
          "image": data.images || [],
          "offers": {
            "@type": "Offer",
            "price": data.price,
            "priceCurrency": "CAD",
            "availability": "https://schema.org/InStock"
          }
        };

      case 'breadcrumb':
        return {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": data.items.map((item, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": item.name,
            "item": item.url
          }))
        };

      default:
        return null;
    }
  };

  const structuredData = getStructuredData();
  
  if (!structuredData) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData)
      }}
    />
  );
} 
'use client';

import Image from 'next/image';
import { useTrackAction } from '@/hooks/useTrackAction';

export default function PropertyCard({ property }) {
  const trackAction = useTrackAction();
  
  const handleViewDetails = () => {
    // 跟踪用户查看房产详情的行为
    trackAction(
      'property_view', 
      `查看房产: ${property.title}`,
      { property_id: property.id, property_price: property.price }
    );
    
    // 导航到详情页面
    // ...
  };
  
  const handleContactAgent = () => {
    // 跟踪用户联系经纪人的行为
    trackAction(
      'contact_agent',
      `联系经纪人关于房产: ${property.title}`,
      { property_id: property.id, property_price: property.price }
    );
    
    // 打开联系表单
    // ...
  };
  
  return (
    <div className="property-card">
      <div className="property-image">
        <Image
          src={property.image || '/images/placeholder.jpg'}
          alt={property.title}
          width={300}
          height={200}
          layout="responsive"
        />
      </div>
      
      <h3>{property.title}</h3>
      <p>{property.location}</p>
      <p className="price">{property.price}</p>
      
      <button 
        onClick={handleViewDetails}
        data-track="true"
        data-track-type="property_view"
        data-track-id={`property-${property.id}`}
        data-track-desc={`查看房产: ${property.title}`}
      >
        查看详情
      </button>
      
      <button 
        onClick={handleContactAgent}
        data-track="true"
        data-track-type="contact_agent"
        data-track-id={`contact-${property.id}`}
        data-track-desc={`联系经纪人关于房产: ${property.title}`}
      >
        联系经纪人
      </button>
    </div>
  );
} 
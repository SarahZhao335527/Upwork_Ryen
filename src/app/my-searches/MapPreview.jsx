'use client';

import { useLoadScript, GoogleMap, Polygon } from '@react-google-maps/api';
import { useMemo } from 'react';

const libraries = ['places'];

const MapPreview = ({ searchData }) => {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const { mapCenter, polygon, zoom } = useMemo(() => {
    if (!searchData) return { mapCenter: null, polygon: null, zoom: 10 };
    
    try {
      const data = typeof searchData === 'string' ? JSON.parse(searchData) : searchData;
      
      let center = data.mapCenter;
      let calculatedZoom = data.mapZoom || 11;
      
      // 如果有多边形数据，计算最佳视图
      if (data.polygon && data.polygon.length > 0) {
        // 计算多边形的边界
        const lats = data.polygon.map(point => point.lat);
        const lngs = data.polygon.map(point => point.lng);
        
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        
        // 计算中心点
        center = {
          lat: (minLat + maxLat) / 2,
          lng: (minLng + maxLng) / 2
        };
        
        // 根据边界范围自动调整缩放级别
        const latDiff = maxLat - minLat;
        const lngDiff = maxLng - minLng;
        const maxDiff = Math.max(latDiff, lngDiff);
        
        // 根据边界大小自动计算缩放级别
        if (maxDiff > 0.5) calculatedZoom = 9;
        else if (maxDiff > 0.2) calculatedZoom = 10;
        else if (maxDiff > 0.1) calculatedZoom = 11;
        else if (maxDiff > 0.05) calculatedZoom = 12;
        else if (maxDiff > 0.02) calculatedZoom = 13;
        else calculatedZoom = 14;
      }
      
      return {
        mapCenter: center || { lat: 45.4215, lng: -75.6972 },
        polygon: data.polygon || [],
        zoom: calculatedZoom
      };
    } catch (e) {
      console.error('Error parsing search data:', e);
      return { 
        mapCenter: { lat: 45.4215, lng: -75.6972 }, 
        polygon: [], 
        zoom: 10 
      };
    }
  }, [searchData]);

  const mapOptions = {
    disableDefaultUI: true,
    zoomControl: false,
    scrollwheel: false,
    disableDoubleClickZoom: true,
    draggable: false,
    styles: [
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "off" }]
      },
      {
        featureType: "transit",
        elementType: "labels",
        stylers: [{ visibility: "off" }]
      }
    ]
  };

  if (loadError) {
    return (
      <div className="d-flex align-items-center justify-content-center h-100 bg-light">
        <span className="text-muted">地图加载失败</span>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="d-flex align-items-center justify-content-center h-100 bg-light">
        <div className="spinner-border spinner-border-sm text-primary" role="status">
          <span className="visually-hidden">加载中...</span>
        </div>
        <span className="text-muted ms-2">加载地图中...</span>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', width: '100%', borderRadius: '8px 8px 0 0', overflow: 'hidden' }}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={mapCenter}
        zoom={zoom}
        options={mapOptions}
      >
        {polygon && polygon.length > 0 && (
          <Polygon
            paths={polygon}
            options={{
              fillColor: '#AABFCB',
              fillOpacity: 0.25,
              strokeColor: '#9AAFB9',
              strokeOpacity: 0.9,
              strokeWeight: 3,
              clickable: false,
              editable: false,
              zIndex: 1,
            }}
          />
        )}
        
        {/* 添加多边形顶点标记 */}
        {polygon && polygon.length > 0 && polygon.map((point, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '6px',
              height: '6px',
              backgroundColor: '#AABFCB',
              borderRadius: '50%',
              border: '2px solid white',
              boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              transform: 'translate(-50%, -50%)',
              zIndex: 2,
              pointerEvents: 'none'
            }}
          />
        ))}
      </GoogleMap>
    </div>
  );
};

export default MapPreview;
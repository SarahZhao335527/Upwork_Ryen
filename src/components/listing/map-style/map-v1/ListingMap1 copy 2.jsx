'use client'
import { useEffect, useState } from 'react'
import { GoogleMap, Marker, InfoWindow, useLoadScript } from '@react-google-maps/api'
import 'leaflet/dist/leaflet.css'
import { GOOGLE_MAPS_LIBRARIES } from '@/constants/googleMaps'

export default function ListingMap1() {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const [mapCenter, setMapCenter] = useState([45.4215, -75.6972]); // Ottawa coordinates
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await fetch('/api/schools');
        const data = await response.json();
        
        if (Array.isArray(data)) {
          setSchools(data);
        } else {
          console.error('学校数据格式不正确:', data);
        }
      } catch (error) {
        console.error('获取学校数据失败:', error);
      }
    };

    fetchSchools();
  }, []);

  if (loadError) return <div>地图加载错误</div>;
  if (!isLoaded) return <div>加载中...</div>;

  return (
    <GoogleMap
      center={mapCenter}
      zoom={6}
      mapContainerStyle={{ height: '100%', width: '100%', minHeight: '600px' }}
    >
      {schools.map((school) => (
        <Marker
          key={school.id}
          position={{ lat: parseFloat(school.lat), lng: parseFloat(school.lng) }}
          onClick={() => setSelectedSchool(school)}
        />
      ))}

      {selectedSchool && (
        <InfoWindow
          position={{ lat: parseFloat(selectedSchool.lat), lng: parseFloat(selectedSchool.lng) }}
          onCloseClick={() => setSelectedSchool(null)}
        >
          <div>
            <h3>{selectedSchool.name}</h3>
            <p>Board: {selectedSchool.board}</p>
            <p>Category: {selectedSchool.category}</p>
            <p>Type: {selectedSchool.type}</p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  )
} 
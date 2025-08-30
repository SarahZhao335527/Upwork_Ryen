"use client"

import {GoogleMap, Marker, useLoadScript} from "@react-google-maps/api";
import {useMemo} from "react";
import { useTranslations } from 'next-intl';

const normalIcon = "https://maps.google.com/mapfiles/ms/icons/blue-dot.png";

export default ({title, longitude, latitude}) => {
  const t = useTranslations('common');
  const {isLoaded: isLoaded, loadError} = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  });

  const center = useMemo(() => ({lat: parseFloat(latitude), lng: parseFloat(longitude)}), []);

  if(loadError) {
    return <div className="text-center pt50">{t('Map loading error')}</div>;
  }
  
  if(!isLoaded) {
    return <div className="text-center pt50">{t('Loading')}</div>;
  }

  return (
    <div className="map-container">
    <GoogleMap
        mapContainerClassName="map-content"
      mapContainerStyle={{width:'100%',height:'300px'}}
      center={center}
      zoom={14}
    >
      <Marker position={center} icon={normalIcon} title={title} />
    </GoogleMap>
    </div>
  )
}
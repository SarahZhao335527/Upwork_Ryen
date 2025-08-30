'use client'
import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import Image from 'next/image'

// 修复 Leaflet 图标路径问题
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/images/marker/marker.png',
  iconUrl: '/images/marker/marker.png',
  shadowUrl: '/images/marker/marker-shadow.png',
})

export default function ListingMap1({ properties }) {
  const [mapCenter, setMapCenter] = useState([59.3293, 18.0686]) // Stockholm coordinates

  useEffect(() => {
    if (properties && properties.length > 0) {
      // 计算所有房产的中心点
      const center = properties.reduce(
        (acc, property) => ({
          lat: acc.lat + parseFloat(property.lat || 0),
          lng: acc.lng + parseFloat(property.long || 0)
        }),
        { lat: 0, lng: 0 }
      )

      center.lat /= properties.length
      center.lng /= properties.length

      if (!isNaN(center.lat) && !isNaN(center.lng)) {
        setMapCenter([center.lat, center.lng])
      }
    }
  }, [properties])

  return (
    <MapContainer
      center={mapCenter}
      zoom={6}
      style={{ height: '100%', width: '100%', minHeight: '600px' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {properties?.map((property) => (
        property.lat && property.long && (
          <Marker
            key={property.id}
            position={[parseFloat(property.lat), parseFloat(property.long)]}
          >
            <Popup>
              <div className="max-w-xs">
                <div className="relative h-32 mb-2">
                  <Image
                    src={property.image || '/images/listings/default.jpg'}
                    alt={property.title}
                    fill
                    className="object-cover rounded-t"
                  />
                </div>
                <div className="p-2">
                  <h3 className="font-semibold text-lg mb-1">
                    {property.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-2">
                    {property.location}
                  </p>
                  <div className="flex justify-between text-sm">
                    <div className="flex gap-2">
                      <span>{property.bed} bed</span>
                      <span>•</span>
                      <span>{property.bath} bath</span>
                      <span>•</span>
                      <span>{property.size} sqft</span>
                    </div>
                  </div>
                  <div className="mt-2 font-semibold text-lg">
                    ${property.price?.toLocaleString()}
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        )
      ))}
    </MapContainer>
  )
} 
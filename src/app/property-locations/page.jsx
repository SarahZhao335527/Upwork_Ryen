'use client'
import { useEffect, useState } from 'react'

export default function PropertyLocations() {
  const [properties, setProperties] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true)
        // 使用 API 路由来获取数据
        const response = await fetch('/api/property-locations')
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        const data = await response.json()
        setProperties(data)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  if (isLoading) return <div>加载中...</div>
  if (error) return <div>错误: {error}</div>

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">PropertyLocation 数据</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">ID</th>
              <th className="px-4 py-2 border">Property ID</th>
              <th className="px-4 py-2 border">Address</th>
              <th className="px-4 py-2 border">City</th>
              <th className="px-4 py-2 border">State</th>
              <th className="px-4 py-2 border">Zip Code</th>
              <th className="px-4 py-2 border">Latitude</th>
              <th className="px-4 py-2 border">Longitude</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((property) => (
              <tr key={property.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border">{property.id}</td>
                <td className="px-4 py-2 border">{property.property_id}</td>
                <td className="px-4 py-2 border">{property.address}</td>
                <td className="px-4 py-2 border">{property.city}</td>
                <td className="px-4 py-2 border">{property.state}</td>
                <td className="px-4 py-2 border">{property.zip_code}</td>
                <td className="px-4 py-2 border">{property.latitude}</td>
                <td className="px-4 py-2 border">{property.longitude}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
} 
"use client";

import { useState, useEffect } from 'react';

export default function ShowDatabase() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 使用内置的 fetch 代替 axios
        const response = await fetch('/api/properties');
        const data = await response.json();
        setProperties(data);
        setLoading(false);
      } catch (err) {
        console.error('获取数据时出错:', err);
        setError('获取数据时出错，请查看控制台了解详情。');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="container mx-auto p-4"><p>加载中...</p></div>;
  if (error) return <div className="container mx-auto p-4"><p className="text-red-500">{error}</p></div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">PropertyLocation 表数据</h1>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border-b">序号</th>
              <th className="py-2 px-4 border-b">ListingKey</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((property, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                <td className="py-2 px-4 border-b text-center">{index + 1}</td>
                <td className="py-2 px-4 border-b">{property.ListingKey}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {properties.length === 0 && (
        <p className="mt-4">没有找到数据。</p>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useAuth } from '@clerk/nextjs';

export default function TestSaveSearch() {
  const { isSignedIn, user } = useAuth();
  const [searchName, setSearchName] = useState('测试搜索');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testSaveSearch = async () => {
    if (!isSignedIn) {
      setResult('❌ 请先登录');
      return;
    }

    setLoading(true);
    try {
      const searchData = {
        polygon: [
          { lat: 45.4215, lng: -75.6972 },
          { lat: 45.4215, lng: -75.6872 },
          { lat: 45.4115, lng: -75.6872 },
          { lat: 45.4115, lng: -75.6972 }
        ],
        mapCenter: { lat: 45.4215, lng: -75.6972 },
        mapZoom: 12,
        filteredCount: 25,
        timestamp: new Date().toISOString(),
        filters: {
          search: 'Ottawa',
          propertyTab: 'forSale',
          timeFilter: { period: 'all' },
          propertyType: { type: 'Residential Freehold', subTypes: ['Detached'] },
          priceRange: { min: 0, max: 500000 },
          moreFilters: {
            bedrooms: '3+',
            bathrooms: '2+',
            garageParking: [],
            basement: []
          }
        }
      };

      const response = await fetch('/api/user-searches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: searchName,
          searchData: searchData,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(`✅ 搜索保存成功！搜索ID: ${data.searchId}`);
      } else {
        setResult(`❌ 保存失败: ${data.error} - ${data.message || ''}`);
      }
    } catch (error) {
      setResult(`❌ 请求失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testGetSearches = async () => {
    if (!isSignedIn) {
      setResult('❌ 请先登录');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/user-searches');
      const data = await response.json();
      
      if (data.success) {
        setResult(`✅ 获取成功！找到 ${data.searches.length} 个搜索`);
        console.log('搜索列表:', data.searches);
      } else {
        setResult(`❌ 获取失败: ${data.error}`);
      }
    } catch (error) {
      setResult(`❌ 请求失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>测试保存搜索功能</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>用户状态</h3>
        <p>登录状态: {isSignedIn ? '✅ 已登录' : '❌ 未登录'}</p>
        {isSignedIn && user && (
          <p>用户ID: {user.id}</p>
        )}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>测试保存搜索</h3>
        <input
          type="text"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          placeholder="搜索名称"
          style={{ marginRight: '10px', padding: '8px' }}
        />
        <button 
          onClick={testSaveSearch}
          disabled={loading}
          style={{ padding: '8px 16px', marginRight: '10px' }}
        >
          {loading ? '保存中...' : '保存搜索'}
        </button>
        <button 
          onClick={testGetSearches}
          disabled={loading}
          style={{ padding: '8px 16px' }}
        >
          {loading ? '获取中...' : '获取搜索列表'}
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>测试结果</h3>
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#f5f5f5', 
          borderRadius: '4px',
          whiteSpace: 'pre-wrap'
        }}>
          {result || '暂无结果'}
        </div>
      </div>

      <div>
        <h3>使用说明</h3>
        <ol>
          <li>确保已登录Clerk账户</li>
          <li>输入搜索名称</li>
          <li>点击"保存搜索"测试保存功能</li>
          <li>点击"获取搜索列表"查看已保存的搜索</li>
          <li>检查控制台查看详细数据</li>
        </ol>
      </div>
    </div>
  );
} 
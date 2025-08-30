'use client'

import React, { useState, useEffect, useRef } from 'react';
import { useLoadScript, GoogleMap, Marker, InfoWindow, Polygon } from '@react-google-maps/api';
import styles from './SchoolMap.module.css';
import { parseKML } from './kmlParser'; // 我们将创建这个工具函数

const libraries = ['places'];

const mapContainerStyle = {
  width: '100%',
  height: '100vh',
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
};

// 多边形样式
const polygonOptions = {
  fillColor: '#2196F3',
  fillOpacity: 0.3,
  strokeColor: '#2196F3',
  strokeOpacity: 0.8,
  strokeWeight: 2,
};

export default function SchoolMapPage() {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [showSchools, setShowSchools] = useState(true);
  const [showKmlLayer, setShowKmlLayer] = useState(true);
  const [selectedKmlFile, setSelectedKmlFile] = useState('144_ _k_7.kml');
  const [kmlFiles, setKmlFiles] = useState([]);
  const [polygons, setPolygons] = useState([]);
  const [filters, setFilters] = useState({
    elementary: true,
    secondary: true,
    public: true,
    catholic: true,
    minScore: 7,
  });
  const [center, setCenter] = useState({ lat: 45.4215, lng: -75.6972 }); // Ottawa
  const [zoom, setZoom] = useState(12);
  const [showFilters, setShowFilters] = useState(false);
  
  const mapRef = useRef();
  const onMapLoad = React.useCallback((map) => {
    mapRef.current = map;
    console.log("地图已加载");
  }, []);

  // 获取KML文件列表
  useEffect(() => {
    const fetchKmlFiles = async () => {
      try {
        const response = await fetch('/api/kml-files');
        if (response.ok) {
          const data = await response.json();
          setKmlFiles(data.files);
          console.log("KML文件列表:", data.files);
        } else {
          console.error("获取KML文件列表失败");
        }
      } catch (error) {
        console.error("获取KML文件列表错误:", error);
      }
    };
    
    fetchKmlFiles();
  }, []);

  // 加载并解析KML文件
  useEffect(() => {
    if (!selectedKmlFile || !isLoaded) return;

    const loadKmlFile = async () => {
      try {
        console.log("加载KML文件:", selectedKmlFile);
        const response = await fetch(`/api/kml-content?file=${selectedKmlFile}`);
        
        if (response.ok) {
          const kmlContent = await response.text();
          console.log("KML内容长度:", kmlContent.length);
          
          // 解析KML内容
          const parsedPolygons = parseKML(kmlContent);
          console.log("解析的多边形:", parsedPolygons);
          
          setPolygons(parsedPolygons);
        } else {
          console.error("获取KML内容失败");
          setPolygons([]);
        }
      } catch (error) {
        console.error("加载KML文件错误:", error);
        setPolygons([]);
      }
    };

    loadKmlFile();
  }, [selectedKmlFile, isLoaded]);

  // 获取学校数据
  useEffect(() => {
    if (isLoaded) {
      console.log("Google Maps 已加载，开始获取学校数据");
      fetchSchools();
    }
  }, [isLoaded]);

  const fetchSchools = async () => {
    try {
      // 这里应该是从您的API获取学校数据
      // 示例数据结构
      const mockSchools = [
        {
          id: 1,
          name: "Ottawa Elementary School",
          position: { lat: 45.4215, lng: -75.6972 },
          type: "elementary",
          board: "public",
          score: 8.5,
        },
        {
          id: 2,
          name: "Ottawa Secondary School",
          position: { lat: 45.4315, lng: -75.7072 },
          type: "secondary",
          board: "public",
          score: 7.8,
        },
        {
          id: 3,
          name: "St. Mary Catholic School",
          position: { lat: 45.4115, lng: -75.6872 },
          type: "elementary",
          board: "catholic",
          score: 6.9,
        },
        // 添加更多学校以便测试
        {
          id: 4,
          name: "Ottawa West High School",
          position: { lat: 45.4115, lng: -75.7172 },
          type: "secondary",
          board: "public",
          score: 8.2,
        },
        {
          id: 5,
          name: "St. Joseph Elementary",
          position: { lat: 45.4315, lng: -75.6772 },
          type: "elementary",
          board: "catholic",
          score: 7.5,
        },
      ];
      
      console.log("加载学校数据:", mockSchools);
      setSchools(mockSchools);
    } catch (error) {
      console.error("Failed to fetch schools:", error);
    }
  };

  // 过滤学校
  const filteredSchools = schools.filter(school => {
    if (!showSchools) return false;
    
    const typeMatch = 
      (filters.elementary && school.type === "elementary") || 
      (filters.secondary && school.type === "secondary");
    
    const boardMatch = 
      (filters.public && school.board === "public") || 
      (filters.catholic && school.board === "catholic");
    
    const scoreMatch = school.score >= filters.minScore;
    
    return typeMatch && boardMatch && scoreMatch;
  });

  // 添加调试信息
  useEffect(() => {
    console.log("过滤后的学校:", filteredSchools);
  }, [filteredSchools]);

  // 切换过滤器面板
  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  // 切换学校显示
  const toggleShowSchools = () => {
    setShowSchools(!showSchools);
  };

  // 切换KML图层显示
  const toggleKmlLayer = () => {
    setShowKmlLayer(!showKmlLayer);
  };

  // 更新过滤器
  const handleFilterChange = (filterName) => {
    setFilters({
      ...filters,
      [filterName]: !filters[filterName],
    });
  };

  // 更新最低分数
  const handleScoreChange = (value) => {
    setFilters({
      ...filters,
      minScore: value,
    });
  };

  // 处理KML文件选择
  const handleKmlFileChange = (e) => {
    setSelectedKmlFile(e.target.value);
  };

  if (loadError) return <div>Error loading maps: {loadError.message}</div>;
  if (!isLoaded) return <div>Loading Maps...</div>;

  return (
    <div className={styles.mapContainer}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        zoom={zoom}
        center={center}
        options={options}
        onLoad={onMapLoad}
      >
        {/* 显示解析的多边形 */}
        {showKmlLayer && polygons.map((polygon, index) => (
          <Polygon
            key={`polygon-${index}`}
            paths={polygon.paths}
            options={{
              ...polygonOptions,
              fillColor: polygon.color || polygonOptions.fillColor,
              strokeColor: polygon.color || polygonOptions.strokeColor,
            }}
          />
        ))}

        {/* 学校标记 */}
        {filteredSchools.map(school => (
          <Marker
            key={school.id}
            position={school.position}
            icon={school.type === "elementary" 
              ? {
                  url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
                  scaledSize: new window.google.maps.Size(32, 32)
                } 
              : {
                  url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
                  scaledSize: new window.google.maps.Size(32, 32)
                }
            }
            onClick={() => {
              console.log("点击学校:", school);
              setSelectedSchool(school);
            }}
          />
        ))}

        {/* 学校信息窗口 */}
        {selectedSchool && (
          <InfoWindow
            position={selectedSchool.position}
            onCloseClick={() => {
              setSelectedSchool(null);
            }}
          >
            <div className={styles.infoWindow}>
              <h3>{selectedSchool.name}</h3>
              <p>Type: {selectedSchool.type}</p>
              <p>Board: {selectedSchool.board}</p>
              <p>Score: {selectedSchool.score}</p>
            </div>
          </InfoWindow>
        )}

        {/* 过滤器控制面板 */}
        <div className={styles.controls}>
          <div className={styles.controlPanel}>
            <div className={styles.toggleContainer}>
              <span>Show Schools</span>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={showSchools}
                  onChange={toggleShowSchools}
                />
                <span className={`${styles.slider} ${styles.round}`}></span>
              </label>
            </div>
            
            <div className={styles.toggleContainer}>
              <span>Show School Boundaries</span>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={showKmlLayer}
                  onChange={toggleKmlLayer}
                />
                <span className={`${styles.slider} ${styles.round}`}></span>
              </label>
            </div>
            
            {/* KML文件选择器 */}
            {kmlFiles.length > 0 && (
              <div className={styles.kmlSelector}>
                <label htmlFor="kmlFile">School Boundary:</label>
                <select 
                  id="kmlFile" 
                  value={selectedKmlFile}
                  onChange={handleKmlFileChange}
                  className={styles.kmlSelect}
                >
                  {kmlFiles.map((file, index) => (
                    <option key={index} value={file}>
                      {file.replace('.kml', '')}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <button 
              className={styles.filterButton}
              onClick={toggleFilters}
            >
              School Settings
            </button>
            
            {showFilters && (
              <div className={styles.filterPanel}>
                <h3>School Settings</h3>
                
                <div className={styles.filterSection}>
                  <div className={styles.filterItem}>
                    <input
                      type="checkbox"
                      id="elementary"
                      checked={filters.elementary}
                      onChange={() => handleFilterChange('elementary')}
                    />
                    <label htmlFor="elementary">Elementary</label>
                  </div>
                  
                  <div className={styles.filterItem}>
                    <input
                      type="checkbox"
                      id="secondary"
                      checked={filters.secondary}
                      onChange={() => handleFilterChange('secondary')}
                    />
                    <label htmlFor="secondary">Secondary</label>
                  </div>
                </div>
                
                <div className={styles.filterSection}>
                  <div className={styles.filterItem}>
                    <input
                      type="checkbox"
                      id="public"
                      checked={filters.public}
                      onChange={() => handleFilterChange('public')}
                    />
                    <label htmlFor="public">Public</label>
                  </div>
                  
                  <div className={styles.filterItem}>
                    <input
                      type="checkbox"
                      id="catholic"
                      checked={filters.catholic}
                      onChange={() => handleFilterChange('catholic')}
                    />
                    <label htmlFor="catholic">Catholic</label>
                  </div>
                </div>
                
                <div className={styles.filterSection}>
                  <div className={styles.filterItem}>
                    <label htmlFor="minScore">Only show score &gt;= {filters.minScore}</label>
                    <input
                      type="range"
                      id="minScore"
                      min="0"
                      max="10"
                      step="1"
                      value={filters.minScore}
                      onChange={(e) => handleScoreChange(parseInt(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </GoogleMap>
      
      {/* 调试信息 */}
      <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'white', padding: 10, borderRadius: 5, zIndex: 1000 }}>
        <p>学校总数: {schools.length}</p>
        <p>过滤后学校数: {filteredSchools.length}</p>
        <p>当前KML文件: {selectedKmlFile}</p>
        <p>多边形数量: {polygons.length}</p>
      </div>
    </div>
  );
}

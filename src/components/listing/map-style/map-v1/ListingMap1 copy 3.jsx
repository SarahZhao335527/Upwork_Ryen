"use client";
import {
  GoogleMap,
  Marker,
  MarkerClusterer,
  useLoadScript,
  InfoWindow,
  DrawingManager,
  Polygon,
} from "@react-google-maps/api";
import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { GOOGLE_MAPS_LIBRARIES } from '@/constants/googleMaps';

import defaultListings from "@/data/listings";
import Image from "next/image";
import Link from "next/link";
import MultiSelectDropdown from "@/components/common/MultiSelectDropdown";
import { parseKML } from "@/utils/kmlParser";

// 将 libraries 定义为组件外的常量，避免每次渲染时重新创建
const libraries = ['places', 'drawing', 'geometry'];

const option = {
  zoomControl: true,
  disableDefaultUI: true,
  styles: [
    {
      featureType: "all",
      elementType: "geometry.fill",
      stylers: [
        {
          weight: "2.00",
        },
      ],
    },
    {
      featureType: "all",
      elementType: "geometry.stroke",
      stylers: [
        {
          color: "#9c9c9c",
        },
      ],
    },
    {
      featureType: "all",
      elementType: "labels.text",
      stylers: [
        {
          visibility: "on",
        },
      ],
    },
    {
      featureType: "landscape",
      elementType: "all",
      stylers: [
        {
          color: "#f2f2f2",
        },
      ],
    },
    {
      featureType: "landscape",
      elementType: "geometry.fill",
      stylers: [
        {
          color: "#ffffff",
        },
      ],
    },
    {
      featureType: "landscape.man_made",
      elementType: "geometry.fill",
      stylers: [
        {
          color: "#ffffff",
        },
      ],
    },
    {
      featureType: "poi",
      elementType: "all",
      stylers: [
        {
          visibility: "off",
        },
      ],
    },
    {
      featureType: "road",
      elementType: "all",
      stylers: [
        {
          saturation: -100,
        },
        {
          lightness: 45,
        },
      ],
    },
    {
      featureType: "road",
      elementType: "geometry.fill",
      stylers: [
        {
          color: "#eeeeee",
        },
      ],
    },
    {
      featureType: "road",
      elementType: "labels.text.fill",
      stylers: [
        {
          color: "#7b7b7b",
        },
      ],
    },
    {
      featureType: "road",
      elementType: "labels.text.stroke",
      stylers: [
        {
          color: "#ffffff",
        },
      ],
    },
    {
      featureType: "road.highway",
      elementType: "all",
      stylers: [
        {
          visibility: "simplified",
        },
      ],
    },
    {
      featureType: "road.arterial",
      elementType: "labels.icon",
      stylers: [
        {
          visibility: "off",
        },
      ],
    },
    {
      featureType: "transit",
      elementType: "all",
      stylers: [
        {
          visibility: "off",
        },
      ],
    },
    {
      featureType: "water",
      elementType: "all",
      stylers: [
        {
          color: "#46bcec",
        },
        {
          visibility: "on",
        },
      ],
    },
    {
      featureType: "water",
      elementType: "geometry.fill",
      stylers: [
        {
          color: "#c8d7d4",
        },
      ],
    },
    {
      featureType: "water",
      elementType: "labels.text.fill",
      stylers: [
        {
          color: "#070707",
        },
      ],
    },
    {
      featureType: "water",
      elementType: "labels.text.stroke",
      stylers: [
        {
          color: "#ffffff",
        },
      ],
    },
  ],
  scrollwheel: true,
};

const containerStyle = {
  width: "100%",
  height: "100%",
};

export default function ListingMap1({ listingsData }) {
  // 使用传入的数据，如果没有则使用默认数据
  const listings = listingsData || defaultListings;
  
  const [getLocation, setLocation] = useState(null);
  const [drawingMode, setDrawingMode] = useState(null);
  const [drawnPolygon, setDrawnPolygon] = useState(null);
  const [filteredListings, setFilteredListings] = useState([]);
  const [isFiltering, setIsFiltering] = useState(false);
  
  // 学区相关状态
  const [kmlFiles, setKmlFiles] = useState([]);
  const [selectedKmlFiles, setSelectedKmlFiles] = useState([]);
  const [showSchoolDistrict, setShowSchoolDistrict] = useState(false);
  const [schoolDistrictPolygons, setSchoolDistrictPolygons] = useState([]);
  const [pendingKmlFiles, setPendingKmlFiles] = useState([]);
  const [isLoadingKml, setIsLoadingKml] = useState(false);
  
  // 引用 Google Map 实例
  const mapRef = useRef(null);
  // 引用 DrawingManager 实例
  const drawingManagerRef = useRef(null);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });
  
  // 获取学区文件列表
  useEffect(() => {
    const fetchKmlFiles = async () => {
      try {
        console.log('正在获取学区文件列表...');
        const response = await fetch('/api/school-districts');
        const data = await response.json();
        console.log('获取到的学区文件列表:', data);
        
        if (data.files && Array.isArray(data.files)) {
          setKmlFiles(data.files);
        } else {
          console.error('学区文件列表格式不正确:', data);
        }
      } catch (error) {
        console.error('获取学区文件列表失败:', error);
      }
    };
    
    fetchKmlFiles();
  }, []);
  
  // 处理选择学区文件变化
  const handleKmlFilesChange = (files) => {
    setPendingKmlFiles(files);
  };
  
  // 确认显示学区边界
  const handleConfirmShowDistricts = async () => {
    if (!showSchoolDistrict) {
      setShowSchoolDistrict(true);
    }
    
    setIsLoadingKml(true);
    setSelectedKmlFiles(pendingKmlFiles);
    
    try {
      const polygons = [];
      
      for (const fileName of pendingKmlFiles) {
        try {
          console.log(`正在获取 KML 内容: ${fileName}`);
          const response = await fetch(`/api/kml-content?file=${fileName}`);
          
          if (!response.ok) {
            console.error(`获取 KML 内容失败: ${fileName}`, response.status);
            const errorData = await response.json();
            console.error('错误详情:', errorData);
            continue;
          }
          
          const kmlContent = await response.text();
          console.log(`成功获取 KML 内容: ${fileName}, 长度: ${kmlContent.length}`);
          
          if (!kmlContent || kmlContent.trim() === '') {
            console.error(`KML 内容为空: ${fileName}`);
            continue;
          }
          
          const parsedPolygons = parseKML(kmlContent);
          console.log(`解析 KML 结果: ${parsedPolygons.length} 个多边形`);
          
          if (parsedPolygons.length > 0) {
            polygons.push(...parsedPolygons);
          }
        } catch (error) {
          console.error(`处理 KML 文件出错: ${fileName}`, error);
        }
      }
      
      console.log(`总共解析出 ${polygons.length} 个多边形`);
      setSchoolDistrictPolygons(polygons);
    } catch (error) {
      console.error('加载 KML 文件失败:', error);
    } finally {
      setIsLoadingKml(false);
    }
  };
  
  // 清除学区边界
  const handleClearDistricts = () => {
    setSchoolDistrictPolygons([]);
    setSelectedKmlFiles([]);
    setPendingKmlFiles([]);
  };
  
  // 根据数据动态计算中心点
  const center = useMemo(() => {
    // Ottawa 的经纬度
    const ottawaCoordinates = { lat: 45.4215, lng: -75.6972 };
    
    // 如果没有有效的房源数据，返回 Ottawa 的坐标
    if (!listings || listings.length === 0) {
      return ottawaCoordinates;
    }
    
    // 过滤出有有效坐标的房源
    const validListings = listings.filter(
      (item) => item.lat && item.long && !isNaN(Number(item.lat)) && !isNaN(Number(item.long))
    );
    
    // 如果没有有效坐标的房源，返回 Ottawa 的坐标
    if (validListings.length === 0) {
      return ottawaCoordinates;
    }
    
    // 计算所有有效坐标的平均值
    const sumLat = validListings.reduce(
      (sum, item) => sum + Number(item.lat),
      0
    );
    const sumLng = validListings.reduce(
      (sum, item) => sum + Number(item.long),
      0
    );
    
    return {
      lat: sumLat / validListings.length,
      lng: sumLng / validListings.length,
    };
  }, [listings]);
  
  // 处理点击多边形
  const handlePolygonClick = (polygon) => {
    console.log('点击了多边形:', polygon);
    // 可以在这里添加点击多边形的处理逻辑
  };
  
  // 处理点击标记
  const locationHandler = (marker) => {
    setLocation(marker);
  };
  
  // 关闭信息窗口
  const closeCardHandler = () => {
    setLocation(null);
  };
  
  // 处理地图加载完成
  const handleMapLoad = (map) => {
    mapRef.current = map;
  };
  
  // 处理绘图管理器加载完成
  const handleDrawingManagerLoad = (drawingManager) => {
    drawingManagerRef.current = drawingManager;
  };
  
  // 处理多边形绘制完成
  const handlePolygonComplete = (polygon) => {
    // 保存绘制的多边形
    setDrawnPolygon(polygon);
    // 关闭绘图模式
    setDrawingMode(null);
    
    // 获取多边形路径
    const path = polygon.getPath().getArray();
    const polygonPath = path.map(point => ({
      lat: point.lat(),
      lng: point.lng()
    }));
    
    // 过滤在多边形内的房源
    const inPolygon = listings.filter(listing => {
      if (!listing.lat || !listing.long) return false;
      
      const point = { lat: Number(listing.lat), lng: Number(listing.long) };
      return isPointInPolygon(point, polygonPath);
    });
    
    setFilteredListings(inPolygon);
    setIsFiltering(true);
  };
  
  // 显示的房源列表 - 如果正在过滤，则使用过滤后的列表，否则使用所有列表
  const displayListings = isFiltering ? filteredListings : listings;

  // 添加调试功能
  const debugKmlData = async (fileName) => {
    try {
      const response = await fetch(`/api/kml-content?file=${fileName}`);
      const kmlContent = await response.text();
      console.log(`KML 内容 (${fileName}):`);
      console.log(kmlContent.substring(0, 500) + '...');
      
      const parsedPolygons = parseKML(kmlContent);
      console.log(`解析结果:`, parsedPolygons);
    } catch (error) {
      console.error('调试 KML 数据出错:', error);
    }
  };
  
  // 地图控件
  const renderControls = () => (
    <div className="map-controls" style={{
      position: 'absolute',
      top: '10px',
      left: '10px',
      zIndex: 1000,
      backgroundColor: 'white',
      padding: '15px',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
      width: '280px',
      maxWidth: '90%',
      maxHeight: '90vh',
      overflowY: 'auto'
    }}>
      <h5 style={{ marginTop: 0, marginBottom: '15px', fontSize: '16px', fontWeight: 'bold' }}>地图工具</h5>
      
      <div style={{ marginBottom: '15px' }}>
        <button 
          className="btn btn-primary w-100 mb-2"
          onClick={() => {
            if (drawingMode === 'polygon') {
              setDrawingMode(null);
              if (drawingManagerRef.current) {
                drawingManagerRef.current.setDrawingMode(null);
              }
            } else {
              setDrawingMode('polygon');
              if (drawingManagerRef.current) {
                drawingManagerRef.current.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
              }
            }
          }}
        >
          {drawingMode === 'polygon' ? '取消绘制' : '绘制边界'}
        </button>
        
        {drawnPolygon && (
          <button 
            className="btn btn-danger w-100"
            onClick={() => {
              if (drawnPolygon) {
                drawnPolygon.setMap(null);
              }
              setDrawnPolygon(null);
              setIsFiltering(false);
              setFilteredListings([]);
            }}
          >
            清除边界
          </button>
        )}
      </div>
      
      <div className="form-check form-switch mb-3">
        <input 
          className="form-check-input" 
          type="checkbox" 
          id="showSchoolDistrict"
          checked={showSchoolDistrict}
          onChange={(e) => {
            setShowSchoolDistrict(e.target.checked);
            if (!e.target.checked) {
              setSchoolDistrictPolygons([]);
            }
          }}
        />
        <label className="form-check-label" htmlFor="showSchoolDistrict">
          显示学区边界
        </label>
      </div>
      
      {showSchoolDistrict && (
        <div style={{ marginBottom: '15px' }}>
          <MultiSelectDropdown 
            label="选择学区文件"
            options={kmlFiles}
            selectedValues={pendingKmlFiles}
            onChange={handleKmlFilesChange}
          />
          
          <div className="d-flex mt-2">
            <button 
              className="btn btn-success w-100 me-2"
              onClick={handleConfirmShowDistricts}
              disabled={isLoadingKml || pendingKmlFiles.length === 0}
            >
              {isLoadingKml ? '加载中...' : '确认显示'}
            </button>
            
            {selectedKmlFiles.length > 0 && (
              <button 
                className="btn btn-outline-danger"
                onClick={handleClearDistricts}
                disabled={isLoadingKml}
              >
                清除
              </button>
            )}
          </div>
          
          {selectedKmlFiles.length > 0 && (
            <div className="mt-2 small text-muted">
              当前显示: {selectedKmlFiles.length} 个学区
            </div>
          )}
          
          {selectedKmlFiles.length > 0 && (
            <button 
              className="btn btn-sm btn-outline-secondary mt-2"
              onClick={() => debugKmlData(selectedKmlFiles[0])}
            >
              调试 KML 数据
            </button>
          )}
        </div>
      )}
    </div>
  );

  if (loadError) return <div>地图加载错误</div>;
  if (!isLoaded) return <div>加载中...</div>;

  return (
    <>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={10}
        options={option}
        onLoad={handleMapLoad}
      >
        {renderControls()}
        
        {/* 绘图管理器 */}
        <DrawingManager
          onLoad={handleDrawingManagerLoad}
          drawingMode={drawingMode === 'polygon' ? window.google.maps.drawing.OverlayType.POLYGON : null}
          options={{
            drawingControl: false,
            polygonOptions: {
              fillColor: '#2196F3',
              fillOpacity: 0.3,
              strokeColor: '#2196F3',
              strokeWeight: 2,
              clickable: false,
              editable: true,
              zIndex: 1,
            },
          }}
          onPolygonComplete={handlePolygonComplete}
        />
        
        {/* 已绘制的多边形 */}
        {drawnPolygon && (
          <Polygon
            path={drawnPolygon.getPath().getArray()}
            options={{
              fillColor: '#2196F3',
              fillOpacity: 0.3,
              strokeColor: '#2196F3',
              strokeWeight: 2,
              clickable: true,
              editable: true,
              zIndex: 1,
            }}
          />
        )}
        
        {/* 学区边界多边形 */}
        {showSchoolDistrict && schoolDistrictPolygons.map((polygon, index) => (
          <Polygon
            key={`school-district-${index}`}
            paths={polygon.paths}
            options={{
              fillColor: polygon.color || '#4CAF50',
              fillOpacity: 0.2,
              strokeColor: polygon.color || '#4CAF50',
              strokeOpacity: 0.8,
              strokeWeight: 2,
              clickable: true,
              zIndex: 1,
            }}
            onClick={() => handlePolygonClick(polygon)}
          />
        ))}
        
        {/* 房源标记 */}
        <MarkerClusterer>
          {(clusterer) => (
            <>
              {displayListings.map((marker) => {
                if (marker.lat && marker.long && !isNaN(Number(marker.lat)) && !isNaN(Number(marker.long))) {
                  return (
                    <Marker
                      key={marker.id}
                      position={{
                        lat: Number(marker.lat),
                        lng: Number(marker.long),
                      }}
                      clusterer={clusterer}
                      onClick={() => locationHandler(marker)}
                    ></Marker>
                  );
                }
                return null;
              })}
            </>
          )}
        </MarkerClusterer>
        
        {/* 信息窗口 */}
        {getLocation !== null && 
          Number(getLocation.lat) && 
          Number(getLocation.long) && (
          <InfoWindow
            position={{
              lat: Number(getLocation.lat),
              lng: Number(getLocation.long),
            }}
            onCloseClick={closeCardHandler}
          >
            <div>
              <div className="listing-style1">
                <div className="list-thumb">
                  {getLocation.image && (
                    <Image
                      width={382}
                      height={248}
                      className="w-100 h-100 cover"
                      src={getLocation.image}
                      alt="listings"
                      onError={(e) => {
                        e.target.src = "/images/listings/g1-1.jpg"; // 设置默认图片
                        console.log("图片加载错误，使用默认图片");
                      }}
                    />
                  )}
                  <div className="sale-sticker-wrap">
                    {!getLocation.forRent && (
                      <div className="list-tag fz12">
                        <span className="flaticon-electricity me-2" />
                        FEATURED
                      </div>
                    )}
                  </div>

                  <div className="list-price">
                    {getLocation.price} / <span>mo</span>
                  </div>
                </div>
                <div className="list-content">
                  <h6 className="list-title">
                    <Link href={`/single-v1/${getLocation.id}`}>
                      {getLocation.title}
                    </Link>
                  </h6>
                  <p className="list-text">{getLocation.location}</p>
                  <div className="list-meta d-flex align-items-center">
                    <a href="#">
                      <span className="flaticon-bed" /> {getLocation.bed} bed
                    </a>
                    <a href="#">
                      <span className="flaticon-shower" /> {getLocation.bath}{" "}
                      bath
                    </a>
                    <a href="#">
                      <span className="flaticon-expand" /> {getLocation.sqft} sqft
                    </a>
                  </div>
                  <hr className="mt-2 mb-2" />
                  <div className="list-meta2 d-flex justify-content-between align-items-center">
                    <span className="for-what">For {getLocation.forRent ? "Rent" : "Sale"}</span>
                    <div className="icons d-flex align-items-center">
                      <a href="#">
                        <span className="flaticon-fullscreen" />
                      </a>
                      <a href="#">
                        <span className="flaticon-new-tab" />
                      </a>
                      <a href="#">
                        <span className="flaticon-like" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
      
      {/* 过滤结果统计 */}
      {isFiltering && (
        <div 
          style={{ 
            position: 'absolute', 
            bottom: 10, 
            right: 10, 
            backgroundColor: 'white', 
            padding: '10px', 
            borderRadius: '4px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            zIndex: 1000
          }}
        >
          <p style={{ margin: 0 }}>
            显示 <strong>{filteredListings.length}</strong> 个房源 (共 {listings.length} 个)
          </p>
        </div>
      )}
    </>
  );
}

// 判断点是否在多边形内
function isPointInPolygon(point, polygon) {
  // 射线法判断点是否在多边形内
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng, yi = polygon[i].lat;
    const xj = polygon[j].lng, yj = polygon[j].lat;
    
    const intersect = ((yi > point.lat) !== (yj > point.lat))
        && (point.lng < (xj - xi) * (point.lat - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  
  return inside;
}

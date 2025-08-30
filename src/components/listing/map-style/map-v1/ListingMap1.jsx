"use client";
import dynamic from "next/dynamic";
const GoogleMap = dynamic(
  () => import("@react-google-maps/api").then((mod) => mod.GoogleMap),
  { ssr: false, loading: () => <p>Loading map...</p> }


);
import { useLoadScript } from "@react-google-maps/api";
const Marker = dynamic(
  () => import("@react-google-maps/api").then((mod) => mod.Marker),
  { ssr: false }
);

const InfoWindow = dynamic(
  () => import("@react-google-maps/api").then((mod) => mod.InfoWindow),
  { ssr: false }
);

const DrawingManager = dynamic(
  () => import("@react-google-maps/api").then((mod) => mod.DrawingManager),
  { ssr: false }
);

const Polygon = dynamic(
  () => import("@react-google-maps/api").then((mod) => mod.Polygon),
  { ssr: false }
);

const OverlayView = dynamic(
  () => import("@react-google-maps/api").then((mod) => mod.OverlayView),
  { ssr: false }
);
/*
import {
  
  Marker,
  useLoadScript,
  InfoWindow,
  DrawingManager,
  Polygon,
  OverlayView
} from "@react-google-maps/api";*/
import { useMemo, useState, useEffect, useCallback, useRef, memo } from "react";
import { GOOGLE_MAPS_LIBRARIES } from '@/constants/googleMaps';
import { useAuth, SignInButton } from "@clerk/nextjs";
import Supercluster from "supercluster";
import { useTranslations } from 'next-intl';

import Image from "next/image";
import Link from "next/link";
import MultiSelectDropdown from "@/components/common/MultiSelectDropdown";
import { parseKML } from "@/utils/kmlParser";
import SchoolNameSearch from "./SchoolNameSearch";
import SchoolNameMultiSelect from "./SchoolNameMultiSelect";
import SaveSearchModal from "@/components/common/SaveSearchModal";
import {formatPrice} from "@/utilis/price"
import {formatDays} from "@/utilis/dates"

// 使用 Google Maps 默认图标
const normalIcon = "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"; // 普通房源图标
const featuredIcon = "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"; // 特色房源图标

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
    // ... 其他样式保持不变
  ],
  scrollwheel: true,
};

const containerStyle = {
  width: "100%",
  height: "100%",
};



// 创建记忆化的 Marker 组件
const MemoizedMarker = memo(({ position, icon, onClick }) => {
  return (
    <Marker
      position={position}
      icon={icon}
      onClick={onClick}
    />
  );
});

// 自定义聚合标记组件
const ClusterMarker = memo(({ lat, lng, pointCount, pointsLength, color, onClick }) => {
  // 根据包含点的数量确定大小和颜色
  const size = Math.min(40, 26 + Math.log10(pointCount) * 8);
  const fontSize = 11 + Math.min(8, Math.log10(pointCount) * 2.5);
  
  return (
    <OverlayView
      position={{ lat, lng }}
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
    >
      <div
        data-marker="cluster"
        onClick={onClick}
        style={{
          position: 'absolute',
          transform: 'translate(-50%, -50%)',
          cursor: 'pointer',
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          backgroundColor: color,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: `${fontSize}px`,
          border: '2px solid white',
          boxShadow: '0 0 5px rgba(0, 0, 0, 0.3)',
          transition: 'transform 0.2s ease',
          zIndex: Math.floor(pointCount), // 更大的聚类有更高的 z-index
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.1)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'translate(-50%, -50%)';
        }}
      >
        {pointCount}
      </div>
    </OverlayView>
  );
});

// 创建记忆化的 Polygon 组件
const MemoizedPolygon = memo(({ paths, options }) => {
  return (
    <Polygon
      paths={paths}
      options={options}
    />
  );
});

// 创建自定义房源标记组件
const PropertyMarker = memo(({ position, properties, onClick }) => {
  // 如果没有价格数据，不显示标记
  if (!properties.price && !properties.ListPrice) {
    return null;
  }

  const price = properties.price || properties.ListPrice;
  let formattedPrice = '';
  
  if (typeof price === 'number') {
    if (price >= 1000000) {
      formattedPrice = (price / 1000000).toFixed(1) + 'M';
    } else if (price >= 1000) {
      formattedPrice = Math.round(price / 1000) + 'K';
    } else {
      formattedPrice = price.toString();
    }
  } else if (typeof price === 'string') {
    // 移除所有非数字字符（保留小数点）
    const numPrice = parseFloat(price.replace(/[^0-9.]/g, ''));
    if (!isNaN(numPrice)) {
      if (numPrice >= 1000000) {
        formattedPrice = (numPrice / 1000000).toFixed(1) + 'M';
      } else if (numPrice >= 1000) {
        formattedPrice = Math.round(numPrice / 1000) + 'K';
      } else {
        formattedPrice = numPrice.toString();
      }
    }
  }

  // 如果价格格式化失败，不显示标记
  if (!formattedPrice) {
    return null;
  }

  return (
    <OverlayView
      position={position}
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
    >
      <div
        data-marker="property"
        onClick={(e) => {
          e.stopPropagation(); // 阻止事件冒泡
          onClick && onClick();
        }}
        style={{
          position: 'absolute',
          transform: 'translate(-50%, -50%)',
          cursor: 'pointer',
          backgroundColor: '#6A5ACD',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 'bold',
          border: '1.5px solid white',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          minWidth: properties.featured ? '55px' : '45px',
          height: properties.featured ? '28px' : '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: properties.featured ? 1000 : 999,
          transition: 'transform 0.2s ease',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.1)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'translate(-50%, -50%)';
        }}
      >
        {formattedPrice}
      </div>
    </OverlayView>
  );
});

const ListingMap1 = ({ displayListings, setMapFilteredData, schoolData, externalSchoolDistrictPolygons, currentFilters }) => {
  const t = useTranslations('map');
  const tf = useTranslations('filter');

  const listings = displayListings || []
  
  // 检测数据是否还在加载中 - 基于数据量变化和时间间隔
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [lastDataUpdate, setLastDataUpdate] = useState(Date.now());
  
  // 所有的 useState 和其他 Hooks 应该放在这里
  const [getLocation, setGetLocation] = useState(null);
  const [drawingMode, setDrawingMode] = useState(null);
  const [drawnPolygon, setDrawnPolygon] = useState(null);
  const [filteredListings, setFilteredListings] = useState([]);
  const [isFiltering, setIsFiltering] = useState(false);
  const [mapBounds, setMapBounds] = useState(null);
  const [zoom, setZoom] = useState(10); // 当前地图缩放级别
  const [clusters, setClusters] = useState([]); // 聚合后的点位数据
  const [superclusterIndex, setSuperclusterIndex] = useState(null); // supercluster 索引
  
  // 学区相关状态
  const [kmlFiles, setKmlFiles] = useState([]);
  const [selectedKmlFiles, setSelectedKmlFiles] = useState([]);
  const [showSchoolDistrict, setShowSchoolDistrict] = useState(false);
  const [schoolDistrictPolygons, setSchoolDistrictPolygons] = useState(externalSchoolDistrictPolygons || []);
  const [pendingKmlFiles, setPendingKmlFiles] = useState([]);
  const [isLoadingKml, setIsLoadingKml] = useState(false);
  
  // 学校相关状态
  const [schools, setSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [showSchools, setShowSchools] = useState(true);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [schoolFilters, setSchoolFilters] = useState({
    board: [],
    category: [],
    type: [],
    top_percentage: null
  });
  const [schoolFilterOptions, setSchoolFilterOptions] = useState({
    board: [],
    category: [],
    type: []
  });
  const [isLoadingSchools, setIsLoadingSchools] = useState(false);
  const [showSchoolFilters, setShowSchoolFilters] = useState(false);
  
  // 在现有状态变量下添加新的状态
  const [schoolRelatedKmlFiles, setSchoolRelatedKmlFiles] = useState([]);
  const [isLoadingSchoolKml, setIsLoadingSchoolKml] = useState(false);
  
  // 添加新的状态变量
  const [showSchoolFilterTable, setShowSchoolFilterTable] = useState(false);
  const [schoolFilterValues, setSchoolFilterValues] = useState({});
  const [schoolColumns, setSchoolColumns] = useState([]);
  
  // 学校名称搜索相关状态 - 支持多选
  const [selectedSchoolNames, setSelectedSchoolNames] = useState([]);
  
  // 邮件相关状态
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  
  // 房源数量警告相关状态
  const [showPropertyLimitWarning, setShowPropertyLimitWarning] = useState(false);
  const [warningPropertyCount, setWarningPropertyCount] = useState(0);
  
  // 聚合房源列表相关状态
  const [showClusterListings, setShowClusterListings] = useState(false);
  const [clusterListings, setClusterListings] = useState([]);
  const [selectedClusterId, setSelectedClusterId] = useState(null);
  
  // 隐藏/显示房源状态
  const [showListings, setShowListings] = useState(true);
  
  // 区域房源提示对话框状态
  const [showAreaListingsPrompt, setShowAreaListingsPrompt] = useState(false);
  const [areaListingsCount, setAreaListingsCount] = useState(0);
  
  // 保存搜索相关状态
  const [showSaveSearchModal, setShowSaveSearchModal] = useState(false);
  const [searchData, setSearchData] = useState(null);
  
  // 绘制结果模态框状态
  const [showDrawResultsModal, setShowDrawResultsModal] = useState(false);
  const [drawResultsCount, setDrawResultsCount] = useState(0);
  
  // 浮动操作面板状态
  const [showFloatingActionPanel, setShowFloatingActionPanel] = useState(false);
  const [floatingPanelExpanded, setFloatingPanelExpanded] = useState(true);
  
  // 智能绘图辅助状态

  
  // 引用
  const mapRef = useRef(null);
  const drawingManagerRef = useRef(null);
  const signInButtonRef = useRef(null);

  const { isLoaded: isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });
  const { isLoaded: isClerkLoaded, isSignedIn } = useAuth();
  const [ loginPop, setLoginPop] = useState(false);
  
  // 检测是否为移动设备
  const [isMobile, setIsMobile] = useState(false);

  // 监听数据加载状态
  useEffect(() => {
    if (listings.length > 0) {
      setLastDataUpdate(Date.now());
      
      // 如果数据量较少（少于100条），可能还在加载中
      if (listings.length < 100) {
        setIsDataLoading(true);
      } else {
        // 数据量足够，立即认为加载完成
        setIsDataLoading(false);
      }
    } else {
      // 没有数据时，显示加载状态
      setIsDataLoading(true);
    }
  }, [listings.length]);

  // 基于时间间隔检测数据是否稳定 - 减少超时时间
  useEffect(() => {
    const timer = setTimeout(() => {
      // 如果数据量大于0，认为加载完成
      if (listings.length > 0) {
        setIsDataLoading(false);
      }
    }, 2000); // 减少到2秒
    
    return () => clearTimeout(timer);
  }, [lastDataUpdate, listings.length]);

  // 当外部传入的房源列表变化时，重置内部筛选状态
  useEffect(() => {
    // 当父组件传入新的房源列表（如学校筛选结果）时，
    // 重置地图组件内部的绘图筛选状态
    setIsFiltering(false);
    setFilteredListings([]);
    if (drawnPolygon) {
      drawnPolygon.setMap(null);
      setDrawnPolygon(null);
    }
  }, [displayListings]);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);
  
  // 监听登录状态变化，确保用户登录后能正确显示房源信息
  useEffect(() => {
    if (isSignedIn && isClerkLoaded) {
      // 用户已登录，关闭可能打开的登录弹窗并移除模糊效果
      console.log('User signed in, updating property display and removing blur effects');
      setLoginPop(false);
      
      // 只有在登录状态从未登录变为已登录时才关闭InfoWindow
      // 避免在用户点击房源标记时意外关闭弹窗
      if (getLocation && !isSignedIn) {
        setTimeout(() => {
          // 给一个短暂延迟，让用户看到状态变化
          setGetLocation(null);
        }, 100);
      }
    }
  }, [isSignedIn, isClerkLoaded]);
  
  // 地图中心位置
  const center = useMemo(() => ({ lat: 45.2634006, lng: -75.7351024 }), []); // 渥太华
  
  // 所有的 useCallback, useMemo 和 useEffect 应该放在这里
  
  // 处理地图边界变化与缩放级别变化
  const onBoundsChanged = useCallback(() => {
    if (mapRef.current) {
      const bounds = mapRef.current.getBounds();
      const zoom = mapRef.current.getZoom();
      setMapBounds(bounds);
      setZoom(zoom);
    }
  }, []);
  
  // 要显示的房源
  const visibleListingsToRender = useMemo(() => {
    return isFiltering ? filteredListings : listings;
  }, [isFiltering, filteredListings, listings]);
  
  // 使用 useMemo 过滤有效的房源
  const validListings = useMemo(() => {
    const validListingsResult = visibleListingsToRender.filter((listing) => {
      const hasValidCoords = listing.lat && 
                            listing.long && 
                            !isNaN(Number(listing.lat)) && 
                            !isNaN(Number(listing.long));
      
      if (!hasValidCoords) {
        console.warn(`Property ID ${listing.id || 'unknown'} is missing valid coordinate data`);
      }
      
      return hasValidCoords;
    });
    return validListingsResult;
  }, [visibleListingsToRender]);
  
  // 使用 useMemo 创建 GeoJSON 格式的点位数据
  const points = useMemo(() => {
    return validListings.map(listing => ({
      type: 'Feature',
      properties: {
        ...listing,
        id: listing.id,
        cluster: false
      },
      geometry: {
        type: 'Point',
        coordinates: [
          parseFloat(listing.long),
          parseFloat(listing.lat)
        ]
      }
    }));
  }, [validListings]);
  
  // 初始化 supercluster 实例
  useEffect(() => {
    const index = new Supercluster({
      radius: 60, // 聚合半径
      maxZoom: 16, // 最大缩放级别，超过该级别不再聚合
      minPoints: 2, // 最少需要多少点才形成聚合
      map: props => ({ ...props }) // 将属性映射到聚合点
    });
    
    index.load(points);
    setSuperclusterIndex(index);
  }, [points]);
  
  // 根据当前地图边界和缩放级别更新聚合
  useEffect(() => {
    if (!superclusterIndex || !mapBounds || !mapRef.current) return;
    
    const sw = mapBounds.getSouthWest();
    const ne = mapBounds.getNorthEast();
    const bbox = [
      sw.lng(), // 西边界
      sw.lat(), // 南边界
      ne.lng(), // 东边界
      ne.lat()  // 北边界
    ];
    
    // 获取当前区域内的聚合点
    const currentZoom = Math.floor(zoom);
    const clusters = superclusterIndex.getClusters(bbox, currentZoom);
    setClusters(clusters);

    // 过滤在当前区域内的房源
    const pathArray = [
      {lat:sw.lat(), lng:sw.lng()},
      {lat:ne.lat(), lng:sw.lng()},
      {lat:ne.lat(), lng:ne.lng()},
      {lat:sw.lat(), lng:ne.lng()}
    ]
    const filtered = listings.filter(listing => {
      if (!listing.lat || !listing.long) return false;
      const point = {
        lat: Number(listing.lat),
        lng: Number(listing.long)
      };
      return isPointInPolygon(point, pathArray);
    });
    
    // 绘有多边形时不更新
    !drawnPolygon && setMapFilteredData(filtered);
  }, [superclusterIndex, mapBounds, zoom]);
  
  // 添加 useEffect 以响应外部 schoolDistrictPolygons 的变化
  /*
  useEffect(() => {
    if (externalSchoolDistrictPolygons) {
      setSchoolDistrictPolygons(externalSchoolDistrictPolygons);
    }
  }, [externalSchoolDistrictPolygons]);
  */
  
  // 处理聚合点击
  const handleClusterClick = useCallback((clusterId, lat, lng, pointCount) => {
    if (!superclusterIndex || !mapRef.current) return;
    
    // 如果聚合数量≤30，显示房源列表而不是缩放
    if (pointCount <= 30) {
      // 获取聚合中的所有房源
      const leaves = superclusterIndex.getLeaves(clusterId, Infinity);
      const listings = leaves.map(leaf => leaf.properties);
      
      setClusterListings(listings);
      setShowClusterListings(true);
      setSelectedClusterId(clusterId); // 设置选中的聚合ID
      return;
    }
    
    // 获取下一级聚合的边界
    const expansionZoom = Math.min(
      superclusterIndex.getClusterExpansionZoom(clusterId),
      20 // 最大缩放级别限制
    );

    // 计算目标缩放级别，确保能显示所有点
    const targetZoom = Math.max(expansionZoom, 7);
    
    // 平滑地将地图缩放到聚合的子级
    mapRef.current.panTo({ lat, lng });
    
    // 使用动画效果设置缩放级别
    mapRef.current.setZoom(targetZoom);
  }, [superclusterIndex]);
  
  // 获取聚合颜色
  const getClusterColor = useCallback((count, clusterId) => {
    // 如果是选中的聚合，返回黄色
    if (selectedClusterId === clusterId) {
      return '#FFD700'; // 黄色
    }
    
    if (count < 10) return '#20B2AA'; // 蓝绿色 - 少于10个点
    if (count < 50) return '#20B2AA'; // 蓝绿色 - 10-49个点
    if (count < 100) return '#20B2AA'; // 蓝绿色 - 50-99个点
    return '#20B2AA'; // 蓝绿色 - 100个及以上点
  }, [selectedClusterId]);
  
  // 处理地图加载
  const handleMapLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);
  
  // 处理绘图管理器加载
  const handleDrawingManagerLoad = useCallback((drawingManager) => {
    drawingManagerRef.current = drawingManager;
  }, []);
  

  
  // 处理多边形绘制完成
  const handlePolygonComplete = useCallback((polygon) => {
    // 如果已经有一个多边形，先清除它
    if (drawnPolygon) {
      drawnPolygon.setMap(null);
    }
    
    // 直接处理多边形
    processPolygon(polygon);
  }, [drawnPolygon]);
  
  // 处理多边形（提取公共逻辑）
  const processPolygon = useCallback((polygon) => {
    setDrawnPolygon(polygon);
    setDrawingMode(null);
    
    if (drawingManagerRef.current) {
      drawingManagerRef.current.setDrawingMode(null);
    }
    
    // 检查数据是否还在加载中
    if (isDataLoading && listings.length < 100) {
      // 数据还在加载中，给用户提示
      if (window.confirm(
        tf('DataLoadingWarning', { count: listings.length })
      )) {
        // 用户选择继续
      } else {
        // 用户取消，清除多边形
        polygon.setMap(null);
        return;
      }
    }
    
    // 过滤在多边形内的房源
    const path = polygon.getPath().getArray();
    const pathArray = path.map(point => ({
      lat: point.lat(),
      lng: point.lng()
    }));
    
    const filtered = listings.filter(listing => {
      if (!listing.lat || !listing.long) return false;
      const point = {
        lat: Number(listing.lat),
        lng: Number(listing.long)
      };
      return isPointInPolygon(point, pathArray);
    });

    // 准备搜索数据以便保存（包含筛选条件）
    const searchDataForSave = {
      // 地图相关数据
      polygon: pathArray,
      mapCenter: mapRef.current ? {
        lat: mapRef.current.getCenter().lat(),
        lng: mapRef.current.getCenter().lng()
      } : null,
      mapZoom: mapRef.current ? mapRef.current.getZoom() : 10,
      filteredCount: filtered.length,
      timestamp: new Date().toISOString(),
      
      // 筛选条件数据
      filters: currentFilters ? {
        search: currentFilters.search || '',
        propertyTab: currentFilters.propertyTab || 'forSale',
        timeFilter: currentFilters.timeFilter || { period: 'all' },
        propertyType: currentFilters.propertyType || { type: '', subTypes: [] },
        priceRange: currentFilters.priceRange || { min: 0, max: 5000000 },
        moreFilters: currentFilters.moreFilters || {
          bedrooms: '',
          bathrooms: '',
          garageParking: [],
          basement: []
        }
      } : null
    };
    
    setSearchData(searchDataForSave);
    
    // 检查当前房源是否被隐藏
    if (!showListings) {
      // 如果房源被隐藏，显示提示对话框询问是否显示区域内房源
      setAreaListingsCount(filtered.length);
      setShowAreaListingsPrompt(true);
      // 暂时保存过滤结果，但不立即显示
      setFilteredListings(filtered);
    } else {
      // 如果房源正在显示，按新逻辑处理
      setFilteredListings(filtered);
      setMapFilteredData(filtered);
      setIsFiltering(true);
      
      // 显示绘制结果模态框
      setDrawResultsCount(filtered.length);
      setShowDrawResultsModal(true);
    }
  }, [listings, showListings, isDataLoading]);
  
  
  
  // 处理多边形点击
  const handlePolygonClick = useCallback((polygon) => {
    // console.log('点击了多边形:', polygon);
  }, []);
  
  // 获取学区文件列表
  useEffect(() => {
    const fetchKmlFiles = async () => {
      try {
        // console.log('正在获取学区文件列表...');
        const response = await fetch('/api/school-districts');
        
        if (!response.ok) {
          // console.error(`获取学区文件列表失败: ${response.status} ${response.statusText}`);
          return;
        }
        
        const data = await response.json();
        // console.log('获取到的学区文件列表:', data);
        
        if (data.error) {
          // console.error('API返回错误:', data.error, data.details);
          return;
        }
        
        if (data.files && Array.isArray(data.files)) {
          if (data.files.length === 0) {
            // console.log('API返回了空的文件列表');
          }
          setKmlFiles(data.files);
        } else {
          // console.error('学区文件列表格式不正确:', data);
        }
      } catch (error) {
        // console.error('获取学区文件列表失败:', error);
      }
    };
    
    fetchKmlFiles();
  }, []);
  
  // 获取学校数据
  const fetchSchools = useCallback(async () => {
    if (!showSchools) return;
    
    try {
      setIsLoadingSchools(true);
      // console.log('正在获取学校数据...');
      const response = await fetch('/api/schools');
      
      if (!response.ok) {
        throw new Error(`获取学校数据失败: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      // console.log('获取到的学校数据:', data);
      
      if (data.schools && Array.isArray(data.schools)) {
        // 处理学校数据
        const schoolsWithCoordinates = data.schools.map(school => ({
          ...school,
          hasCoordinates: Boolean(school.lan && school.lng)
        }));
        
        setSchools(schoolsWithCoordinates);
        setFilteredSchools(schoolsWithCoordinates);
        
        // 提取筛选选项
        const boardOptions = [...new Set(schoolsWithCoordinates.map(s => s.board).filter(Boolean))];
        const categoryOptions = [...new Set(schoolsWithCoordinates.map(s => s.category).filter(Boolean))];
        const typeOptions = [...new Set(schoolsWithCoordinates.map(s => s.type).filter(Boolean))];
        
        // 确保包含所有4种学校类型，即使数据库中没有
        const allSchoolTypes = [
          'English Public School',
          'English Catholic School', 
          'French Public School',
          'French Catholic School'
        ];
        
        // 合并数据库中的类型和预定义的类型
        const finalTypeOptions = [...new Set([...typeOptions, ...allSchoolTypes])];
        
        console.log('学校筛选选项:', {
          board: boardOptions,
          category: categoryOptions,
          type: finalTypeOptions
        });
        
        setSchoolFilterOptions({
          board: boardOptions,
          category: categoryOptions,
          type: finalTypeOptions
        });
      } else {
        // console.error('学校数据格式不正确:', data);
      }
    } catch (error) {
      // console.error('获取学校数据失败:', error);
    } finally {
      setIsLoadingSchools(false);
    }
  }, [showSchools]);
  
  // 修改原来的useEffect，使用新定义的fetchSchools函数
  useEffect(() => {
    if (showSchools) {
      fetchSchools();
    }
  }, [showSchools, fetchSchools]);
  
  // 添加获取学校关联KML文件的函数
  const fetchSchoolRelatedKmlFiles = useCallback(async (schoolId) => {
    if (!schoolId) return;
    
    setIsLoadingSchoolKml(true);
    try {
      // console.log(`获取学校ID: ${schoolId} 的关联KML文件...`);
      const response = await fetch(`/api/school-districts-by-school?schoolId=${schoolId}`);
      const data = await response.json();
      
      if (data.success && data.kmlFiles) {
        // console.log(`找到 ${data.kmlFiles.length} 个关联KML文件`);
        setSchoolRelatedKmlFiles(data.kmlFiles);
        
        // 如果有关联的KML文件，自动设置为待选择状态
        if (data.kmlFiles.length > 0) {
          setPendingKmlFiles(data.kmlFiles.map(file => file.name));
        } else {
          setPendingKmlFiles([]);
        }
      } else {
        // console.log('未找到关联的KML文件');
        setSchoolRelatedKmlFiles([]);
        setPendingKmlFiles([]);
      }
    } catch (error) {
      // console.error('获取学校关联KML文件失败:', error);
      setSchoolRelatedKmlFiles([]);
      setPendingKmlFiles([]);
    } finally {
      setIsLoadingSchoolKml(false);
    }
  }, []);
  
  // 修改学校点击处理函数
  const handleSchoolClick = useCallback((school) => {
    setSelectedSchool(school);
    // 获取该学校关联的KML文件
    fetchSchoolRelatedKmlFiles(school.id);
  }, [fetchSchoolRelatedKmlFiles]);
  
  // 关闭学校信息窗口
  const closeSchoolInfoWindow = useCallback(() => {
    setSelectedSchool(null);
  }, []);
  
  // 处理学校过滤器变化
  const handleSchoolFilterChange = useCallback((filterType, value) => {
    setSchoolFilters(prev => {
      // 如果值已经在数组中，则移除它
      if (prev[filterType].includes(value)) {
        return {
          ...prev,
          [filterType]: prev[filterType].filter(item => item !== value)
        };
      }
      // 否则添加它
      return {
        ...prev,
        [filterType]: [...prev[filterType], value]
      };
    });
  }, []);
  
  // 清除学校过滤器
  const clearSchoolFilters = useCallback(() => {
    setSchoolFilters({
      board: [],
      category: [],
      type: [],
      top_percentage: null
    });
  }, []);
  
  // 监听固定过滤条件变化，触发服务端查询
  useEffect(() => {
    if (showSchools) {
      fetchFilteredSchools();
    }
  }, [showSchools, schoolFilters]);
  
  // 处理房源点击
  const locationHandler = useCallback((item) => {
    console.log('房源点击处理，原始数据:', item);
    
    // 检查用户是否已登录
    if (!isSignedIn) {
      // 用户未登录，弹出登录提示
      setLoginPop(true);
      // 触发登录按钮点击
      if (signInButtonRef.current) {
        signInButtonRef.current.click();
      }
      return;
    }

    // 用户已登录，显示房源信息
    // 确保所有必要的属性都存在，支持不同的数据字段格式
    const processedItem = {
      ...item,
      // 确保标题存在
      title: item.title || item.Address || item.PropertySubType || 'Property Details',
      // 如果没有image但有thumbnail，则使用thumbnail
      image: item.image || item.thumbnail || "/images/listings/g1-1.jpg",
      thumbnail: item.thumbnail || item.image || "/images/listings/g1-1.jpg",
      // 确保其他必要属性存在，支持多种字段名称
      bed: item.bedrooms || item.bed || item.BedroomsTotal || 0,
      bath: item.bathrooms || item.bath || item.BathroomsTotalInteger || 0,
      bedrooms: item.bedrooms || item.bed || item.BedroomsTotal || 0,
      bathrooms: item.bathrooms || item.bath || item.BathroomsTotalInteger || 0,
      sqft: item.sqft || item.LivingArea || "N/A",
      location: item.city || item.location || item.City || item.Address || "Unknown Location",
      // 确保价格格式正确
      price: item.price || item.ListPrice || "Price on request",
      ListPrice: item.ListPrice || item.price || "Price on request",
      // 确保坐标存在，支持不同的坐标字段名称
      lat: item.lat || item.Latitude,
      long: item.long || item.Longitude,
      // 确保其他必要字段
      id: item.id || item.ListingKey || item.MLSNumber,
      ListingKey: item.ListingKey || item.id || item.MLSNumber,
      MlsStatus: item.MlsStatus || item.StandardStatus || 'Active',
      TransactionType: item.TransactionType || 'For Sale',
      GarageType: item.GarageType || item.AttachedGarageYN,
      IsIDX: item.IsIDX !== undefined ? item.IsIDX : 1,
      featured: item.featured || false
    };
    
    console.log('处理后的房源数据:', processedItem);
    console.log('房源图片URL:', processedItem.thumbnail || processedItem.image);
    setGetLocation(processedItem);
  }, [isSignedIn, signInButtonRef]);
  
  // 关闭房源信息窗口
  const closeCardHandler = useCallback(() => {
    setGetLocation(null);
  }, []);
  
  // 关闭聚合房源列表
  const closeClusterListings = useCallback(() => {
    setShowClusterListings(false);
    // 注意：不在这里重置selectedClusterId，等待用户点击地图其他位置时再重置
  }, []);
  
  // 清除绘制的多边形
  const clearPolygon = useCallback(() => {
    if (drawnPolygon) {
      drawnPolygon.setMap(null);
      setDrawnPolygon(null);
      setMapFilteredData(null);
    }
    setIsFiltering(false);
  }, [drawnPolygon]);
  
  // 创建简单的蓝色点学校图标
  const getSchoolIcon = useCallback(() => {
    const svg = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="6" fill="#4A90E2" stroke="#FFFFFF" stroke-width="1"/>
      </svg>
    `;
    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      scaledSize: new window.google.maps.Size(16, 16),
      anchor: new window.google.maps.Point(8, 8)
    };
  }, []);
  
  // 修改确认显示学区的函数
  const handleConfirmShowDistricts = useCallback(async () => {
    if (pendingKmlFiles.length === 0) return;
    
    setIsLoadingKml(true);
    setSelectedKmlFiles(pendingKmlFiles);
    
    try {
      // console.log(`开始加载 ${pendingKmlFiles.length} 个KML文件...`);
      const polygons = [];
      
      for (const fileName of pendingKmlFiles) {
        // console.log(`加载KML文件: ${fileName}`);
        const response = await fetch(`/api/kml-content?file=${fileName}`);
        
        if (!response.ok) {
          // console.error(`获取KML内容失败: ${response.status} ${response.statusText}`);
          const errorData = await response.json();
          // console.error('错误详情:', errorData);
          continue;
        }
        
        // 检查响应内容类型
        const contentType = response.headers.get('content-type');
        // console.log(`KML文件 ${fileName} 的内容类型: ${contentType}`);
        
        try {
          const kmlContent = await response.text();
          // console.log(`KML文件 ${fileName} 内容长度: ${kmlContent.length}`);
          
          if (kmlContent.length < 100) {
            // console.log(`KML内容预览: ${kmlContent}`);
          }
          
          // 解析KML内容
          const parsedPolygons = parseKML(kmlContent);
          // console.log(`从KML文件 ${fileName} 解析出 ${parsedPolygons.length} 个多边形`);
          
          if (parsedPolygons.length === 0) {
            // console.warn(`KML文件 ${fileName} 未解析出任何多边形`);
          } else {
            parsedPolygons.forEach(polygon => {
              polygon.color = getRandomColor();
              polygon.fileName = fileName;
            });
            polygons.push(...parsedPolygons);
          }
        } catch (parseError) {
          // console.error(`解析KML文件 ${fileName} 时出错:`, parseError);
        }
      }
      
      // console.log(`总共解析出 ${polygons.length} 个多边形`);
      
      if (polygons.length === 0) {
        // console.warn('没有解析出任何多边形，检查KML内容和解析函数');
      }
      
      setSchoolDistrictPolygons(polygons);
    } catch (error) {
      // console.error('加载 KML 文件失败:', error);
    } finally {
      setIsLoadingKml(false);
    }
  }, [pendingKmlFiles]);
  
  // 清除学区边界
  const clearSchoolDistricts = useCallback(() => {
    setShowSchoolDistrict(false);
    setSchoolDistrictPolygons([]);
    setSelectedKmlFiles([]);
    setPendingKmlFiles([]);
  }, []);
  
  // 处理 KML 文件选择变化
  const handleKmlFilesChange = useCallback((files) => {
    setPendingKmlFiles(files);
  }, []);
  
  // 获取学校表格列信息的函数
  const fetchSchoolColumns = useCallback(async () => {
    try {
      const response = await fetch('/api/school-columns');
      const data = await response.json();
      
      if (data.success && data.columns) {
        setSchoolColumns(data.columns);
        
        // 初始化筛选值
        const initialFilterValues = {};
        data.columns.forEach(column => {
          initialFilterValues[column.name] = '';
        });
        setSchoolFilterValues(initialFilterValues);
      }
    } catch (error) {
      // console.error('获取学校表格列失败:', error);
    }
  }, []);

  // 当显示学校时，获取列信息和初始数据
  useEffect(() => {
    if (showSchools) {
      fetchSchoolColumns();
      fetchFilteredSchools();
    }
  }, [showSchools]);

  // 学校名称多选处理
  const handleSchoolsSelect = useCallback((schoolNames) => {
    setSelectedSchoolNames(schoolNames);
    
    // 应用过滤 - 多个学校名称用逗号分隔
    setSchoolFilterValues(prev => ({
      ...prev,
      name: schoolNames.join(',')
    }));
  }, []);

  // 清除学校选择
  const handleSchoolsClear = useCallback(() => {
    setSelectedSchoolNames([]);
    
    // 清除过滤
    setSchoolFilterValues(prev => ({
      ...prev,
      name: ''
    }));
  }, []);

  // 处理筛选值变化
  const handleFilterChange = useCallback((columnName, value) => {
    setSchoolFilterValues(prev => ({
      ...prev,
      [columnName]: value
    }));
  }, []);

  // 从服务端获取过滤后的学校 - 替换原有的前端过滤逻辑
  const fetchFilteredSchools = useCallback(async () => {
    if (!showSchools) return;
    try {
      
      // 构建查询参数
      const params = new URLSearchParams();
      
      // 添加学校名称搜索 - 支持多选
      if (selectedSchoolNames.length > 0) {
        params.append('name', selectedSchoolNames.join(','));
      }
      
      // 添加固定过滤器参数
      if (schoolFilters.category.length > 0) {
        params.append('category', schoolFilters.category.join(','));
      }
      if (schoolFilters.type.length > 0) {
        params.append('type', schoolFilters.type.join(','));
      }
      if (schoolFilters.board.length > 0) {
        params.append('board', schoolFilters.board.join(','));
      }
      if (schoolFilters.top_percentage !== null) {
        params.append('top_percentage', schoolFilters.top_percentage.toString());
      }
      
      // 添加动态过滤器参数
      Object.entries(schoolFilterValues).forEach(([column, value]) => {
        if (value && value.trim()) {
          params.append(column, value.trim());
        }
      });
      
      const response = await fetch(`/api/schools-filtered?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('获取过滤学校数据失败');
      }
      
      const data = await response.json();
      
      // 更新学校数据
      setFilteredSchools(data.schools);
      
      // 同时更新原始schools数据，以保持兼容性
      if (data.schools.length > 0) {
        setSchools(data.schools);
      }
      
    } catch (error) {
      console.error('从服务端获取过滤学校数据失败:', error);
      // 出错时清空结果
      setFilteredSchools([]);
    }
  }, [showSchools, selectedSchoolNames, schoolFilters, schoolFilterValues]);

  // 保持原有的函数名以兼容现有代码
  const applySchoolFilters = fetchFilteredSchools;

  // 当筛选值变化时应用筛选
  useEffect(() => {
    if (showSchools) {
      fetchFilteredSchools();
    }
  }, [schoolFilterValues]);



  // 重置筛选条件
  const resetSchoolFilters = useCallback(() => {
    const resetValues = {};
    Object.keys(schoolFilterValues).forEach(key => {
      resetValues[key] = '';
    });
    setSchoolFilterValues(resetValues);
    clearSchoolDistricts(); // 新增：清除所有学区边界
  }, [schoolFilterValues]);

  // 修改显示学校按钮的处理函数
  const handleToggleSchools = useCallback((e) => {
    const checked = e.target.checked;
    setShowSchools(checked);
    
    // 当开启学校显示时，显示筛选表格
    if (checked) {
      setShowSchoolFilterTable(true);
    } else {
      setShowSchoolFilterTable(false);
    }
  }, []);

  // 修改学校筛选表格组件
  const SchoolFilterTable = () => {
    if (!showSchoolFilterTable) return null;
    
    // 处理排名百分比筛选变化
    const handleTopPercentageChange = (value) => {
      setSchoolFilters(prev => ({
        ...prev,
        top_percentage: value === '' ? null : Number(value)
      }));
    };
    
    // 数据库中的实际category值列表
    const actualCategoryOptions = [
      "Elementary", 
      "Secondary", 
      "Elementary/Secondary", 
      "Intermediate", 
      "Alternate Program", 
      "Outdoor Education", 
      "Special Education"
    ];
    
    // 建立英文值到翻译键的映射关系
    const categoryTranslationMap = {
      'Elementary': 'school_filter_category_elementary',
      'Secondary': 'school_filter_category_secondary',
      'Elementary/Secondary': 'school_filter_category_elementary_secondary',
      'Intermediate': 'school_filter_category_intermediate',
      'Alternate Program': 'school_filter_category_alternate_program',
      'Outdoor Education': 'school_filter_category_outdoor_education',
      'Special Education': 'school_filter_category_special_education'
    };
    
    const typeTranslationMap = {
      'English Public School': 'school_filter_type_english_public',
      'English Catholic School': 'school_filter_type_english_catholic',
      'French Public School': 'school_filter_type_french_public',
      'French Catholic School': 'school_filter_type_french_catholic'
    };
    
    const rankingTranslationMap = {
      '': 'school_filter_ranking_all_schools',
      '10': 'school_filter_ranking_top_10',
      '20': 'school_filter_ranking_top_20',
      '30': 'school_filter_ranking_top_30',
      '50': 'school_filter_ranking_top_50'
    };
    
    // 修复重置按钮逻辑
    const handleReset = () => {
      setSchoolFilters({
        board: [],
        category: [],
        type: [],
        top_percentage: null
      });
      // 重置动态筛选条件，包括学校名称搜索
      const resetValues = {};
      Object.keys(schoolFilterValues).forEach(key => {
        resetValues[key] = '';
      });
      setSchoolFilterValues(resetValues);
      
      // 重置学校名称搜索相关状态
      setSelectedSchoolNames([]);
      
      clearSchoolDistricts(); // 新增：清除所有学区边界
    };

    return (
      <div 
        style={{
          position: isMobile ? 'fixed' : 'absolute',
          top: isMobile ? '60px' : '60px',
          right: isMobile ? '10px' : '140px', // 移动端时靠右边距
          left: isMobile ? '10px' : 'auto', // 移动端时也设置左边距
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          padding: '12px',
          borderRadius: '10px',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          zIndex: 99999,
          width: isMobile ? 'auto' : '300px',
          maxHeight: isMobile ? 'calc(100vh - 140px)' : 'calc(100vh - 100px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          // 自定义滚动条样式
          scrollbarWidth: 'auto',
          scrollbarColor: 'rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8)',
          // Webkit滚动条样式
          '&::-webkit-scrollbar': {
            width: '8px'
          },
          '&::-webkit-scrollbar-track': {
            background: 'rgba(229, 231, 235, 0.8)',
            borderRadius: '4px',
            border: '1px solid rgba(209, 213, 219, 0.3)'
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(79, 172, 254, 0.8)',
            borderRadius: '4px',
            border: '1px solid rgba(79, 172, 254, 0.3)',
            '&:hover': {
              background: 'rgba(59, 130, 246, 0.9)',
              borderColor: 'rgba(59, 130, 246, 0.5)'
            }
          }
        }}
        className="school-filter-scrollable"
      >
        {/* 顶部标题栏和关闭按钮 */}
        <div className="d-flex justify-content-between align-items-center mb-3" style={{ paddingBottom: '8px', borderBottom: '1px solid rgba(229, 231, 235, 0.6)' }}>
          <h5 className="m-0" style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            color: '#374151',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 7h18M3 12h12M3 17h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="19" cy="12" r="2" fill="currentColor" opacity="0.3"/>
            </svg>
            {t('SchoolFilters')}
          </h5>
          <button 
            onClick={() => setShowSchoolFilterTable(false)}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              border: '1px solid rgba(156, 163, 175, 0.3)',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              color: '#6b7280',
              fontSize: '12px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
              e.target.style.borderColor = 'rgba(239, 68, 68, 0.3)';
              e.target.style.color = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
              e.target.style.borderColor = 'rgba(156, 163, 175, 0.3)';
              e.target.style.color = '#6b7280';
            }}
          >
            ✕ {t('Close')}
          </button>
        </div>
        
        {/* 学校名称多选搜索 - 紧凑布局 */}
        <div className="filter-section mb-3" style={{
          borderBottom: '1px solid rgba(229, 231, 235, 0.6)',
          paddingBottom: '10px'
        }}>
          <SchoolNameMultiSelect
            onSchoolsSelect={handleSchoolsSelect}
            selectedSchools={selectedSchoolNames}
            onClear={handleSchoolsClear}
            showResetButton={true}
            onReset={handleReset}
          />
        </div>
        
        {/* 类别筛选 - 使用固定的类别列表 */}
        <div className="filter-section mb-2" style={{
          borderBottom: '1px solid rgba(229, 231, 235, 0.6)',
          paddingBottom: '10px'
        }}>
          <h6 style={{
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '6px',
            color: '#374151',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            🏫 {t('Category')}
          </h6>
          <div className="filter-options" style={{
            maxHeight: '120px',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'auto',
            scrollbarColor: 'rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8)',
            position: 'relative',
            paddingRight: '4px'
          }}>
            {actualCategoryOptions.map(category => (
              <div className="form-check" key={category} style={{ marginBottom: '4px' }}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`category-${category}`}
                  checked={schoolFilters.category.includes(category)}
                  onChange={() => handleSchoolFilterChange('category', category)}
                />
                <label className="form-check-label" htmlFor={`category-${category}`}>
                  {t(categoryTranslationMap[category] || category)}
                </label>
              </div>
            ))}
            {/* 滚动提示 */}
            {actualCategoryOptions.length > 5 && (
              <div style={{
                position: 'absolute',
                bottom: '2px',
                right: '8px',
                fontSize: '10px',
                color: 'rgba(79, 172, 254, 0.7)',
                fontWeight: '500',
                pointerEvents: 'none'
              }}>
                ↕️
              </div>
            )}
          </div>
        </div>
        
        {/* 类型筛选 */}
        <div className="filter-section mb-2" style={{
          borderBottom: '1px solid rgba(229, 231, 235, 0.6)',
          paddingBottom: '10px'
        }}>
          <h6 style={{
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '6px',
            color: '#374151',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            📚 {t('Type')}
          </h6>
          <div className="filter-options" style={{
            maxHeight: '120px',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'auto',
            scrollbarColor: 'rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8)',
            position: 'relative',
            paddingRight: '4px'
          }}>
            {schoolFilterOptions.type.map(type => (
              <div className="form-check" key={type} style={{ marginBottom: '4px' }}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`type-${type}`}
                  checked={schoolFilters.type.includes(type)}
                  onChange={() => handleSchoolFilterChange('type', type)}
                />
                <label className="form-check-label" htmlFor={`type-${type}`}>
                  {t(typeTranslationMap[type] || type)}
                </label>
              </div>
            ))}
            {/* 滚动提示 */}
            {schoolFilterOptions.type.length > 5 && (
              <div style={{
                position: 'absolute',
                bottom: '2px',
                right: '8px',
                fontSize: '10px',
                color: 'rgba(79, 172, 254, 0.7)',
                fontWeight: '500',
                pointerEvents: 'none'
              }}>
                ↕️
              </div>
            )}
          </div>
        </div>
        
        {/* 排名百分比筛选 */}
        <div className="filter-section mb-2">
          <h6 style={{
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '6px',
            color: '#374151',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            🏆 {t('TopPercentage')}
          </h6>
          <div className="filter-options">
            <div className="mb-2">
              <select
                value={schoolFilters.top_percentage === null ? '' : schoolFilters.top_percentage}
                onChange={(e) => handleTopPercentageChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  borderRadius: '6px',
                  border: '1px solid rgba(209, 213, 219, 0.6)',
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  fontSize: '12px',
                  color: '#374151',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(79, 172, 254, 0.5)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(79, 172, 254, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(209, 213, 219, 0.6)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="">{t('school_filter_ranking_all_schools')}</option>
                <option value="10">{t('school_filter_ranking_top_10')}</option>
                <option value="20">{t('school_filter_ranking_top_20')}</option>
                <option value="30">{t('school_filter_ranking_top_30')}</option>
                <option value="50">{t('school_filter_ranking_top_50')}</option>
              </select>
            </div>
          </div>
        </div>
        
        <div style={{
          marginTop: '16px',
          padding: '8px',
          backgroundColor: 'rgba(79, 172, 254, 0.1)',
          borderRadius: '6px',
          border: '1px solid rgba(79, 172, 254, 0.2)',
          fontSize: '12px',
          color: '#374151',
          textAlign: 'center',
          fontWeight: '500',
          position: 'relative'
        }}>
          📊 {t('ShowingSchools')} <strong>{filteredSchools.length}</strong> {t('TotalSchools')} ({schools.length})
          {/* 滚动提示 */}
          <div style={{
            position: 'absolute',
            top: '50%',
            right: '8px',
            transform: 'translateY(-50%)',
            fontSize: '10px',
            color: 'rgba(79, 172, 254, 0.7)',
            fontWeight: '500',
            pointerEvents: 'none'
          }}>
            ↕️
          </div>
        </div>
      </div>
    );
  };
  
  // 添加一些CSS样式
  const filterStyles = {
    filterTitle: {
      fontSize: '14px',
      fontWeight: 'bold',
      marginBottom: '8px',
      color: '#333'
    },
    filterOptions: {
      maxHeight: '150px',
      overflowY: 'auto',
      paddingLeft: '5px'
    },
    filterSection: {
      marginBottom: '15px',
      borderBottom: '1px solid #eee',
      paddingBottom: '10px'
    }
  };
  
  // Add useEffect to handle loginPop changes
  useEffect(() => {
    if (loginPop && signInButtonRef.current) {
      signInButtonRef.current.click();
      setLoginPop(false); // Reset loginPop after triggering
    }
  }, [loginPop]);
  
  // 地图控件
  const [isControlsCollapsed, setIsControlsCollapsed] = useState(true);
  const renderControls = () => {
    return (
      <div>
        {isClerkLoaded && loginPop && (
          <SignInButton mode="modal">
            <button ref={signInButtonRef} style={{ display: 'none' }} />
          </SignInButton>
        )}

        {/* 地图控制按钮组 */}
        <div 
          style={{ 
            position: isMobile ? 'static' : 'absolute', 
            top: isMobile ? 'auto' : '80px', 
            right: isMobile ? 'auto' : '20px', 
            zIndex: 9990,
            display: 'flex',
            flexDirection: isMobile ? 'row' : 'column',
            gap: isMobile ? '8px' : '12px',
            alignItems: isMobile ? 'center' : 'flex-end',
            justifyContent: isMobile ? 'center' : 'flex-start',
            padding: isMobile ? '10px' : '0',
            backgroundColor: isMobile ? 'rgba(255, 255, 255, 0.95)' : 'transparent',
            borderRadius: isMobile ? '12px' : '0',
            backdropFilter: isMobile ? 'blur(10px)' : 'none',
            boxShadow: isMobile ? '0 2px 10px rgba(0,0,0,0.1)' : 'none',
            flexWrap: isMobile ? 'wrap' : 'nowrap'
          }}
        >
          {/* 学校相关按钮组 */}
          <div style={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'row' : 'column', 
            gap: isMobile ? '8px' : '6px',
            alignItems: isMobile ? 'center' : 'flex-end'
          }}>
            {/* Schools 按钮 */}
            <button 
              onClick={() => isSignedIn ? setShowSchools(!showSchools) : setLoginPop(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: isMobile ? '6px 10px' : '8px 12px',
                borderRadius: '10px',
                background: !showSchools 
                  ? '#93c5fd' 
                  : 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                border: !showSchools ? 'none' : '1px solid rgba(255,255,255,0.2)',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: !showSchools 
                  ? '0 8px 32px rgba(147, 197, 253, 0.3), 0 2px 8px rgba(147, 197, 253, 0.2)' 
                  : '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)',
                outline: 'none',
                fontSize: isMobile ? '12px' : '14px',
                fontWeight: '600',
                color: !showSchools ? '#fff' : '#374151',
                transform: 'translateY(0)',
                minWidth: isMobile ? '80px' : '100px',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                if (showSchools) {
                  e.target.style.background = 'rgba(255, 255, 255, 1)';
                  e.target.style.boxShadow = '0 8px 30px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.1)';
                } else {
                  e.target.style.boxShadow = '0 12px 40px rgba(147, 197, 253, 0.4), 0 4px 12px rgba(147, 197, 253, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                if (showSchools) {
                  e.target.style.background = 'rgba(255, 255, 255, 0.95)';
                  e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)';
                } else {
                  e.target.style.boxShadow = '0 8px 32px rgba(147, 197, 253, 0.3), 0 2px 8px rgba(147, 197, 253, 0.2)';
                }
              }}
              title={showSchools ? t('HideSchools') : t('ShowSchools')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z" fill="currentColor" opacity="0.3"/>
                <path d="M12 1L21 10h-4v10h-4v-6H11v6H7V10H3L12 1z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                <circle cx="18" cy="7" r="2" fill={showSchools ? "#A0C4FF" : "#6366f1"} stroke="white" strokeWidth="1"/>
              </svg>
              {showSchools ? t('HideSchools') : t('ShowSchools')}
            </button>
            
            {/* School Filter 按钮 - 只在显示学校时出现 */}
            {showSchools && (
              <button 
                onClick={() => setShowSchoolFilterTable(!showSchoolFilterTable)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: isMobile ? '5px 8px' : '7px 10px',
                  borderRadius: '8px',
                  background: showSchoolFilterTable 
                    ? '#93c5fd' 
                    : 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  border: showSchoolFilterTable ? 'none' : '1px solid rgba(255,255,255,0.2)',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: showSchoolFilterTable 
                    ? '0 6px 24px rgba(147, 197, 253, 0.3), 0 2px 6px rgba(147, 197, 253, 0.2)' 
                    : '0 3px 15px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)',
                  outline: 'none',
                  fontSize: isMobile ? '11px' : '13px',
                  fontWeight: '600',
                  color: showSchoolFilterTable ? '#fff' : '#374151',
                  transform: 'translateY(0)',
                  minWidth: isMobile ? '60px' : '80px',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-1px)';
                  if (!showSchoolFilterTable) {
                    e.target.style.background = 'rgba(255, 255, 255, 1)';
                    e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15), 0 2px 8px rgba(0,0,0,0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  if (!showSchoolFilterTable) {
                    e.target.style.background = 'rgba(255, 255, 255, 0.95)';
                    e.target.style.boxShadow = '0 3px 15px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)';
                  }
                }}
                title={t('SchoolFilter')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 7h18M3 12h12M3 17h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="19" cy="12" r="2" fill="currentColor" opacity="0.3"/>
                </svg>
                {t('SchoolFilter')}
              </button>
            )}
          </div>

          {/* Hide/Show Listings 按钮 */}
          <button 
            onClick={() => setShowListings(!showListings)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: isMobile ? '6px 10px' : '8px 12px',
              borderRadius: '10px',
              background: !showListings 
                ? '#6ee7b7' 
                : 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              border: !showListings ? 'none' : '1px solid rgba(255,255,255,0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: !showListings 
                ? '0 8px 32px rgba(110, 231, 183, 0.3), 0 2px 8px rgba(110, 231, 183, 0.2)' 
                : '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)',
              outline: 'none',
              fontSize: isMobile ? '12px' : '14px',
              fontWeight: '600',
              color: !showListings ? '#fff' : '#374151',
              transform: 'translateY(0)',
              minWidth: isMobile ? '80px' : '100px',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              if (showListings) {
                e.target.style.background = 'rgba(255, 255, 255, 1)';
                e.target.style.boxShadow = '0 8px 30px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.1)';
              } else {
                e.target.style.boxShadow = '0 12px 40px rgba(110, 231, 183, 0.4), 0 4px 12px rgba(110, 231, 183, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              if (showListings) {
                e.target.style.background = 'rgba(255, 255, 255, 0.95)';
                e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)';
              } else {
                e.target.style.boxShadow = '0 8px 32px rgba(110, 231, 183, 0.3), 0 2px 8px rgba(110, 231, 183, 0.2)';
              }
            }}
            title={showListings ? t('HideListings') : t('ShowListings')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              {showListings ? (
                // Eye slash icon for hiding
                <>
                  <path d="M10.94 6.08A6.93 6.93 0 0 1 12 6c3.5 0 6.9 1.77 8.5 5-1.6 3.23-5 5-8.5 5a6.93 6.93 0 0 1-1.06-.08" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.61 6.61c-1.07.74-1.94 1.71-2.61 2.89 1.6 3.23 5 5 8.5 5 1.07 0 2.1-.17 3.05-.46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="2" y1="2" x2="22" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </>
              ) : (
                // Eye icon for showing
                <>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                </>
              )}
            </svg>
            {showListings ? t('HideListings') : t('ShowListings')}
          </button>

          {/* Draw 按钮 */}
          <button 
            onClick={() => isSignedIn ? setDrawingMode(drawingMode === 'polygon' ? null : 'polygon') : setLoginPop(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: isMobile ? '6px 10px' : '8px 12px',
              borderRadius: '10px',
              background: drawingMode === 'polygon' 
                ? '#6ee7b7' 
                : 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              border: drawingMode === 'polygon' ? 'none' : '1px solid rgba(255,255,255,0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: drawingMode === 'polygon' 
                ? '0 8px 32px rgba(110, 231, 183, 0.3), 0 2px 8px rgba(110, 231, 183, 0.2)' 
                : '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)',
              outline: 'none',
              fontSize: isMobile ? '12px' : '14px',
              fontWeight: '600',
              color: drawingMode === 'polygon' ? '#fff' : '#374151',
              transform: 'translateY(0)',
              minWidth: isMobile ? '80px' : '100px',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              if (drawingMode !== 'polygon') {
                e.target.style.background = 'rgba(255, 255, 255, 1)';
                e.target.style.boxShadow = '0 8px 30px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.1)';
              } else {
                e.target.style.boxShadow = '0 12px 40px rgba(110, 231, 183, 0.4), 0 4px 12px rgba(110, 231, 183, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              if (drawingMode !== 'polygon') {
                e.target.style.background = 'rgba(255, 255, 255, 0.95)';
                e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.1)';
              } else {
                e.target.style.boxShadow = '0 8px 32px rgba(110, 231, 183, 0.3), 0 2px 8px rgba(110, 231, 183, 0.2)';
              }
            }}
            title={isDataLoading ? tf('DrawingDataLoading', { count: listings.length }) : t('Draw')}
          >
            {isDataLoading && listings.length < 100 && (
              <div style={{ 
                position: 'absolute', 
                top: '-5px', 
                right: '-5px', 
                width: '12px', 
                height: '12px', 
                background: '#ff6b6b', 
                borderRadius: '50%',
                animation: 'pulse 1.5s infinite',
                border: '2px solid white'
              }}></div>
            )}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
            </svg>
            {drawingMode === 'polygon' ? t('Drawing') : t('Draw')}
            {isDataLoading && listings.length < 100 && (
              <span style={{ 
                fontSize: '10px', 
                color: '#666', 
                marginLeft: '4px',
                fontWeight: 'normal'
              }}>
                ({listings.length})
              </span>
            )}
          </button>
          
          {/* Clear 按钮 - 只在有绘制内容或选中学校时出现 */}
          {(drawingMode || drawnPolygon || selectedSchool || schoolDistrictPolygons.length > 0) && (
            <button 
              onClick={() => {
                clearPolygon();
                clearSchoolDistricts();
                setSelectedSchool(null);
                setDrawingMode(null);
                setDrawnPolygon(null);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: isMobile ? '5px 8px' : '7px 10px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 3px 15px rgba(239, 68, 68, 0.1), 0 1px 3px rgba(239, 68, 68, 0.1)',
                outline: 'none',
                fontSize: isMobile ? '11px' : '13px',
                fontWeight: '600',
                color: '#ef4444',
                transform: 'translateY(0)',
                minWidth: isMobile ? '60px' : '80px',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
                e.target.style.color = '#fff';
                e.target.style.boxShadow = '0 6px 24px rgba(239, 68, 68, 0.3), 0 2px 8px rgba(239, 68, 68, 0.2)';
                e.target.style.border = 'none';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.background = 'rgba(255, 255, 255, 0.95)';
                e.target.style.color = '#ef4444';
                e.target.style.boxShadow = '0 3px 15px rgba(239, 68, 68, 0.1), 0 1px 3px rgba(239, 68, 68, 0.1)';
                e.target.style.border = '1px solid rgba(239, 68, 68, 0.2)';
              }}
              title={t('ClearAll')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" 
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {t('Clear')}
            </button>
          )}
        </div>

        {/* 学校筛选表格 - 独立渲染 */}
        {showSchools && showSchoolFilterTable && <SchoolFilterTable />}
      </div>
    );
  };
  
  // 生成随机颜色
  const getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };
  
  // 发送邮件函数
  const sendEmail = async () => {
    if (!userEmail || filteredListings.length === 0) return;
    
    setIsSendingEmail(true);
    
    try {
      // 准备要发送的房源数据
      const listingsData = filteredListings.map(listing => {
        let price = formatPrice(listing.ListPrice)
        if(listing.MlsStatus == 'Sold' || listing.MlsStatus == 'Leased') {
          price = formatPrice(listing.ClosePrice)
        }
        if((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.ListPrice) >= 100) {
          price += '/mo'
        }
        return {
        id: listing.id,
        title: listing.title,
          location: listing.title,
          price: price,
          bed: listing.bedrooms,
          bath: listing.bathrooms,
          GarageType: listing.GarageType,
        // 优先使用image，如果不存在则使用thumbnail，保持原始HTTP链接格式
        image: listing.image || listing.thumbnail || "https://redahomes.ca/images/listings/g1-1.jpg",
        url: `${window.location.origin}/single-v3/${listing.id}`
      }});
      
      // 发送邮件请求
      const response = await fetch('/api/send-listings-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          listings: listingsData,
          totalCount: filteredListings.length
        }),
      });
      
      if (response.ok) {
        // console.log('邮件发送成功');
        setEmailSent(true);
        
        // 3秒后关闭对话框并显示浮动操作面板
        setTimeout(() => {
          setShowEmailModal(false);
          setEmailSent(false);
          setShowFloatingActionPanel(true);
        }, 3000);
      } else {
        // console.error('邮件发送失败');
        alert('邮件发送失败，请稍后重试');
      }
    } catch (error) {
      // console.error('发送邮件时出错:', error);
      alert('发送邮件时出错，请稍后重试');
    } finally {
      setIsSendingEmail(false);
    }
  };
  
  // 处理绘制结果模态框选项
  const handleDrawResultsOption = (option) => {
    switch (option) {
      case 'send_email':
        // 显示邮件发送模态框
        setShowEmailModal(true);
        break;
      case 'save_search':
        // 显示保存搜索模态框
        setShowSaveSearchModal(true);
        break;
      case 'draw_smaller':
        // 清除当前绘制的多边形，让用户重新绘制
        if (drawnPolygon) {
          drawnPolygon.setMap(null);
          setDrawnPolygon(null);
        }
        
        // 清除过滤结果，回到显示所有房源
        setFilteredListings([]);
        setMapFilteredData(null);
        setIsFiltering(false);
        
        // 重新启用绘制模式，让用户绘制更小的区域
        setDrawingMode('polygon');
        if (drawingManagerRef.current) {
          drawingManagerRef.current.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
        }
        
        // 关闭绘制结果模态框
        setShowDrawResultsModal(false);
        break;
      case 'close':
        // 关闭模态框，显示浮动操作面板
        setShowDrawResultsModal(false);
        setShowFloatingActionPanel(true);
        break;
      default:
        break;
    }
  };
  
  // 渲染浮动操作面板
  const renderFloatingActionPanel = () => {
    if (!showFloatingActionPanel) return null;
    
    return (
      <div
        style={{
          position: 'absolute',
          top: '80px',
          left: '20px',
          zIndex: 1000,
          transition: 'all 0.3s ease'
        }}
      >
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            overflow: 'hidden',
            minWidth: '280px',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={() => setFloatingPanelExpanded(true)}
          onMouseLeave={() => setFloatingPanelExpanded(true)}
        >
          {/* 面板头部 */}
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#AABFCB',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>{t('draw_results_title', { count: drawResultsCount })}</span>
            <button
              onClick={() => setShowFloatingActionPanel(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                fontSize: '18px',
                padding: '0',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
          </div>
          
          {/* 操作按钮 */}
          <div
            style={{
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              opacity: 1,
              transition: 'opacity 0.3s ease',
              pointerEvents: 'auto'
            }}
          >
            {drawResultsCount <= 100 && (
              <button
                onClick={() => {
                  setShowEmailModal(true);
                  setShowFloatingActionPanel(false);
                }}
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#AABFCB',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '500',
                  transition: 'background-color 0.2s',
                  textAlign: 'left'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#9AAFB9'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#AABFCB'}
              >
                {t('draw_results_option_send_email')}
              </button>
            )}
            
            <button
              onClick={() => {
                setShowSaveSearchModal(true);
                setShowFloatingActionPanel(false);
              }}
              style={{
                padding: '10px 16px',
                backgroundColor: '#BFAE9B',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'background-color 0.2s',
                textAlign: 'left',
                whiteSpace: 'pre-line',
                lineHeight: '1.3'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#AF9E8B'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#BFAE9B'}
            >
              {t('draw_results_option_save_search')}
            </button>
            
            {drawResultsCount > 100 && (
              <button
                onClick={() => {
                  // 清除当前绘制的多边形，让用户重新绘制
                  if (drawnPolygon) {
                    drawnPolygon.setMap(null);
                    setDrawnPolygon(null);
                  }
                  
                  // 清除过滤结果，回到显示所有房源
                  setFilteredListings([]);
                  setMapFilteredData(null);
                  setIsFiltering(false);
                  
                  // 重新启用绘制模式，让用户绘制更小的区域
                  setDrawingMode('polygon');
                  if (drawingManagerRef.current) {
                    drawingManagerRef.current.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
                  }
                  
                  setShowFloatingActionPanel(false);
                }}
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#AABFCB',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '500',
                  transition: 'background-color 0.2s',
                  textAlign: 'left'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#9AAFB9'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#AABFCB'}
              >
                {t('draw_results_option_draw_smaller')}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 渲染聚合和标记
  const renderClustersAndMarkers = () => {
    // 如果隐藏房源，则不渲染任何房源标记
    if (!showListings) return null;
    
    // 如果在过滤状态（Draw绘制后），只显示单个房源标记，不使用cluster
    if (isFiltering && filteredListings.length > 0) {
      return (
        <>
          {filteredListings.map(listing => {
            // 确保房源有坐标和价格数据
            if (!listing.lat || !listing.long || (!listing.price && !listing.ListPrice)) {
              return null;
            }
            return (
              <PropertyMarker
                key={`filtered-property-${listing.id}`}
                position={{ 
                  lat: Number(listing.lat), 
                  lng: Number(listing.long) 
                }}
                properties={listing}
                onClick={() => locationHandler(listing)}
              />
            );
          })}

          {/* 房源信息窗口 - Draw绘制状态下也需要显示 */}
          {getLocation && (Number(getLocation.lat) || Number(getLocation.Latitude)) && (Number(getLocation.long) || Number(getLocation.Longitude)) && (
            <InfoWindow
              position={{
                lat: Number(getLocation.lat) || Number(getLocation.Latitude),
                lng: Number(getLocation.long) || Number(getLocation.Longitude),
              }}
              onCloseClick={closeCardHandler}
              options={{
                pixelOffset: new window.google.maps.Size(0, -5),
                maxWidth: 280,
                zIndex: 99999
              }}
            >
              <div style={{ padding: '0', margin: '0' }}>
                {/* 添加模糊处理样式 */}
                <style jsx>{`
                  .blur-display{
                    filter: blur(4px);
                    pointer-events: none;
                    cursor: default;
                  }
                  @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.1); }
                    100% { opacity: 1; transform: scale(1); }
                  }
                `}</style>
                
                {(() => {
                  // 应用与列表页面相同的模糊条件判断
                  const blur = !isSignedIn && (getLocation.MlsStatus == 'Sold' || getLocation.MlsStatus == 'Leased' || getLocation.IsIDX == 0);
                  
                  return (
                    <div style={{ position: 'relative' }}>
                <div className="listing-style1" style={{ margin: '0' }}>
                  <div className="list-thumb" style={{ height: '160px', position: 'relative', margin: '0' }}>
                          <div className={`${blur ? 'blur-display' : ''}`} style={{ height: '100%', position: 'relative' }}>
                    {getLocation.thumbnail ? (
                      <Image
                        width={280}
                        height={160}
                        className="w-100 h-100 cover"
                        src={getLocation.thumbnail}
                        alt="listings"
                        style={{ objectFit: 'cover' }}
                        priority={false}
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = "/images/listings/g1-1.jpg";
                        }}
                      />
                    ) : getLocation.image ? (
                      <Image
                        width={280}
                        height={160}
                        className="w-100 h-100 cover"
                        src={getLocation.image}
                        alt="listings"
                        style={{ objectFit: 'cover' }}
                        priority={false}
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = "/images/listings/g1-1.jpg";
                        }}
                      />
                    ) : (
                      <Image
                        width={280}
                        height={160}
                        className="w-100 h-100 cover"
                        src="/images/listings/g1-1.jpg"
                        alt="listings"
                        style={{ objectFit: 'cover' }}
                      />
                    )}
                    <div className="sale-sticker-wrap">
                      {getLocation.featured && (
                        <div className="list-tag fz12">
                          <span className="flaticon-electricity me-2" />
                          FEATURED
                        </div>
                      )}
                    </div>
                    <div className="list-price">{listPrice(getLocation)}</div>
                  </div>
                          
                          {/* 登录提示按钮 - 与列表页面相同的实现 */}
                          {blur && (
                            <SignInButton 
                              mode="modal"
                              redirectUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                              afterSignInUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                              afterSignUpUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                            >
                              <button 
                                className="btn btn-info" 
                                style={{
                                  position: 'absolute',
                                  top: '50%',
                                  left: '50%',
                                  transform: 'translate(-50%, -50%)',
                                  color: 'white',
                                  zIndex: 10,
                                  minWidth: '110px',
                                  whiteSpace: 'nowrap',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  padding: '8px 16px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                }}
                              >
                                {t('LoginRequired')}
                              </button>
                            </SignInButton>
                          )}
                        </div>
                        
                        <div className={`list-content ${blur ? 'blur-display' : ''}`} style={{ padding: '10px' }}>
                    <h6 className="list-title" style={{ margin: '0 0 5px 0', fontSize: '14px' }}>
                      <span 
                        style={{ 
                          cursor: 'pointer', 
                          color: isSignedIn ? '#0061DF' : '#666',
                          textDecoration: isSignedIn ? 'underline' : 'none',
                          transition: 'color 0.2s ease'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isSignedIn) {
                            // 用户未登录，弹出登录提示
                            setLoginPop(true);
                            // 触发登录按钮点击
                            if (signInButtonRef.current) {
                              signInButtonRef.current.click();
                            }
                          } else {
                            // 用户已登录，跳转到房源详情页
                            const propertyId = getLocation.id || getLocation.ListingKey;
                            if (propertyId) {
                              window.open(`/single-v3/${propertyId}`, '_blank');
                            }
                            setGetLocation(null);
                          }
                        }}
                        onMouseEnter={(e) => {
                          if (isSignedIn) {
                            e.target.style.color = '#0041B8';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (isSignedIn) {
                            e.target.style.color = '#0061DF';
                          }
                        }}
                      >
                        {getLocation.title}
                      </span>
                    </h6>
                    <p className="list-text" style={{ margin: '0 0 5px 0', fontSize: '12px' }}>{getLocation.location}</p>
                    <div className="list-meta d-flex align-items-center" style={{ margin: '0', fontSize: '12px' }}>
                      <a href="#" style={{ marginRight: '10px' }}>
                        <span className="flaticon-bed" /> {getLocation.bedrooms || getLocation.bed || 0} {t('bed')}
                      </a>
                      <a href="#" style={{ marginRight: '10px' }}>
                        <span className="flaticon-shower" /> {getLocation.bathrooms || getLocation.bath || 0} {t('bath')}
                      </a>
                      <a href="#">
                        <svg 
                          width="14" 
                          height="14" 
                          viewBox="0 0 24 24" 
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ 
                            marginRight: '4px',
                            transform: 'translateY(-1px)',
                            width: '14px',
                            height: '14px'
                          }}
                        >
                          <path d="M3 12h18v5H3z"/>
                          <path d="M6 12l2.5-7h7l2.5 7"/>
                          <circle cx="7" cy="17" r="1.8"/>
                          <circle cx="17" cy="17" r="1.8"/>
                        </svg>
                        {getLocation.GarageType === 'Attached' ? t('Attached') : (getLocation.GarageType || 'N/A')}
                      </a>
                    </div>
                    <hr style={{ margin: '8px 0', borderColor: '#eee' }} />
                    <div className="list-meta2 d-flex justify-content-between align-items-center" style={{ fontSize: '12px' }}>
                      <span className="for-what">{forWhat(getLocation)}</span>
                      <div className="icons d-flex align-items-center">{listTime(getLocation)}</div>
                    </div>
                  </div>
                </div>
                    </div>
                  );
                })()}
              </div>
            </InfoWindow>
          )}
        </>
      );
    }
    
    // 非过滤状态下使用原有的cluster逻辑
    if (!clusters || clusters.length === 0) return null;

    // 计算当前视图中的有效房源总数（排除无价格的房源）
    const visiblePoints = clusters.reduce((total, cluster) => {
      if (cluster.properties.cluster) {
        return total + cluster.properties.point_count;
      }
      // 只计算有价格的房源
      const hasPrice = cluster.properties.price || cluster.properties.ListPrice;
      return total + (hasPrice ? 1 : 0);
    }, 0);
    
    return (
      <>
        {clusters.map(cluster => {
          const [lng, lat] = cluster.geometry.coordinates;
          const { cluster: isCluster, point_count: pointCount } = cluster.properties;

          // 显示单个标记的条件：
          // 1. 可见房源 <= 150个，显示所有单个标记
          // 2. 可见房源 > 150个时：
          //    - 缩放级别 >= 7，显示单个标记
          //    - 缩放级别 < 7，显示聚合标记
          if (visiblePoints <= 150 || (visiblePoints > 150 && zoom >= 7 && !isCluster)) {
            const properties = cluster.properties;
            // 确保房源有价格数据
            if (!properties.price && !properties.ListPrice) {
              return null;
            }
            return (
              <PropertyMarker
                key={`property-${properties.id}`}
                position={{ lat, lng }}
                properties={properties}
                onClick={() => locationHandler(properties)}
              />
            );
          }

          // 当总数大于150且缩放级别小于15时，显示聚合标记
          if (isCluster) {
            return (
              <ClusterMarker
                key={`cluster-${cluster.id}`}
                lat={lat}
                lng={lng}
                pointCount={pointCount}
                pointsLength={clusters.length}
                color={getClusterColor(pointCount, cluster.id)}
                onClick={() => {
                  handleClusterClick(cluster.id, lat, lng, pointCount);
                }}
              />
            );
          }
        })}

        {/* 房源信息窗口 */}
        {getLocation && (Number(getLocation.lat) || Number(getLocation.Latitude)) && (Number(getLocation.long) || Number(getLocation.Longitude)) && (
          <InfoWindow
            position={{
              lat: Number(getLocation.lat) || Number(getLocation.Latitude),
              lng: Number(getLocation.long) || Number(getLocation.Longitude),
            }}
            onCloseClick={closeCardHandler}
            options={{
              pixelOffset: new window.google.maps.Size(0, -5),
              maxWidth: 280,
              zIndex: 99999
            }}
          >
            <div style={{ padding: '0', margin: '0' }}>
              {/* 添加模糊处理样式 */}
              <style jsx>{`
                .blur-display{
                  filter: blur(4px);
                  pointer-events: none;
                  cursor: default;
                }
              `}</style>
              
              {(() => {
                // 应用与列表页面相同的模糊条件判断
                const blur = !isSignedIn && (getLocation.MlsStatus == 'Sold' || getLocation.MlsStatus == 'Leased' || getLocation.IsIDX == 0);
                
                return (
                  <div style={{ position: 'relative' }}>
              <div className="listing-style1" style={{ margin: '0' }}>
                <div className="list-thumb" style={{ height: '160px', position: 'relative', margin: '0' }}>
                        <div className={`${blur ? 'blur-display' : ''}`} style={{ height: '100%', position: 'relative' }}>
                  {getLocation.thumbnail ? (
                    <Image
                      width={280}
                      height={160}
                      className="w-100 h-100 cover"
                      src={getLocation.thumbnail}
                      alt="listings"
                      style={{ objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = "/images/listings/g1-1.jpg";
                      }}
                    />
                  ) : getLocation.image ? (
                    <Image
                      width={280}
                      height={160}
                      className="w-100 h-100 cover"
                      src={getLocation.image}
                      alt="listings"
                      style={{ objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = "/images/listings/g1-1.jpg";
                      }}
                    />
                  ) : (
                    <Image
                      width={280}
                      height={160}
                      className="w-100 h-100 cover"
                      src="/images/listings/g1-1.jpg"
                      alt="listings"
                      style={{ objectFit: 'cover' }}
                    />
                  )}
                  <div className="sale-sticker-wrap">
                    {getLocation.featured && (
                      <div className="list-tag fz12">
                        <span className="flaticon-electricity me-2" />
                        FEATURED
                      </div>
                    )}
                  </div>
                  <div className="list-price">{listPrice(getLocation)}</div>
                </div>
                        
                        {/* 登录提示按钮 - 与列表页面相同的实现 */}
                        {blur && (
                          <SignInButton 
                            mode="modal"
                            redirectUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                            afterSignInUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                            afterSignUpUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                          >
                            <button 
                              className="btn btn-info" 
                              style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                color: 'white',
                                zIndex: 10,
                                minWidth: '110px',
                                whiteSpace: 'nowrap',
                                fontSize: '13px',
                                fontWeight: '500',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                border: 'none',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                              }}
                            >
                              {t('LoginRequired')}
                            </button>
                          </SignInButton>
                        )}
                      </div>
                      
                      <div className={`list-content ${blur ? 'blur-display' : ''}`} style={{ padding: '10px' }}>
                  <h6 className="list-title" style={{ margin: '0 0 5px 0', fontSize: '14px' }}>
                    <span 
                      style={{ 
                        cursor: 'pointer', 
                        color: isSignedIn ? '#0061DF' : '#666',
                        textDecoration: isSignedIn ? 'underline' : 'none',
                        transition: 'color 0.2s ease'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isSignedIn) {
                          // 用户未登录，弹出登录提示
                          setLoginPop(true);
                          // 触发登录按钮点击
                          if (signInButtonRef.current) {
                            signInButtonRef.current.click();
                          }
                        } else {
                          // 用户已登录，跳转到房源详情页
                          const propertyId = getLocation.id || getLocation.ListingKey;
                          if (propertyId) {
                            window.open(`/single-v3/${propertyId}`, '_blank');
                          }
                          setGetLocation(null);
                        }
                      }}
                      onMouseEnter={(e) => {
                        if (isSignedIn) {
                          e.target.style.color = '#0041B8';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (isSignedIn) {
                          e.target.style.color = '#0061DF';
                        }
                      }}
                    >
                      {getLocation.title}
                    </span>
                  </h6>
                  <p className="list-text" style={{ margin: '0 0 5px 0', fontSize: '12px' }}>{getLocation.location}</p>
                  <div className="list-meta d-flex align-items-center" style={{ margin: '0', fontSize: '12px' }}>
                    <a href="#" style={{ marginRight: '10px' }}>
                      <span className="flaticon-bed" /> {getLocation.bedrooms || getLocation.bed || 0} {t('bed')}
                    </a>
                    <a href="#" style={{ marginRight: '10px' }}>
                      <span className="flaticon-shower" /> {getLocation.bathrooms || getLocation.bath || 0} {t('bath')}
                    </a>
                    <a href="#">
                      <svg 
                        width="14" 
                        height="14" 
                        viewBox="0 0 24 24" 
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ 
                          marginRight: '4px',
                          transform: 'translateY(-1px)',
                          width: '14px',
                          height: '14px'
                        }}
                      >
                        <path d="M3 12h18v5H3z"/>
                        <path d="M6 12l2.5-7h7l2.5 7"/>
                        <circle cx="7" cy="17" r="1.8"/>
                        <circle cx="17" cy="17" r="1.8"/>
                      </svg>
                      {getLocation.GarageType === 'Attached' ? t('Attached') : (getLocation.GarageType || 'N/A')}
                    </a>
                  </div>
                  <hr style={{ margin: '8px 0', borderColor: '#eee' }} />
                  <div className="list-meta2 d-flex justify-content-between align-items-center" style={{ fontSize: '12px' }}>
                    <span className="for-what">{forWhat(getLocation)}</span>
                    <div className="icons d-flex align-items-center">{listTime(getLocation)}</div>
                  </div>
                </div>
              </div>
                  </div>
                );
              })()}
            </div>
          </InfoWindow>
        )}
      </>
    );
  };

  // 加载错误处理
  if (loadError) {
    return <div>地图加载错误</div>;
  }
  
  // 加载中处理
  if (!isLoaded) {
    return <div>加载中...</div>;
  }

  const listPrice = (listing) => {
    if(listing.MlsStatus == 'Sold') {
      return <>
                                <div>{t('Sold at')} <span style={{color:'red'}}>{formatPrice(listing.ClosePrice)}</span></div>
        <div style={{fontSize:'14px',textDecoration:'line-through'}}>{formatPrice(listing.ListPrice)}</div>
      </>
    } else if(listing.MlsStatus == 'Leased') {
      return <>
                                <div>{t('Leased at')} <span style={{color:'red'}}>{formatPrice(listing.ClosePrice)}{parseFloat(listing.ClosePrice) < 100 ? '' : '/' + t('mo')}</span></div>
                  <div style={{fontSize:'14px',textDecoration:'line-through'}}>{formatPrice(listing.ListPrice)}{parseFloat(listing.ListPrice) < 100 ? '' : '/' + t('mo')}</div>
      </>
    } else if(listing.MlsStatus == 'Price Change') {
      return <>
        <div>{t('Price Change')}</div>
        <div>{formatPrice(listing.ListPrice)}{(listing.TransactionType == 'For Sale' || ((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.ListPrice) < 100)) ? '' : '/' + t('mo')}</div>
                  <div style={{fontSize:'14px',textDecoration:'line-through'}}>{formatPrice(listing.OriginalListPrice)}{(listing.TransactionType == 'For Sale' || ((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.OriginalListPrice) < 100)) ? '' : '/' + t('mo')}</div>
      </>
    } else {
      return <div>
        {formatPrice(listing.ListPrice)}
        {(listing.TransactionType == 'For Sale' || ((listing.TransactionType == 'For Lease' || listing.TransactionType == 'For Sub-Lease') && parseFloat(listing.ListPrice) < 100)) ? '' : '/' + t('mo')}
      </div>
    }
  }

  const forWhat = (listing) => {
    if(listing.TransactionType == 'For Sale') {
      if(listing.MlsStatus == 'Sold') {
        return t('Sold')
      } else if(listing.MlsStatus == 'Sold Conditional') {
        return t('Sold Conditional')
      } else {
        return t('For Sale')
      }
    } else {  // For Lease or For Sub-Lease
      if(listing.MlsStatus == 'Leased') {
        return t('Leased')
      } else if(listing.MlsStatus == 'Leased Conditional') {
        return t('Leased Conditional')
      } else {
        return listing.TransactionType === 'For Lease' ? t('For Lease') : listing.TransactionType
      }
    }
  }

  // 专门用于正在挂牌房产的时间显示
  const getListedTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
    let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
    if (diff < 60) {
      return `${t('Days on Site')} ${diff} ${t('days')}`
    } else {
      const transMonth = (m) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return months[m]
      }
      return `${t('On Site Since')} ${transMonth(d.getMonth())} ${d.getFullYear()}`
    }
  }

  // 专门用于已售房产的时间显示
  const getSoldTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
    let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
    if (diff < 60) {
      return `${diff} ${t('days')} ${t('ago')}`
    } else {
      const transMonth = (m) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return months[m]
      }
      return `${transMonth(d.getMonth())} ${d.getFullYear()}`
    }
  }

  // 专门用于已租房产的时间显示
  const getLeasedTime = (date) => {
    if(date == '******') {
      return '******'
    }
    let d = new Date(date)
    let diff = Math.ceil(Math.abs(new Date() - d) / (1000 * 60 * 60 * 24))
    if (diff < 60) {
      return `${diff} ${t('days')} ${t('ago')}`
    } else {
      const transMonth = (m) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return months[m]
      }
      return `${transMonth(d.getMonth())} ${d.getFullYear()}`
    }
  }

  const listTime = (listing) => {
    if(listing.MlsStatus == 'Sold') {
      return t('Sold in') + " " + getSoldTime(listing.PurchaseContractDate)
    } else if(listing.MlsStatus == 'Leased') {
      return t('Leased in') + " " + getLeasedTime(listing.PurchaseContractDate)
    } else {
      return getListedTime(listing.OriginalEntryTimestamp)
    }
  }

  return (
    <div style={{ 
      position: 'relative', 
      width: '100%', 
      height: '100%',
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row'
    }}>
      {/* 移动端时在地图上方显示控件 */}
      {isMobile && renderControls()}
      
      <GoogleMap
        ref={mapRef}
        mapContainerStyle={{
          ...containerStyle,
          height: isMobile ? 'calc(100% - 60px)' : '100%'
        }}
        center={center}
        zoom={zoom}
        options={{
          ...option,
          // 添加平滑动画设置
          animation: true,
          animationDuration: 1000,
          zoomAnimation: true
        }}
        onLoad={handleMapLoad}
        onBoundsChanged={onBoundsChanged}
        onClick={(e) => {
          // 检查点击是否来自房源标记或聚合标记
          const target = e.originalEvent?.target;
          if (target && (
            target.closest('[data-marker="property"]') || 
            target.closest('[data-marker="cluster"]') ||
            target.closest('.gm-style-iw') // InfoWindow 内容
          )) {
            // 如果点击的是标记或信息窗口，不关闭弹窗
            return;
          }
          
          setGetLocation(null);
          // 如果房源列表已关闭，点击地图其他位置时重置选中的聚合
          if (!showClusterListings) {
            setSelectedClusterId(null);
          }
        }}
        onZoomChanged={() => {
          if (mapRef.current) {
            setZoom(mapRef.current.getZoom());
          }
        }}
      >
        {/* 桌面端时在地图内部显示控件 */}
        {!isMobile && renderControls()}
        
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
        {schoolDistrictPolygons && schoolDistrictPolygons.length > 0 && schoolDistrictPolygons.map((polygon, index) => {
          return (
            <MemoizedPolygon
              key={`district-${index}`}
              paths={polygon.paths}
              options={{
                fillColor: polygon.color || '#4CAF50',
                fillOpacity: 0.3,
                strokeColor: polygon.color || '#4CAF50',
                strokeOpacity: 0.8,
                strokeWeight: 2,
              }}
            />
          );
        })}
        
        {/* 学校标记 */}
        {showSchools && filteredSchools.map((school) => (
          // 检查学校是否有有效坐标
          school.lan && school.lng && (
            <Marker
              key={school.id}
              position={{
                lat: parseFloat(school.lan || school.lat),
                lng: parseFloat(school.lng)
              }}
              icon={getSchoolIcon()}
              zIndex={1}
              onClick={() => handleSchoolClick(school)}
            />
          )
        ))}
        
        {/* 渲染聚合和单个房源标记 */}
        {renderClustersAndMarkers()}
        
        {/* 学校信息窗口 */}
        {selectedSchool && (
          <InfoWindow
            position={{
              lat: parseFloat(selectedSchool.lan || selectedSchool.lat),
              lng: parseFloat(selectedSchool.lng)
            }}
            onCloseClick={() => {
              setSelectedSchool(null);
              setSchoolRelatedKmlFiles([]);
            }}
            options={{
              zIndex: 99999
            }}
          >
            <div style={{ maxWidth: '260px', padding: '2px 0 0 0' }}>
              <h5 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, letterSpacing: '0.1px', lineHeight: 1.2 }}>{selectedSchool.name}</h5>
              <div style={{ fontSize: '12px', marginBottom: '6px', color: '#666', lineHeight: 1.2 }}>{selectedSchool.address}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                  {selectedSchool.board && (
                    <span style={{ 
                    fontSize: '10px',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    border: '1px solid #4F8EF7',
                    background: '#f4f8fe',
                    color: '#2563eb',
                    fontWeight: 500,
                    letterSpacing: '0.2px',
                    lineHeight: 1.2,
                  }}>{selectedSchool.board}</span>
                  )}
                  {selectedSchool.category && (
                    <span style={{ 
                    fontSize: '10px',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    border: '1px solid #43b06a',
                    background: '#f4fcf7',
                    color: '#28a745',
                    fontWeight: 500,
                    letterSpacing: '0.2px',
                    lineHeight: 1.2,
                  }}>{selectedSchool.category}</span>
                  )}
                  {selectedSchool.type && (
                    <span style={{ 
                    fontSize: '10px',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    border: '1px solid #17a2b8',
                    background: '#f3fbfd',
                    color: '#17a2b8',
                    fontWeight: 500,
                    letterSpacing: '0.2px',
                    lineHeight: 1.2,
                  }}>{selectedSchool.type}</span>
                  )}
                </div>
              <hr style={{ margin: '8px 0 7px 0', border: 0, borderTop: '1px solid #eee' }} />
              {/* School Boundaries部分 */}
              <div style={{ marginTop: '6px', borderTop: '1px solid #f2f2f2', paddingTop: '7px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h6 style={{ fontSize: '12px', margin: '0 0 4px 0', fontWeight: 600, color: '#2563eb', display: 'inline', padding: 0 }}>School Boundaries:</h6>
                  {(!isLoadingSchoolKml && schoolRelatedKmlFiles.length === 0) && (
                    <span style={{ fontSize: '11px', color: '#444', fontWeight: 600 }}>Not Zoned</span>
                  )}
              </div>
                  {isLoadingSchoolKml ? (
                    <p>加载中...</p>
                ) : (schoolRelatedKmlFiles.length > 0 &&
                    (() => {
                      const uniqueSchoolRelatedKmlFiles = Array.from(
                        new Map(schoolRelatedKmlFiles.map(file => [file.name, file])).values()
                      );
                      return (
                      <ul style={{ padding: '0 0 0 10px', margin: '0', fontSize: '11px' }}>
                          {uniqueSchoolRelatedKmlFiles.map(file => (
                          <li key={file.id} style={{ marginBottom: '5px', display: 'flex', alignItems: 'center' }}>
                              <button
                                style={{
                                  marginRight: '8px',
                                  minWidth: '52px',
                                  height: '24px',
                                  padding: '0 14px',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  backgroundColor: selectedKmlFiles.includes(file.name) ? '#BFAE9B' : '#93c5fd',
                                  color: 'white',
                                  border: selectedKmlFiles.includes(file.name) ? '1px solid #AF9E8B' : '1px solid #7dd3fc',
                                  borderRadius: '12px',
                                  cursor: 'pointer',
                                  boxShadow: selectedKmlFiles.includes(file.name) 
                                    ? '0 3px 10px rgba(191, 174, 155, 0.3), 0 1px 3px rgba(191, 174, 155, 0.2)' 
                                    : '0 3px 10px rgba(147, 197, 253, 0.3), 0 1px 3px rgba(147, 197, 253, 0.2)',
                                  transition: 'all 0.2s ease',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  letterSpacing: '0.2px',
                                  whiteSpace: 'nowrap',
                                  outline: 'none',
                                  textTransform: 'uppercase',
                                  fontFamily: 'inherit'
                                }}
                                onMouseOver={e => {
                                  e.currentTarget.style.backgroundColor = selectedKmlFiles.includes(file.name) ? '#AF9E8B' : '#7dd3fc';
                                  e.currentTarget.style.boxShadow = selectedKmlFiles.includes(file.name) 
                                    ? '0 4px 12px rgba(191, 174, 155, 0.4), 0 2px 4px rgba(191, 174, 155, 0.3)' 
                                    : '0 4px 12px rgba(147, 197, 253, 0.4), 0 2px 4px rgba(147, 197, 253, 0.3)';
                                  e.currentTarget.style.transform = 'translateY(-1px)';
                                }}
                                onMouseOut={e => {
                                  e.currentTarget.style.backgroundColor = selectedKmlFiles.includes(file.name) ? '#BFAE9B' : '#93c5fd';
                                  e.currentTarget.style.boxShadow = selectedKmlFiles.includes(file.name) 
                                    ? '0 3px 10px rgba(191, 174, 155, 0.3), 0 1px 3px rgba(191, 174, 155, 0.2)' 
                                    : '0 3px 10px rgba(147, 197, 253, 0.3), 0 1px 3px rgba(147, 197, 253, 0.2)';
                                  e.currentTarget.style.transform = 'translateY(0)';
                                }}
                                onClick={async () => {
                                  if (selectedKmlFiles.includes(file.name)) {
                                    setSelectedKmlFiles(selectedKmlFiles.filter(f => f !== file.name));
                                    setSchoolDistrictPolygons(schoolDistrictPolygons.filter(p => p.fileName !== file.name));
                                  } else {
                                    setIsLoadingKml(true);
                                    try {
                                      const response = await fetch(`/api/kml-content?file=${file.name}`);
                                      if (response.ok) {
                                        const kmlContent = await response.text();
                                        const parsedPolygons = parseKML(kmlContent).map(p => ({ ...p, color: getRandomColor(), fileName: file.name }));
                                        setSchoolDistrictPolygons([...schoolDistrictPolygons, ...parsedPolygons]);
                                        setSelectedKmlFiles([...selectedKmlFiles, file.name]);
                                      }
                                    } finally {
                                      setIsLoadingKml(false);
                                    }
                                  }
                                }}
                              >
                              {selectedKmlFiles.includes(file.name) ? 'Hide' : 'Show'}
                              </button>
                            <span style={{fontSize: '11px', color: '#222', lineHeight: 1.3}}>{(file.description || file.name).replace(/^District\s*\d+:\s*/i, '').replace(/\([^\)]*[\u4e00-\u9fa5][^\)]*\)/g, '').replace(/jk/gi, 'JK').trim()}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    })()
                  )}
                </div>
            </div>
          </InfoWindow>
      )}
      
      {/* 绘制结果模态框 */}
      {showDrawResultsModal && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              width: '450px',
              maxWidth: '90%',
              textAlign: 'center',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
            }}
          >
            <h4 style={{ marginTop: 0, color: '#AABFCB', marginBottom: '16px' }}>
              {t('draw_results_title', { count: drawResultsCount })}
            </h4>
            {drawResultsCount > 100 ? (
              <>
                <p style={{ marginBottom: '24px', color: '#6b7280', lineHeight: '1.5' }}>
                  {t('draw_results_subtitle_over_100')}
                </p>
                <p style={{ marginBottom: '20px', color: '#374151', fontWeight: '600' }}>
                  {t('draw_results_please_choose')}
                </p>
              </>
            ) : (
              <p style={{ marginBottom: '20px', color: '#374151', fontWeight: '600' }}>
                {t('draw_results_please_choose')}
              </p>
            )}
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {drawResultsCount <= 100 && (
                <button
                  onClick={() => handleDrawResultsOption('send_email')}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#AABFCB',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#9AAFB9'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#AABFCB'}
                >
                  {t('draw_results_option_send_email')}
                </button>
              )}
              
              <button
                onClick={() => handleDrawResultsOption('save_search')}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#BFAE9B',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  transition: 'background-color 0.2s',
                  whiteSpace: 'pre-line',
                  lineHeight: '1.3'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#AF9E8B'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#BFAE9B'}
              >
                {t('draw_results_option_save_search')}
              </button>
              
              {drawResultsCount > 100 && (
                <button
                  onClick={() => handleDrawResultsOption('draw_smaller')}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#AABFCB',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#9AAFB9'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#AABFCB'}
                >
                  {t('draw_results_option_draw_smaller')}
                </button>
              )}
              
              <button
                onClick={() => handleDrawResultsOption('close')}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#D8CFC4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#C8BFB4'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#D8CFC4'}
              >
                {t('draw_results_option_close')}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 邮件发送对话框 */}
      {showEmailModal && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              width: '400px',
              maxWidth: '90%'
            }}
          >
            <h4 style={{ marginTop: 0 }}>{t('email_modal_title')}</h4>
            <p>{t('email_modal_found_properties', { count: filteredListings.length })}</p>
            
            {emailSent ? (
              <div style={{ color: '#4CAF50', marginBottom: '15px' }}>
                {t('email_modal_success')}
              </div>
            ) : (
              <>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder={t('email_modal_placeholder')}
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginBottom: '15px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                  disabled={isSendingEmail}
                />
                
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    onClick={() => setShowEmailModal(false)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#D8CFC4',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                    disabled={isSendingEmail}
                  >
                    {t('email_modal_cancel')}
                  </button>
                  <button
                    onClick={sendEmail}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#AABFCB',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: isSendingEmail ? 'not-allowed' : 'pointer',
                      opacity: isSendingEmail ? 0.7 : 1,
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                    disabled={!userEmail || isSendingEmail}
                  >
                    {isSendingEmail ? t('email_modal_sending') : t('email_modal_send')}
                  </button>
                </div>
              </>
            )}
          </div>
          </div>
        )}
        
        {/* 房源数量警告对话框 */}
        {showPropertyLimitWarning && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 99999
            }}
          >
            <div
              style={{
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '8px',
                width: '400px',
                maxWidth: '90%',
                textAlign: 'center',
                position: 'relative'
              }}
            >
              {/* 关闭按钮 */}
              <button
                onClick={() => {
                  setShowPropertyLimitWarning(false);
                  setWarningPropertyCount(0);
                }}
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  background: 'transparent',
                  border: 'none',
                  fontSize: '24px',
                  color: '#999',
                  cursor: 'pointer',
                  padding: '0',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#f5f5f5';
                  e.target.style.color = '#666';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#999';
                }}
                title="关闭"
              >
                ×
              </button>
              
              <h4 style={{ marginTop: 0, color: '#AABFCB' }}>{t('property_limit_warning_title')}</h4>
              <p style={{ marginBottom: '20px' }}>
                {t('property_limit_warning_message', { count: warningPropertyCount })}
              </p>
              
              <button
                onClick={() => {
                  setShowPropertyLimitWarning(false);
                  setWarningPropertyCount(0);
                  
                  // 清除当前绘制的多边形，让用户重新绘制
                  if (drawnPolygon) {
                    drawnPolygon.setMap(null);
                    setDrawnPolygon(null);
                  }
                  
                  // 清除过滤结果，回到显示所有房源
                  setFilteredListings([]);
                  setMapFilteredData(null);
                  setIsFiltering(false);
                  
                  // 重新启用绘制模式，让用户绘制更小的区域
                  setDrawingMode('polygon');
                  if (drawingManagerRef.current) {
                    drawingManagerRef.current.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
                  }
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#BFAE9B',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                {t('property_limit_warning_ok')}
              </button>
            </div>
          </div>
        )}
        
        {/* 区域房源提示对话框 */}
        {showAreaListingsPrompt && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 99999
            }}
          >
            <div
              style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '12px',
                width: '400px',
                maxWidth: '90%',
                textAlign: 'center',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
              }}
            >
              <h4 style={{ marginTop: 0, color: '#AABFCB', marginBottom: '16px' }}>
                {t('area_listings_prompt_title')}
              </h4>
              <p style={{ marginBottom: '24px', color: '#6b7280', lineHeight: '1.5' }}>
                {t('area_listings_prompt_message', { count: areaListingsCount })}
              </p>
              
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  onClick={() => {
                    setShowAreaListingsPrompt(false);
                    
                    // 显示房源和过滤结果
                    setShowListings(true);
                    setMapFilteredData(filteredListings);
                    setIsFiltering(true);
                    
                    // 检查房源数量是否超过100个
                    if (filteredListings.length > 100) {
                      setWarningPropertyCount(filteredListings.length);
                      setShowPropertyLimitWarning(true);
                    } else {
                      setShowEmailModal(true);
                    }
                  }}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#AABFCB',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#9AAFB9'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#AABFCB'}
                >
                  {t('area_listings_prompt_yes')}
                </button>
                
                <button
                  onClick={() => {
                    setShowAreaListingsPrompt(false);
                    setAreaListingsCount(0);
                    
                    // 清除多边形
                    if (drawnPolygon) {
                      drawnPolygon.setMap(null);
                      setDrawnPolygon(null);
                    }
                    
                    // 清除过滤结果
                    setFilteredListings([]);
                    setMapFilteredData(null);
                    setIsFiltering(false);
                  }}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#D8CFC4',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#C8BFB4'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#D8CFC4'}
                >
                  {t('area_listings_prompt_close')}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* 聚合房源列表对话框 */}
        {showClusterListings && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '20px',
              zIndex: 99999
            }}
            onClick={closeClusterListings}
          >
            {/* 添加模糊处理样式 */}
            <style jsx>{`
              .blur-display{
                filter: blur(4px);
                pointer-events: none;
                cursor: default;
              }
            `}</style>
            
            <div
              style={{
                backgroundColor: 'white',
                padding: isMobile ? '16px' : '20px',
                borderRadius: '12px',
                width: isMobile ? '100%' : '500px',
                maxWidth: isMobile ? '95%' : '90%',
                maxHeight: isMobile ? '85%' : '80%',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                margin: isMobile ? '10px' : '0'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: isMobile ? '16px' : '24px',
                paddingBottom: isMobile ? '12px' : '16px',
                borderBottom: '1px solid #f0f0f0',
                flexWrap: isMobile ? 'wrap' : 'nowrap',
                gap: isMobile ? '10px' : '0'
              }}>
                <h4 style={{ 
                  margin: 0, 
                  fontSize: isMobile ? '16px' : '18px',
                  fontWeight: '600',
                  color: '#333'
                }}>
                  Properties in this Area 
                  <span style={{ 
                    color: '#20B2AA', 
                    fontWeight: 'bold',
                    marginLeft: '8px'
                  }}>
                    ({clusterListings.length})
                  </span>
                </h4>
                <button
                  onClick={closeClusterListings}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: '#D8CFC4',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: 'white',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: '500'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#C8BFB4';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#D8CFC4';
                  }}
                >
                  ✕ Close
                </button>
              </div>
              
              <div style={{ 
                overflowY: 'auto', 
                flex: 1,
                paddingRight: '10px'
              }}>
                <div style={{ 
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}>
                  {clusterListings.map((listing, index) => {
                    // 应用与其他地方相同的模糊条件判断
                    const blur = !isSignedIn && (listing.MlsStatus == 'Sold' || listing.MlsStatus == 'Leased' || listing.IsIDX == 0);
                    
                    return (
                    <div
                      key={listing.id || index}
                      style={{
                        border: '1px solid #f0f0f0',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        backgroundColor: '#fff',
                        boxShadow: '0 3px 12px rgba(0,0,0,0.08)',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        display: 'flex',
                        minHeight: '160px',
                        position: 'relative'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(32,178,170,0.15)';
                        e.currentTarget.style.borderColor = '#20B2AA';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 3px 12px rgba(0,0,0,0.08)';
                        e.currentTarget.style.borderColor = '#f0f0f0';
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isSignedIn) {
                          // 用户未登录，弹出登录提示
                          setLoginPop(true);
                          // 触发登录按钮点击
                          if (signInButtonRef.current) {
                            signInButtonRef.current.click();
                          }
                        } else {
                          // 用户已登录，跳转到房源详情页
                          const propertyId = listing.id || listing.ListingKey;
                          if (propertyId) {
                            window.open(`/single-v3/${propertyId}`, '_blank');
                          }
                          closeClusterListings();
                        }
                      }}
                    >
                      {/* 图片区域 */}
                      <div style={{ width: '160px', height: '160px', position: 'relative', flexShrink: 0 }}>
                        <div className={`${blur ? 'blur-display' : ''}`} style={{ width: '100%', height: '100%', position: 'relative' }}>
                        {listing.thumbnail || listing.image ? (
                          <img
                            src={listing.thumbnail || listing.image}
                            alt={listing.title}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                            onError={(e) => {
                              e.target.src = "/images/listings/g1-1.jpg";
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: '#f5f5f5',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#999',
                            fontSize: '12px'
                          }}>
                            No Image
                          </div>
                        )}
                        
                        {/* Featured标签 */}
                        {listing.featured && (
                          <div style={{
                            position: 'absolute',
                            top: '8px',
                            left: '8px',
                            backgroundColor: '#ff6b35',
                            color: 'white',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '10px',
                            fontWeight: 'bold'
                          }}>
                            FEATURED
                          </div>
                        )}

                        {/* 价格标签 */}
                        <div style={{
                          position: 'absolute',
                          bottom: '8px',
                          left: '8px',
                          backgroundColor: 'white',
                          color: '#333',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                          border: '1px solid rgba(0,0,0,0.1)'
                        }}>
                          {listPrice(listing)}
                        </div>
                        </div>
                        
                        {/* 登录提示按钮 */}
                        {blur && (
                          <SignInButton 
                            mode="modal"
                            redirectUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                            afterSignInUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                            afterSignUpUrl={typeof window !== 'undefined' ? window.location.href : '/'}
                          >
                            <button 
                              className="btn btn-info" 
                              style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                color: 'white',
                                zIndex: 10,
                                fontSize: '12px',
                                fontWeight: '500',
                                padding: '6px 14px',
                                minWidth: '90px',
                                whiteSpace: 'nowrap',
                                borderRadius: '5px',
                                border: 'none',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                              }}
                            >
                              {t('LoginRequired')}
                            </button>
                          </SignInButton>
                        )}
                      </div>
                      
                      {/* 内容区域 */}
                      <div className={`${blur ? 'blur-display' : ''}`} style={{ padding: '12px 16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          {/* 标题分两行显示 */}
                          <div style={{ 
                            margin: '0 0 10px 0', 
                            fontSize: '14px', 
                            fontWeight: '600',
                            lineHeight: '1.3',
                            color: '#333'
                          }}>
                            {(() => {
                              const title = listing.title || listing.StreetAddress || 'Property Address';
                              
                              // 尝试按逗号分割标题
                              if (title.includes(',')) {
                                const parts = title.split(',');
                                return (
                                  <>
                                    <div style={{ marginBottom: '2px' }}>
                                      {parts[0].trim()}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#666', fontWeight: '400' }}>
                                      {parts.slice(1).join(',').trim()}
                                    </div>
                                  </>
                                );
                              }
                              
                              // 尝试按 " - " 分割标题
                              if (title.includes(' - ')) {
                                const parts = title.split(' - ');
                                return (
                                  <>
                                    <div style={{ marginBottom: '2px' }}>
                                      {parts[0].trim()}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#666', fontWeight: '400' }}>
                                      {parts.slice(1).join(' - ').trim()}
                                    </div>
                                  </>
                                );
                              }
                              
                              // 如果没有分隔符，直接显示
                              return <div>{title}</div>;
                            })()}
                          </div>

                          {/* 房屋信息 */}
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            fontSize: '12px',
                            color: '#666',
                            gap: '12px',
                            marginBottom: '8px'
                          }}>
                            {(listing.bedrooms || listing.bed) && (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span className="flaticon-bed" style={{ fontSize: '12px' }} />
                                {listing.bedrooms || listing.bed} {t('bed')}
                              </span>
                            )}
                            {(listing.bathrooms || listing.bath) && (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span className="flaticon-shower" style={{ fontSize: '12px' }} />
                                {listing.bathrooms || listing.bath} {t('bath')}
                              </span>
                            )}
                            {listing.GarageType && listing.GarageType !== 'N/A' && listing.GarageType !== '' && (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <svg 
                                  width="12" 
                                  height="12" 
                                  viewBox="0 0 24 24" 
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M3 12h18v5H3z"/>
                                  <path d="M6 12l2.5-7h7l2.5 7"/>
                                  <circle cx="7" cy="17" r="1.8"/>
                                  <circle cx="17" cy="17" r="1.8"/>
                                </svg>
                                {listing.GarageType === 'Attached' ? t('Attached') : listing.GarageType}
                              </span>
                            )}
                          </div>

                          {/* 分隔线 */}
                          <hr style={{ margin: '8px 0', borderColor: '#eee', borderWidth: '0.5px' }} />
                        </div>
                        
                        {/* 底部信息 */}
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          fontSize: '12px'
                        }}>
                          {/* 状态和时间信息 */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            {/* 已成交房源：只显示成交状态和时间 */}
                            {(listing.MlsStatus === 'Sold' || listing.MlsStatus === 'Leased') ? (
                              <span style={{ color: '#20B2AA', fontWeight: '500', fontSize: '12px' }}>
                                {listing.MlsStatus === 'Sold' ? t('Sold in') + " " + getSoldTime(listing.PurchaseContractDate) : t('Leased in') + " " + getLeasedTime(listing.PurchaseContractDate)}
                              </span>
                            ) : (
                              /* 未成交房源：显示状态和上市时间 */
                              <span style={{ color: '#20B2AA', fontWeight: '500', fontSize: '12px' }}>
                                {listing.OriginalEntryTimestamp ? formatDays(listing.OriginalEntryTimestamp, t) : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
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
            Showing <strong>{filteredListings.length}</strong> properties (total {listings.length})
          </p>
        </div>
      )}
      
      {/* 浮动操作面板 */}
      {renderFloatingActionPanel()}
      
      {/* Save Search Modal */}
      <SaveSearchModal
        isOpen={showSaveSearchModal}
        onClose={() => setShowSaveSearchModal(false)}
        searchData={searchData}
        onSave={() => {
          setShowSaveSearchModal(false);
          // 保存成功后显示浮动操作面板
          setTimeout(() => {
            setShowFloatingActionPanel(true);
          }, 500);
        }}
      />

    </div>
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

// 添加滚动条样式
const scrollbarStyles = `
  .school-filter-scrollable::-webkit-scrollbar {
    width: 8px;
  }
  
  .school-filter-scrollable::-webkit-scrollbar-track {
    background: rgba(229, 231, 235, 0.8);
    border-radius: 4px;
    border: 1px solid rgba(209, 213, 219, 0.3);
  }
  
  .school-filter-scrollable::-webkit-scrollbar-thumb {
    background: rgba(79, 172, 254, 0.8);
    border-radius: 4px;
    border: 1px solid rgba(79, 172, 254, 0.3);
  }
  
  .school-filter-scrollable::-webkit-scrollbar-thumb:hover {
    background: rgba(59, 130, 246, 0.9);
    border-color: rgba(59, 130, 246, 0.5);
  }
  
  .school-filter-scrollable {
    scrollbar-width: auto;
    scrollbar-color: rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8);
  }
  
  .filter-options::-webkit-scrollbar {
    width: 8px;
  }
  
  .filter-options::-webkit-scrollbar-track {
    background: rgba(229, 231, 235, 0.8);
    border-radius: 4px;
    border: 1px solid rgba(209, 213, 219, 0.3);
  }
  
  .filter-options::-webkit-scrollbar-thumb {
    background: rgba(79, 172, 254, 0.8);
    border-radius: 4px;
    border: 1px solid rgba(79, 172, 254, 0.3);
  }
  
  .filter-options::-webkit-scrollbar-thumb:hover {
    background: rgba(59, 130, 246, 0.9);
    border-color: rgba(59, 130, 246, 0.5);
  }
  
  .filter-options {
    scrollbar-width: auto;
    scrollbar-color: rgba(79, 172, 254, 0.8) rgba(229, 231, 235, 0.8);
  }
`;

// 动态添加样式到页面
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = scrollbarStyles;
  document.head.appendChild(styleElement);
}

export default ListingMap1; 
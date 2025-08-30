#!/usr/bin/env node

const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

// 加载环境变量，优先尝试加载.env.local
console.log('开始加载环境变量...');
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
// 如果.env.local不存在，尝试加载.env
if (!process.env.DB_HOST) {
  dotenv.config();
}

console.log('环境变量加载完成');
console.log('环境变量检查:');
console.log('  DB_HOST:', process.env.DB_HOST || '(未设置，使用默认值)');
console.log('  DB_USER:', process.env.DB_USER || '(未设置，使用默认值)');
console.log('  DB_PASSWORD:', process.env.DB_PASSWORD ? '(已设置)' : '(未设置)');
console.log('  DB_NAME:', process.env.DB_NAME || '(未设置，使用默认值)');
console.log('  DB_PORT:', process.env.DB_PORT || '(未设置，使用默认值)');
console.log('  EMAIL_USER:', process.env.EMAIL_USER || '(未设置，使用默认值)');
console.log('  EMAIL_PASS:', process.env.EMAIL_PASS ? '(已设置)' : '(未设置)');

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'redahomes',
  port: process.env.DB_PORT || 3306,
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// User数据库配置（用于查询user_searches表）
const userDbConfig = {
  host: process.env.DB_USER_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER_USER || process.env.DB_USER || 'root',
  password: process.env.DB_USER_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DB_USER_NAME || 'User',
  port: parseInt(process.env.DB_USER_PORT || process.env.DB_PORT || '3306'),
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// 记录数据库配置信息
console.log('数据库配置信息:');
console.log('  Host:', dbConfig.host);
console.log('  Port:', dbConfig.port);
console.log('  User:', dbConfig.user);
console.log('  Database:', dbConfig.database);
console.log('  Password:', dbConfig.password ? '(已设置)' : '(未设置)');
console.log('  Charset:', dbConfig.charset);
console.log('  Timezone:', dbConfig.timezone);

// 邮件配置 - 使用与Draw功能相同的配置
const emailConfig = {
      host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  tls: {
    rejectUnauthorized: false
  }
};

// 增强的日志函数
function log(message, data = '') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}`;
  console.log(logMessage, data);
  
  // 写入日志文件
  const logDir = path.join(__dirname, '../../logs');
  const logFile = path.join(logDir, `search-alerts-${new Date().toISOString().split('T')[0]}.log`);
  
  fs.mkdir(logDir, { recursive: true }).then(() => {
    return fs.appendFile(logFile, logMessage + (data ? ' ' + JSON.stringify(data) : '') + '\n');
  }).catch(err => {
    console.error('写入日志文件失败:', err);
  });
}

// 详细日志函数
function logDetail(message, data = null) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}`;
  console.log(logMessage);
  
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
  
  // 写入日志文件
  const logDir = path.join(__dirname, '../../logs');
  const logFile = path.join(logDir, `search-alerts-${new Date().toISOString().split('T')[0]}.log`);
  
  fs.mkdir(logDir, { recursive: true }).then(() => {
    let logContent = logMessage + '\n';
    if (data) {
      logContent += JSON.stringify(data, null, 2) + '\n';
    }
    return fs.appendFile(logFile, logContent);
  }).catch(err => {
    console.error('写入日志文件失败:', err);
  });
}

// 检查点在多边形内的函数
function createPolygonQuery(polygon) {
  if (!polygon || !Array.isArray(polygon) || polygon.length < 3) {
    throw new Error('Invalid polygon data');
  }
  
  // 计算多边形的边界框
  const lats = polygon.map(p => p.lat);
  const lngs = polygon.map(p => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  
  // 使用简单的边界框查询，因为数据库可能没有空间函数
  return `latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ?`;
}

// 格式化价格
function formatPrice(price) {
  if (!price || price === 0) return 'N/A';
  
  const numPrice = parseFloat(price);
  if (numPrice >= 1000000) {
    return `$${(numPrice / 1000000).toFixed(1)}M`;
  } else if (numPrice >= 1000) {
    return `$${(numPrice / 1000).toFixed(0)}K`;
  } else {
    return `$${numPrice.toLocaleString()}`;
  }
}

// 处理图片URL
function processImageUrl(imageUrl) {
  if (!imageUrl) return "https://redahomes.ca/images/listings/g1-1.jpg";
  
  // 如果URL不是以http或https开头，添加https://前缀
  if (imageUrl && !imageUrl.match(/^https?:\/\//)) {
    imageUrl = `https://${imageUrl.replace(/^\/\//, '')}`;
  }
  
  return imageUrl;
}

// 获取需要检查的用户搜索
async function getActiveUserSearches(connection) {
  log('=== 开始获取活跃搜索 ===');
  
  try {
    const query = `
      SELECT 
        us.*,
        u.email,
        u.name as user_name
      FROM user_searches us
      JOIN users u ON us.user_id = u.clerk_id
      WHERE us.email_alerts IN ('daily', 'every_other_day')
      AND us.search_data IS NOT NULL
      AND u.email IS NOT NULL
    `;
    
    logDetail('执行SQL查询获取活跃搜索:', query);
    const [rows] = await connection.execute(query);
    log(`查询结果: 找到 ${rows.length} 个活跃搜索`);
    
      if (rows.length > 0) {
      logDetail('活跃搜索列表:', rows.map(row => ({
        id: row.id,
        user: row.email,
        user_name: row.user_name,
          search_name: row.name,
        email_alerts: row.email_alerts,
        created_at: row.created_at,
        last_check_time: row.last_check_time
      })));
    }
    
    return rows;
  } catch (error) {
    log('获取活跃搜索时出错:', error.message);
    logDetail('获取活跃搜索错误详情:', {
      error: error.message,
      error_code: error.code,
      error_errno: error.errno,
      error_sqlState: error.sqlState,
      error_sqlMessage: error.sqlMessage,
      stack: error.stack
    });
    throw error;
  }
}

// 检查搜索是否需要发送提醒
function shouldSendAlert(search) {
  logDetail('=== 时间判断 ===', {
    search_id: search.id,
    user: search.email,
    search_name: search.name
  });
  
  const now = new Date();
  const lastCheck = search.last_check_time ? new Date(search.last_check_time) : new Date(search.created_at);
  const timeDiff = now - lastCheck;
  
  logDetail('时间计算:', {
    current_time: now.toISOString(),
    last_check_time: lastCheck.toISOString(),
    time_diff_hours: Math.floor(timeDiff / (1000 * 60 * 60)),
    time_diff_minutes: Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60)),
    email_alerts: search.email_alerts
  });
  
  let shouldSend = false;
  switch (search.email_alerts) {
    case 'daily':
      shouldSend = timeDiff >= 24 * 60 * 60 * 1000; // 24小时
      log(`提醒频率要求: daily (24小时), 时间判断结果: ${shouldSend ? '需要发送提醒 ✓' : '暂不需要发送提醒 ✗'}`);
      break;
    case 'every_other_day':
      shouldSend = timeDiff >= 48 * 60 * 60 * 1000; // 48小时
      log(`提醒频率要求: every_other_day (48小时), 时间判断结果: ${shouldSend ? '需要发送提醒 ✓' : '暂不需要发送提醒 ✗'}`);
      break;
    default:
      shouldSend = false;
      log(`未知提醒频率: ${search.email_alerts}, 时间判断结果: 暂不需要发送提醒 ✗`);
  }
  
  return shouldSend;
}

// 获取新上市房源
async function getNewListings(connection, search, lastCheckTime) {
  log(`=== 查询新上市房源 ===`);
  log(`检查新上市房源，搜索ID: ${search.id}`);
  
  try {
    logDetail('解析搜索数据...', {
      search_id: search.id,
      search_name: search.name,
      last_check_time: lastCheckTime
    });
    
    const searchData =
      typeof search.search_data === 'string'
        ? JSON.parse(search.search_data)
        : search.search_data;
    
    logDetail('搜索条件解析:', {
      has_polygon: !!searchData.polygon,
      polygon_points: searchData.polygon ? searchData.polygon.length : 0,
      filters: searchData.filters || {}
    });
    
    if (!searchData.polygon || !Array.isArray(searchData.polygon)) {
      log(`搜索 ${search.id} 缺少有效的多边形数据`);
      return [];
    }
    
    const polygonQuery = createPolygonQuery(searchData.polygon);
    const filters = searchData.filters || {};
    
    // 计算边界框参数
    const lats = searchData.polygon.map(p => p.lat);
    const lngs = searchData.polygon.map(p => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    logDetail('地理区域计算:', {
      boundary_box: {
        minLat: minLat,
        maxLat: maxLat,
        minLng: minLng,
        maxLng: maxLng
      },
      polygon_points: searchData.polygon.length
    });
    
    let baseQuery = `
      SELECT 
        ListingKey,
        Address,
        City,
        ListPrice,
        ClosePrice,
        MlsStatus,
        TransactionType,
        BedroomsTotal,
        BathroomsTotalInteger,
        GarageType,
        OriginalEntryTimestamp,
        SoldEntryTimestamp,
        latitude,
        longitude,
        MediaURL
      FROM listings_summary 
      WHERE ${polygonQuery}
      AND OriginalEntryTimestamp > ?
      AND MlsStatus IN ('New','Price Change','Sold Conditional Escape')
    `;
    
    let queryParams = [minLat, maxLat, minLng, maxLng, lastCheckTime];
    
    logDetail('基础查询条件:', {
      polygon_query: polygonQuery,
      base_params: [minLat, maxLat, minLng, maxLng, lastCheckTime]
    });
    
    // 添加筛选条件
    if (filters.propertyTab === 'forSale') {
      baseQuery += ` AND TransactionType IN ('For Sale', 'For Sale Or Lease')`;
      log('添加筛选条件: 房产类型 = forSale');
    } else if (filters.propertyTab === 'forRent') {
      baseQuery += ` AND TransactionType IN ('For Lease', 'For Sub-Lease')`;
      log('添加筛选条件: 房产类型 = forRent');
    }
    
    // 价格范围
    if (filters.priceRange && filters.priceRange.min > 0) {
      baseQuery += ` AND ListPrice >= ?`;
      queryParams.push(filters.priceRange.min);
      log(`添加筛选条件: 最低价格 >= $${filters.priceRange.min.toLocaleString()}`);
    }
    if (filters.priceRange && filters.priceRange.max < 5000000) {
      baseQuery += ` AND ListPrice <= ?`;
      queryParams.push(filters.priceRange.max);
      log(`添加筛选条件: 最高价格 <= $${filters.priceRange.max.toLocaleString()}`);
    }
    
    // 房间数量
    if (filters.moreFilters?.bedrooms) {
      const bedrooms = parseInt(filters.moreFilters.bedrooms);
      if (bedrooms > 0) {
        baseQuery += ` AND BedroomsTotal >= ?`;
        queryParams.push(bedrooms);
        log(`添加筛选条件: 卧室数量 >= ${bedrooms}`);
      }
    }
    
    if (filters.moreFilters?.bathrooms) {
      const bathrooms = parseInt(filters.moreFilters.bathrooms);
      if (bathrooms > 0) {
        baseQuery += ` AND BathroomsTotalInteger >= ?`;
        queryParams.push(bathrooms);
        log(`添加筛选条件: 浴室数量 >= ${bathrooms}`);
      }
    }
    
    // 排序和限制
    baseQuery += ` ORDER BY OriginalEntryTimestamp ASC LIMIT 50`;
    
    logDetail('最终SQL查询:', {
      query: baseQuery,
      params: queryParams
    });
    
    log(`执行新上市查询，参数:`, queryParams);
    const [rows] = await connection.execute(baseQuery, queryParams);
    
    log(`找到 ${rows.length} 个新上市房源`);
    
    if (rows.length > 0) {
      logDetail('新上市房源详情:', rows.map(row => ({
        ListingKey: row.ListingKey,
        Address: row.Address,
        City: row.City,
        ListPrice: formatPrice(row.ListPrice),
        BedroomsTotal: row.BedroomsTotal,
        BathroomsTotalInteger: row.BathroomsTotalInteger,
        OriginalEntryTimestamp: row.OriginalEntryTimestamp,
        TransactionType: row.TransactionType
      })));
    }
    
    // 若没有任何命中新上市，输出诊断统计，帮助定位“时间条件/状态条件”的问题
    if (rows.length === 0) {
      try {
        // 区域内在售数量（不带时间条件）
        let diagQuery = `SELECT COUNT(*) AS cnt FROM listings_summary WHERE ${polygonQuery} AND MlsStatus IN ('Active','Coming Soon')`;
        let diagParams = [minLat, maxLat, minLng, maxLng];
        if (filters.propertyTab === 'forSale') {
          diagQuery += ` AND TransactionType IN ('For Sale','For Sale Or Lease')`;
        } else if (filters.propertyTab === 'forRent') {
          diagQuery += ` AND TransactionType IN ('For Lease','For Sub-Lease')`;
        }
        const [cntAny] = await connection.execute(diagQuery, diagParams);

        // 近7天“新上市”（按原始录入时间）
        const diag7dQuery = `${diagQuery} AND OriginalEntryTimestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)`;
        const [cnt7d] = await connection.execute(diag7dQuery, diagParams);

        logDetail('新上市诊断统计:', {
          active_in_area_without_time: cntAny?.[0]?.cnt ?? 0,
          active_new_in_7_days: cnt7d?.[0]?.cnt ?? 0,
          last_check_time: lastCheckTime
        });
      } catch (diagErr) {
        log('新上市诊断统计失败:', diagErr.message);
      }
    }
    
    return rows;
    
  } catch (error) {
    log(`获取新上市房源时出错:`, error.message);
    logDetail('错误详情:', {
      search_id: search.id,
      error: error.message,
      stack: error.stack
    });
    return [];
  }
}

// 获取最近成交房源
async function getRecentSoldListings(connection, search, lastCheckTime) {
  log(`=== 查询最近成交房源 ===`);
  log(`检查最近成交房源，搜索ID: ${search.id}`);
  
  try {
    const searchData =
      typeof search.search_data === 'string'
        ? JSON.parse(search.search_data)
        : search.search_data;
    
    if (!searchData.polygon || !Array.isArray(searchData.polygon)) {
      log(`搜索 ${search.id} 缺少有效的多边形数据`);
      return [];
    }
    
    const polygonQuery = createPolygonQuery(searchData.polygon);
    const filters = searchData.filters || {};
    
    // 计算边界框参数
    const lats = searchData.polygon.map(p => p.lat);
    const lngs = searchData.polygon.map(p => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    let baseQuery = `
      SELECT 
        ListingKey,
        Address,
        City,
        ListPrice,
        ClosePrice,
        MlsStatus,
        TransactionType,
        BedroomsTotal,
        BathroomsTotalInteger,
        GarageType,
        OriginalEntryTimestamp,
        SoldEntryTimestamp,
        latitude,
        longitude,
        MediaURL
      FROM listings_summary 
      WHERE ${polygonQuery}
      AND MlsStatus IN ('Sold','Sold Conditional','Leased','Leased Conditional')
      AND SoldEntryTimestamp > ?
    `;
    
    let queryParams = [minLat, maxLat, minLng, maxLng, lastCheckTime];
    
    logDetail('成交房源查询条件:', {
      polygon_query: polygonQuery,
      base_params: [minLat, maxLat, minLng, maxLng, lastCheckTime]
    });
    
    // 添加筛选条件
    if (filters.propertyTab === 'forSale') {
      baseQuery += ` AND TransactionType IN ('For Sale', 'For Sale Or Lease')`;
      log('添加筛选条件: 房产类型 = forSale (成交查询)');
    } else if (filters.propertyTab === 'forRent') {
      baseQuery += ` AND TransactionType IN ('For Lease', 'For Sub-Lease')`;
      log('添加筛选条件: 房产类型 = forRent (成交查询)');
    }
    
    // 价格范围 (使用成交价格)
    if (filters.priceRange && filters.priceRange.min > 0) {
      baseQuery += ` AND ClosePrice >= ?`;
      queryParams.push(filters.priceRange.min);
      log(`添加筛选条件: 最低成交价格 >= $${filters.priceRange.min.toLocaleString()}`);
    }
    if (filters.priceRange && filters.priceRange.max < 5000000) {
      baseQuery += ` AND ClosePrice <= ?`;
      queryParams.push(filters.priceRange.max);
      log(`添加筛选条件: 最高成交价格 <= $${filters.priceRange.max.toLocaleString()}`);
    }
    
    // 房间数量
    if (filters.moreFilters?.bedrooms) {
      const bedrooms = parseInt(filters.moreFilters.bedrooms);
      if (bedrooms > 0) {
        baseQuery += ` AND BedroomsTotal >= ?`;
        queryParams.push(bedrooms);
        log(`添加筛选条件: 卧室数量 >= ${bedrooms} (成交查询)`);
      }
    }
    
    if (filters.moreFilters?.bathrooms) {
      const bathrooms = parseInt(filters.moreFilters.bathrooms);
      if (bathrooms > 0) {
        baseQuery += ` AND BathroomsTotalInteger >= ?`;
        queryParams.push(bathrooms);
        log(`添加筛选条件: 浴室数量 >= ${bathrooms} (成交查询)`);
      }
    }
    
    // 排序和限制
    baseQuery += ` ORDER BY SoldEntryTimestamp ASC LIMIT 50`;
    
    logDetail('成交房源SQL查询:', {
      query: baseQuery,
      params: queryParams
    });
    
    log(`执行最近成交查询，参数:`, queryParams);
    const [rows] = await connection.execute(baseQuery, queryParams);
    
    log(`找到 ${rows.length} 个最近成交房源`);
    
    if (rows.length > 0) {
      logDetail('最近成交房源详情:', rows.map(row => ({
        ListingKey: row.ListingKey,
        Address: row.Address,
        City: row.City,
        ClosePrice: formatPrice(row.ClosePrice),
        ListPrice: formatPrice(row.ListPrice),
        BedroomsTotal: row.BedroomsTotal,
        BathroomsTotalInteger: row.BathroomsTotalInteger,
        SoldEntryTimestamp: row.SoldEntryTimestamp,
        TransactionType: row.TransactionType
      })));
    }
    
    return rows;
    
  } catch (error) {
    log(`获取最近成交房源时出错:`, error.message);
    logDetail('错误详情:', {
      search_id: search.id,
      error: error.message,
      stack: error.stack
    });
    return [];
  }
}

// 生成邮件HTML内容
function generateEmailHtml(search, newListings = [], soldListings = []) {
  const searchName = search.name || '您的搜索';
  const totalCount = newListings.length + soldListings.length;
  
  if (totalCount === 0) {
    return null; // 没有新内容时不发送邮件
  }
  
  // 处理新上市房源HTML
  const newListingsHtml = newListings.length > 0 ? `
    <h3 style="color: #28a745; margin: 30px 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid #28a745;">
      🏠 新上市房源 (${newListings.length})
    </h3>
    ${newListings.map(listing => generateListingHtml(listing, 'new')).join('')}
  ` : '';
  
  // 处理最近成交房源HTML
  const soldListingsHtml = soldListings.length > 0 ? `
    <h3 style="color: #dc3545; margin: 30px 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid #dc3545;">
      ✅ 最近成交房源 (${soldListings.length})
    </h3>
    ${soldListings.map(listing => generateListingHtml(listing, 'sold')).join('')}
  ` : '';
  
  return `
    <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">Reda Homes 搜索提醒</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">为您找到了 ${totalCount} 个房源更新</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; margin-bottom: 20px; color: #333;">
          您好！您保存的搜索 "<strong>${searchName}</strong>" 有新的房源更新：
        </p>
        
        ${newListingsHtml}
        ${soldListingsHtml}
        
        <div style="margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff;">
          <p style="margin: 0; color: #666;">
            💡 <strong>提示:</strong> 您可以随时访问 
            <a href="https://redahomes.ca/my-searches" style="color: #007bff; text-decoration: none;">我的搜索</a> 
            页面管理您的邮件提醒设置。
          </p>
        </div>
        
        <p style="margin-top: 30px; color: #666;">
          如果您对这些房源有任何疑问或需要更多信息，请随时联系我们！
        </p>
        
        <p style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; color: #666;">
          <strong>Reda Homes Team</strong><br>
          Tel: +1 (123) 456-7890<br>
          Email: ${process.env.EMAIL_USER}<br>
          Website: <a href="https://redahomes.ca" style="color: #007bff;">redahomes.ca</a>
        </p>
      </div>
    </div>
  `;
}

// 生成单个房源的HTML
function generateListingHtml(listing, type) {
  const address = listing.Address || '地址未知';
  
  const price = type === 'sold' ? formatPrice(listing.ClosePrice) : formatPrice(listing.ListPrice);
  const priceLabel = type === 'sold' ? '成交价' : '售价';
  
  // 处理租赁价格
  let finalPrice = price;
  if ((listing.TransactionType === 'For Lease' || listing.TransactionType === 'For Sub-Lease') && 
      parseFloat(listing.ListPrice) >= 100) {
    finalPrice += '/mo';
  }
  
  const imageUrl = processImageUrl(listing.MediaURL || `https://redahomes.ca/images/listings/g1-1.jpg`);
  const detailUrl = `https://redahomes.ca/single-v3/${listing.ListingKey}`;
  
  const statusColor = type === 'sold' ? '#dc3545' : '#28a745';
  const statusText = type === 'sold' ? '已成交' : '新上市';
  
  return `
    <div style="margin-bottom: 25px; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
      <div style="display: flex; flex-wrap: wrap;">
        <div style="flex: 0 0 200px; position: relative;">
          <img src="${imageUrl}" alt="${address}" style="width: 100%; height: 150px; object-fit: cover;" />
          <div style="position: absolute; top: 10px; right: 10px; background: ${statusColor}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">
            ${statusText}
          </div>
        </div>
        <div style="flex: 1; padding: 15px; min-width: 300px;">
          <h4 style="margin: 0 0 10px 0; color: #333; font-size: 18px;">${address}</h4>
          <p style="margin: 8px 0; font-size: 16px; font-weight: bold; color: ${statusColor};">
            <strong>${priceLabel}:</strong> ${finalPrice}
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 15px; margin: 10px 0;">
            <span style="color: #666;"><strong>🛏️ 卧室:</strong> ${listing.BedroomsTotal || 'N/A'}</span>
            <span style="color: #666;"><strong>🚿 浴室:</strong> ${listing.BathroomsTotalInteger || 'N/A'}</span>
            <span style="color: #666;"><strong>🚗 车库:</strong> ${listing.GarageType || 'N/A'}</span>
          </div>
          ${type === 'sold' ? `
            <p style="margin: 8px 0; color: #666; font-size: 14px;">
              成交日期: ${listing.SoldEntryTimestamp ? new Date(listing.SoldEntryTimestamp).toLocaleDateString('zh-CN') : 'N/A'}
            </p>
          ` : `
            <p style="margin: 8px 0; color: #666; font-size: 14px;">
              上市日期: ${listing.OriginalEntryTimestamp ? new Date(listing.OriginalEntryTimestamp).toLocaleDateString('zh-CN') : 'N/A'}
            </p>
          `}
          <p style="margin: 15px 0 0 0;">
            <a href="${detailUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 20px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              查看详情
            </a>
          </p>
        </div>
      </div>
    </div>
  `;
}

// 发送邮件
async function sendAlertEmail(search, newListings, soldListings) {
  log(`=== 邮件发送 ===`);
  
  const transporter = nodemailer.createTransport(emailConfig);
  
  const emailHtml = generateEmailHtml(search, newListings, soldListings);
  
  if (!emailHtml) {
    log(`搜索 ${search.id} 没有新内容，跳过邮件发送`);
    return false;
  }
  
  const totalCount = newListings.length + soldListings.length;
  const searchName = search.name || '您的搜索';
  
  logDetail('邮件发送配置:', {
    search_id: search.id,
    search_name: searchName,
    new_listings_count: newListings.length,
    sold_listings_count: soldListings.length,
    total_count: totalCount,
    recipient: search.email,
    bcc: process.env.EMAIL_USER
  });
  
  const mailOptions = {
    from: emailConfig.auth.user,
    to: search.email,
    bcc: process.env.EMAIL_USER,
    headers: {'x-from': 'redahomes website search alerts'},
    subject: `🏡 ${searchName} - 发现 ${totalCount} 个房源更新 - Reda Homes`,
    html: emailHtml,
  };
  
  logDetail('邮件选项:', {
    from: mailOptions.from,
    to: mailOptions.to,
    subject: mailOptions.subject,
    html_length: emailHtml.length
  });
  
  try {
    log(`发送邮件到: ${search.email}, 搜索: ${searchName}`);
    const info = await transporter.sendMail(mailOptions);
    log(`邮件发送成功，ID: ${info.messageId}`);
    logDetail('邮件发送成功详情:', {
      message_id: info.messageId,
      response: info.response,
      accepted: info.accepted,
      rejected: info.rejected
    });
    return true;
  } catch (error) {
    log(`发送邮件失败:`, error.message);
    logDetail('邮件发送错误详情:', {
      search_id: search.id,
      recipient: search.email,
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

// 更新检查时间
async function updateLastCheckTime(connection, searchId) {
  log(`=== 更新检查时间 ===`);
  
  const query = `
    UPDATE user_searches 
    SET last_check_time = NOW() 
    WHERE id = ?
  `;
  
  logDetail('更新检查时间SQL:', {
    search_id: searchId,
    query: query
  });
  
  await connection.execute(query, [searchId]);
  log(`更新搜索 ${searchId} 的检查时间`);
}

// 主执行函数
async function runSearchAlerts() {
  let userConnection, mainConnection;
  const startTime = new Date();
  
  try {
    log('=== 搜索提醒脚本启动 ===');
    logDetail('脚本启动信息:', {
      start_time: startTime.toISOString(),
      user_db_config: {
        host: userDbConfig.host,
        database: userDbConfig.database,
        user: userDbConfig.user,
        port: userDbConfig.port
      },
      main_db_config: {
        host: dbConfig.host,
        database: dbConfig.database,
        user: dbConfig.user,
        port: dbConfig.port
      },
      email_config: {
        host: emailConfig.host,
        user: emailConfig.auth.user,
        port: emailConfig.port
      }
    });
    
    // 连接User数据库
    log('开始连接User数据库...');
    logDetail('User数据库连接配置:', {
      host: userDbConfig.host,
      port: userDbConfig.port,
      user: userDbConfig.user,
      database: userDbConfig.database,
      charset: userDbConfig.charset,
      timezone: userDbConfig.timezone,
      has_password: !!userDbConfig.password
    });
    
    try {
      userConnection = await mysql.createConnection(userDbConfig);
      log('User数据库连接成功');
      logDetail('User数据库连接详情:', {
        thread_id: userConnection.threadId,
        server_version: userConnection.serverVersion,
        connection_time: new Date().toISOString()
      });
    } catch (dbError) {
      log('User数据库连接失败:', dbError.message);
      logDetail('User数据库连接错误详情:', {
        error_code: dbError.code,
        error_errno: dbError.errno,
        error_sqlState: dbError.sqlState,
        error_sqlMessage: dbError.sqlMessage,
        error_message: dbError.message,
        error_stack: dbError.stack,
        db_config: {
          host: userDbConfig.host,
          port: userDbConfig.port,
          user: userDbConfig.user,
          database: userDbConfig.database
        }
      });
      throw dbError;
    }
    
    // 连接主数据库
    log('开始连接主数据库...');
    logDetail('主数据库连接配置:', {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      database: dbConfig.database,
      charset: dbConfig.charset,
      timezone: dbConfig.timezone,
      has_password: !!dbConfig.password
    });
    
    try {
      mainConnection = await mysql.createConnection(dbConfig);
      log('主数据库连接成功');
      logDetail('主数据库连接详情:', {
        thread_id: mainConnection.threadId,
        server_version: mainConnection.serverVersion,
        connection_time: new Date().toISOString()
      });
    } catch (dbError) {
      log('主数据库连接失败:', dbError.message);
      logDetail('主数据库连接错误详情:', {
        error_code: dbError.code,
        error_errno: dbError.errno,
        error_sqlState: dbError.sqlState,
        error_sqlMessage: dbError.sqlMessage,
        error_message: dbError.message,
        error_stack: dbError.stack,
        db_config: {
          host: dbConfig.host,
          port: dbConfig.port,
          user: dbConfig.user,
          database: dbConfig.database
        }
      });
      throw dbError;
    }
    
    // 获取需要检查的搜索
    const searches = await getActiveUserSearches(userConnection);
    
    if (searches.length === 0) {
      log('没有找到需要检查的搜索');
      return;
    }
    
    let emailsSent = 0;
    let skippedSearches = 0;
    let errorSearches = 0;
    let totalNewListings = 0;
    let totalSoldListings = 0;
    
    logDetail('开始处理搜索列表:', {
      total_searches: searches.length,
      searches: searches.map(s => ({
        id: s.id,
        user: s.email,
        search_name: s.name,
        email_alerts: s.email_alerts
      }))
    });
    
    for (const search of searches) {
      try {
        log(`=== 处理搜索 ID: ${search.id} ===`);
        log(`处理搜索 ID: ${search.id}, 用户: ${search.user_name || search.email}`);
        
        // 检查是否需要发送提醒
        if (!shouldSendAlert(search)) {
          log(`搜索 ${search.id} 暂时不需要发送提醒`);
          skippedSearches++;
          continue;
        }
        
        const lastCheckTime = search.last_check_time || search.created_at;
        log(`搜索 ${search.id} 上次检查时间: ${lastCheckTime}`);
        
        // 获取新上市和最近成交的房源
        const [newListings, soldListings] = await Promise.all([
          getNewListings(mainConnection, search, lastCheckTime),
          getRecentSoldListings(mainConnection, search, lastCheckTime)
        ]);
        
        totalNewListings += newListings.length;
        totalSoldListings += soldListings.length;
        
        logDetail('搜索结果:', {
          search_id: search.id,
          search_name: search.name,
          user: search.email,
          new_listings: newListings.length,
          sold_listings: soldListings.length,
          total_listings: newListings.length + soldListings.length
        });
        
        // 如果有新内容，发送邮件
        if (newListings.length > 0 || soldListings.length > 0) {
          const success = await sendAlertEmail(search, newListings, soldListings);
          if (success) {
            emailsSent++;
          }
        } else {
          log(`搜索 ${search.id} 没有新的房源更新`);
        }
        
        // 更新检查时间
        await updateLastCheckTime(userConnection, search.id);
        
        // 添加延迟避免发送过快
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        log(`处理搜索 ${search.id} 时出错:`, error.message);
        errorSearches++;
      }
    }
    
    log(`=== 搜索提醒任务完成 ===`);
    logDetail('任务完成统计:', {
      total_searches: searches.length,
      emails_sent: emailsSent,
      skipped_searches: skippedSearches,
      error_searches: errorSearches,
      total_new_listings: totalNewListings,
      total_sold_listings: totalSoldListings,
      execution_time: new Date() - startTime
    });
    
  } catch (error) {
    log('执行搜索提醒任务时出错:', error.message);
    throw error;
  } finally {
    if (userConnection) {
      await userConnection.end();
      log('User数据库连接已关闭');
    }
    if (mainConnection) {
      await mainConnection.end();
      log('主数据库连接已关闭');
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  runSearchAlerts().catch(error => {
    console.error('搜索提醒任务失败:', error);
    process.exit(1);
  });
}

module.exports = { runSearchAlerts };
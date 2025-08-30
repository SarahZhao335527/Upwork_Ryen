#!/usr/bin/env node

require('dotenv').config({ path: '.env.local' });
const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

// User数据库配置
const userDbConfig = {
  host: process.env.DB_USER_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER_USER || process.env.DB_USER || 'root',
  password: process.env.DB_USER_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DB_USER_NAME || 'User',
  port: process.env.DB_USER_PORT || process.env.DB_PORT || 3306,
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// 主数据库配置（用于查询房源）
const mainDbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'redahomes',
  port: process.env.DB_PORT || 3306,
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// 邮件配置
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

// 日志函数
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
  
  if (imageUrl && !imageUrl.match(/^https?:\/\//)) {
    imageUrl = `https://${imageUrl.replace(/^\/\//, '')}`;
  }
  
  return imageUrl;
}

// 获取需要检查的用户搜索
async function getActiveUserSearches(userConnection) {
  log('获取活跃的用户搜索...');
  
  const query = `
    SELECT 
      us.*,
      u.email,
      u.name as user_name,
      u.preferred_language
    FROM user_searches us
    JOIN users u ON us.user_id = u.id
    WHERE us.email_alerts IN ('daily', 'every_other_day', 'weekly')
    AND us.search_data IS NOT NULL
    AND us.is_active = TRUE
    AND u.status = 'active'
    AND u.email IS NOT NULL
  `;
  
  const [rows] = await userConnection.execute(query);
  log(`找到 ${rows.length} 个活跃搜索需要检查`);
  
  return rows;
}

// 检查搜索是否需要发送提醒
function shouldSendAlert(search) {
  const now = new Date();
  const lastCheck = search.last_check_time ? new Date(search.last_check_time) : new Date(search.created_at);
  const timeDiff = now - lastCheck;
  
  switch (search.email_alerts) {
    case 'daily':
      return timeDiff >= 24 * 60 * 60 * 1000; // 24小时
    case 'every_other_day':
      return timeDiff >= 48 * 60 * 60 * 1000; // 48小时
    case 'weekly':
      return timeDiff >= 7 * 24 * 60 * 60 * 1000; // 7天
    default:
      return false;
  }
}

// 获取新上市房源
async function getNewListings(mainConnection, search, lastCheckTime) {
  log(`检查新上市房源，搜索ID: ${search.id}`);
  
  try {
    const searchData = JSON.parse(search.search_data);
    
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
        longitude
      FROM listings_summary 
      WHERE ${polygonQuery}
      AND OriginalEntryTimestamp > ?
      AND MlsStatus IN ('Active', 'Coming Soon')
    `;
    
    let queryParams = [minLat, maxLat, minLng, maxLng, lastCheckTime];
    
    // 添加筛选条件
    if (filters.propertyTab === 'forSale') {
      baseQuery += ` AND TransactionType IN ('For Sale', 'For Sale Or Lease')`;
    } else if (filters.propertyTab === 'forRent') {
      baseQuery += ` AND TransactionType IN ('For Lease', 'For Sub-Lease')`;
    }
    
    // 价格范围
    if (filters.priceRange && filters.priceRange.min > 0) {
      baseQuery += ` AND ListPrice >= ?`;
      queryParams.push(filters.priceRange.min);
    }
    if (filters.priceRange && filters.priceRange.max < 5000000) {
      baseQuery += ` AND ListPrice <= ?`;
      queryParams.push(filters.priceRange.max);
    }
    
    // 房间数量
    if (filters.moreFilters?.bedrooms) {
      const bedrooms = parseInt(filters.moreFilters.bedrooms);
      if (bedrooms > 0) {
        baseQuery += ` AND BedroomsTotal >= ?`;
        queryParams.push(bedrooms);
      }
    }
    
    if (filters.moreFilters?.bathrooms) {
      const bathrooms = parseInt(filters.moreFilters.bathrooms);
      if (bathrooms > 0) {
        baseQuery += ` AND BathroomsTotalInteger >= ?`;
        queryParams.push(bathrooms);
      }
    }
    
    // 排序和限制
    baseQuery += ` ORDER BY OriginalEntryTimestamp ASC LIMIT 50`;
    
    log(`执行新上市查询，参数:`, queryParams);
    const [rows] = await mainConnection.execute(baseQuery, queryParams);
    
    log(`找到 ${rows.length} 个新上市房源`);
    return rows;
    
  } catch (error) {
    log(`获取新上市房源时出错:`, error.message);
    return [];
  }
}

// 获取最近成交房源
async function getRecentSoldListings(mainConnection, search, lastCheckTime) {
  log(`检查最近成交房源，搜索ID: ${search.id}`);
  
  try {
    const searchData = JSON.parse(search.search_data);
    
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
        longitude
      FROM listings_summary 
      WHERE ${polygonQuery}
      AND MlsStatus = 'Sold'
      AND SoldEntryTimestamp > ?
    `;
    
    let queryParams = [minLat, maxLat, minLng, maxLng, lastCheckTime];
    
    // 添加筛选条件
    if (filters.propertyTab === 'forSale') {
      baseQuery += ` AND TransactionType IN ('For Sale', 'For Sale Or Lease')`;
    }
    
    // 价格范围 (使用成交价格)
    if (filters.priceRange && filters.priceRange.min > 0) {
      baseQuery += ` AND ClosePrice >= ?`;
      queryParams.push(filters.priceRange.min);
    }
    if (filters.priceRange && filters.priceRange.max < 5000000) {
      baseQuery += ` AND ClosePrice <= ?`;
      queryParams.push(filters.priceRange.max);
    }
    
    // 房间数量
    if (filters.moreFilters?.bedrooms) {
      const bedrooms = parseInt(filters.moreFilters.bedrooms);
      if (bedrooms > 0) {
        baseQuery += ` AND BedroomsTotal >= ?`;
        queryParams.push(bedrooms);
      }
    }
    
    if (filters.moreFilters?.bathrooms) {
      const bathrooms = parseInt(filters.moreFilters.bathrooms);
      if (bathrooms > 0) {
        baseQuery += ` AND BathroomsTotalInteger >= ?`;
        queryParams.push(bathrooms);
      }
    }
    
    // 排序和限制
    baseQuery += ` ORDER BY SoldEntryTimestamp ASC LIMIT 50`;
    
    log(`执行最近成交查询，参数:`, queryParams);
    const [rows] = await mainConnection.execute(baseQuery, queryParams);
    
    log(`找到 ${rows.length} 个最近成交房源`);
    return rows;
    
  } catch (error) {
    log(`获取最近成交房源时出错:`, error.message);
    return [];
  }
}

// 生成邮件HTML内容
function generateEmailHtml(search, newListings = [], soldListings = []) {
  const searchName = search.search_name || '您的搜索';
  const totalCount = newListings.length + soldListings.length;
  const isEnglish = search.preferred_language === 'en';
  
  if (totalCount === 0) {
    return null;
  }
  
  // 多语言文本
  const texts = isEnglish ? {
    title: 'RedaHomes Search Alert',
    subtitle: `Found ${totalCount} property updates`,
    greeting: `Hello! Your saved search "${searchName}" has new property updates:`,
    newListings: `🏠 New Listings (${newListings.length})`,
    soldListings: `✅ Recently Sold Properties (${soldListings.length})`,
    price: 'Price',
    soldPrice: 'Sold Price',
    bedrooms: 'Bedrooms',
    bathrooms: 'Bathrooms',
    garage: 'Garage',
    listedDate: 'Listed Date',
    soldDate: 'Sold Date',
    viewDetails: 'View Details',
    tip: 'Tip: You can manage your email alert settings by visiting',
    mySearches: 'My Searches',
    contact: 'If you have any questions about these properties or need more information, please feel free to contact us!',
    team: 'RedaHomes Team'
  } : {
    title: 'RedaHomes 搜索提醒',
    subtitle: `为您找到了 ${totalCount} 个房源更新`,
    greeting: `您好！您保存的搜索 "${searchName}" 有新的房源更新：`,
    newListings: `🏠 新上市房源 (${newListings.length})`,
    soldListings: `✅ 最近成交房源 (${soldListings.length})`,
    price: '售价',
    soldPrice: '成交价',
    bedrooms: '卧室',
    bathrooms: '浴室',
    garage: '车库',
    listedDate: '上市日期',
    soldDate: '成交日期',
    viewDetails: '查看详情',
    tip: '提示：您可以随时访问',
    mySearches: '我的搜索',
    contact: '如果您对这些房源有任何疑问或需要更多信息，请随时联系我们！',
    team: 'RedaHomes Team'
  };
  
  // 处理新上市房源HTML
  const newListingsHtml = newListings.length > 0 ? `
    <h3 style="color: #28a745; margin: 30px 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid #28a745;">
      ${texts.newListings}
    </h3>
    ${newListings.map(listing => generateListingHtml(listing, 'new', texts)).join('')}
  ` : '';
  
  // 处理最近成交房源HTML
  const soldListingsHtml = soldListings.length > 0 ? `
    <h3 style="color: #dc3545; margin: 30px 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid #dc3545;">
      ${texts.soldListings}
    </h3>
    ${soldListings.map(listing => generateListingHtml(listing, 'sold', texts)).join('')}
  ` : '';
  
  return `
    <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #c0bbde 0%, #a8a3c6 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">${texts.title}</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">${texts.subtitle}</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; margin-bottom: 20px; color: #333;">
          ${texts.greeting}
        </p>
        
        ${newListingsHtml}
        ${soldListingsHtml}
        
        <div style="margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff;">
          <p style="margin: 0; color: #666;">
            💡 <strong>${texts.tip}</strong> 
            <a href="https://redahomes.ca/my-searches" style="color: #007bff; text-decoration: none;">${texts.mySearches}</a> 
            页面管理您的邮件提醒设置。
          </p>
        </div>
        
        <p style="margin-top: 30px; color: #666;">
          ${texts.contact}
        </p>
        
        <p style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; color: #666;">
          <strong>${texts.team}</strong><br>
          Email: ${process.env.EMAIL_USER}<br>
          Website: <a href="https://redahomes.ca" style="color: #007bff;">redahomes.ca</a>
        </p>
      </div>
    </div>
  `;
}

// 生成单个房源的HTML
function generateListingHtml(listing, type, texts) {
  const address = listing.Address || '地址未知';
  
  const imageUrl = processImageUrl(listing.MediaURL || `https://redahomes.ca/images/listings/g1-1.jpg`);
  const detailUrl = `https://redahomes.ca/single-v3/${listing.ListingKey}`;
  
  const statusColor = type === 'sold' ? '#dc3545' : '#28a745';
  const statusText = type === 'sold' ? (texts.price === 'Price' ? 'Sold' : '已成交') : (texts.price === 'Price' ? 'New Listing' : '新上市');
  const dateLabel = type === 'sold' ? texts.soldDate : texts.listedDate;
      const dateValue = type === 'sold' ? listing.SoldEntryTimestamp : listing.OriginalEntryTimestamp;
  
  // 处理价格显示
  let priceDisplay = '';
  if (type === 'sold') {
    // 已成交房源：显示上市价格和成交价格
    const listPrice = formatPrice(listing.ListPrice);
    const closePrice = formatPrice(listing.ClosePrice);
    priceDisplay = `
      <div style="margin: 8px 0;">
        <p style="margin: 4px 0; font-size: 14px; color: #666;">
          <strong>${texts.price}:</strong> <span style="text-decoration: line-through; color: #999;">${listPrice}</span>
        </p>
        <p style="margin: 4px 0; font-size: 16px; font-weight: bold; color: ${statusColor};">
          <strong>${texts.soldPrice}:</strong> ${closePrice}
        </p>
      </div>
    `;
  } else {
    // 新上市房源：只显示上市价格
    const listPrice = formatPrice(listing.ListPrice);
    let finalPrice = listPrice;
    if ((listing.TransactionType === 'For Lease' || listing.TransactionType === 'For Sub-Lease') && 
        parseFloat(listing.ListPrice) >= 100) {
      finalPrice += '/mo';
    }
    priceDisplay = `
      <p style="margin: 8px 0; font-size: 16px; font-weight: bold; color: ${statusColor};">
        <strong>${texts.price}:</strong> ${finalPrice}
      </p>
    `;
  }
  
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
          ${priceDisplay}
          <div style="display: flex; flex-wrap: wrap; gap: 15px; margin: 10px 0;">
            <span style="color: #666;"><strong>🛏️ ${texts.bedrooms}:</strong> ${listing.BedroomsTotal || 'N/A'}</span>
            <span style="color: #666;"><strong>🚿 ${texts.bathrooms}:</strong> ${listing.BathroomsTotalInteger || 'N/A'}</span>
            <span style="color: #666;"><strong>🚗 ${texts.garage}:</strong> ${listing.GarageType || 'N/A'}</span>
          </div>
          <p style="margin: 8px 0; color: #666; font-size: 14px;">
            ${dateLabel}: ${dateValue ? new Date(dateValue).toLocaleDateString(texts.price === 'Price' ? 'en-CA' : 'zh-CN') : 'N/A'}
          </p>
          <p style="margin: 15px 0 0 0;">
            <a href="${detailUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 20px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              ${texts.viewDetails}
            </a>
          </p>
        </div>
      </div>
    </div>
  `;
}

// 发送邮件并记录到User数据库
async function sendAlertEmail(userConnection, search, newListings, soldListings) {
  const transporter = nodemailer.createTransport(emailConfig);
  
  const emailHtml = generateEmailHtml(search, newListings, soldListings);
  
  if (!emailHtml) {
    log(`搜索 ${search.id} 没有新内容，跳过邮件发送`);
    return false;
  }
  
  const totalCount = newListings.length + soldListings.length;
  const searchName = search.search_name || '您的搜索';
  const isEnglish = search.preferred_language === 'en';
  
  const subject = isEnglish 
    ? `🏡 ${searchName} - Found ${totalCount} Property Updates - RedaHomes`
    : `🏡 ${searchName} - 发现 ${totalCount} 个房源更新 - RedaHomes`;
  
  const mailOptions = {
    from: emailConfig.auth.user,
    to: search.email,
    bcc: process.env.EMAIL_USER,
    headers: {'x-from': 'redahomes website search alerts'},
    subject: subject,
    html: emailHtml,
  };
  
  try {
    log(`发送邮件到: ${search.email}, 搜索: ${searchName}`);
    const info = await transporter.sendMail(mailOptions);
    log(`邮件发送成功，ID: ${info.messageId}`);
    
    // 记录邮件发送到User数据库
    await userConnection.execute(
      `INSERT INTO email_logs 
       (user_id, search_id, email_type, recipient_email, subject, content_preview, 
        listings_count, message_id, status, sent_at)
       VALUES (?, ?, 'search_alert', ?, ?, ?, ?, ?, 'sent', NOW())`,
      [
        search.user_id,
        search.id,
        search.email,
        subject,
        `${newListings.length} new listings, ${soldListings.length} sold properties`,
        totalCount,
        info.messageId
      ]
    );
    
    return true;
  } catch (error) {
    log(`发送邮件失败:`, error.message);
    
    // 记录失败的邮件到User数据库
    await userConnection.execute(
      `INSERT INTO email_logs 
       (user_id, search_id, email_type, recipient_email, subject, listings_count, 
        status, error_message, created_at)
       VALUES (?, ?, 'search_alert', ?, ?, ?, 'failed', ?, NOW())`,
      [
        search.user_id,
        search.id,
        search.email,
        subject,
        totalCount,
        error.message
      ]
    );
    
    throw error;
  }
}

// 更新检查时间
async function updateLastCheckTime(userConnection, searchId) {
  const query = `
    UPDATE user_searches 
    SET last_check_time = NOW() 
    WHERE id = ?
  `;
  
  await userConnection.execute(query, [searchId]);
  log(`更新搜索 ${searchId} 的检查时间`);
}

// 主执行函数
async function runSearchAlerts() {
  let userConnection, mainConnection;
  
  try {
    log('=== 开始执行搜索提醒任务 ===');
    
    // 连接User数据库
    userConnection = await mysql.createConnection(userDbConfig);
    log('User数据库连接成功');
    
    // 连接主数据库
    mainConnection = await mysql.createConnection(mainDbConfig);
    log('主数据库连接成功');
    
    // 获取需要检查的搜索
    const searches = await getActiveUserSearches(userConnection);
    
    if (searches.length === 0) {
      log('没有找到需要检查的搜索');
      return;
    }
    
    let emailsSent = 0;
    
    for (const search of searches) {
      try {
        log(`处理搜索 ID: ${search.id}, 用户: ${search.user_name || search.email}`);
        
        // 检查是否需要发送提醒
        if (!shouldSendAlert(search)) {
          log(`搜索 ${search.id} 暂时不需要发送提醒`);
          continue;
        }
        
        const lastCheckTime = search.last_check_time || search.created_at;
        log(`搜索 ${search.id} 上次检查时间: ${lastCheckTime}`);
        
        // 获取新上市和最近成交的房源
        const [newListings, soldListings] = await Promise.all([
          getNewListings(mainConnection, search, lastCheckTime),
          getRecentSoldListings(mainConnection, search, lastCheckTime)
        ]);
        
        // 如果有新内容，发送邮件
        if (newListings.length > 0 || soldListings.length > 0) {
          const success = await sendAlertEmail(userConnection, search, newListings, soldListings);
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
      }
    }
    
    log(`=== 搜索提醒任务完成，共发送 ${emailsSent} 封邮件 ===`);
    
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
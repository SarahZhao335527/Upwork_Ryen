import { pool } from '@/config/database';
import {getAuth} from '@clerk/nextjs/server'

// Global cache system - shared at server level
const globalCache = {
  data: {},
  timestamp: {},
  // Cache expiry time (milliseconds) - default 24 hours
  expiryTime: 24 * 60 * 60 * 1000,
  // Last update time
  lastUpdated: null,
  // Cache initialization status
  initialized: false,
  // Initializing status
  initializing: false,
  // Pending requests queue waiting for initialization
  pendingRequests: []
};

// Cache helper functions
function getCacheKey(from, to) {
  return `listings_${from}_${to}`;
}

function getFromGlobalCache(key) {
  const now = Date.now();
  if (globalCache.data[key] && globalCache.timestamp[key] && (now - globalCache.timestamp[key] < globalCache.expiryTime)) {
    return globalCache.data[key];
  }
  return null;
}

function saveToGlobalCache(key, data) {
  globalCache.data[key] = data;
  globalCache.timestamp[key] = Date.now();
  globalCache.lastUpdated = new Date().toISOString();
  console.log(`Global cache updated: ${key}, update time: ${globalCache.lastUpdated}`);
}

// Clean up expired cache
function cleanupExpiredCache() {
  const now = Date.now();
  let cleanedCount = 0;
  
  Object.keys(globalCache.timestamp).forEach(key => {
    if (now - globalCache.timestamp[key] >= globalCache.expiryTime) {
      delete globalCache.data[key];
      delete globalCache.timestamp[key];
      cleanedCount++;
    }
  });
  
  if (cleanedCount > 0) {
    console.log(`Cleaned up ${cleanedCount} expired cache items`);
  }
}

// Clean up expired cache every hour
setInterval(cleanupExpiredCache, 60 * 60 * 1000);

// Extract unique values from data
function extractUniqueValues(data, propertyName, defaultValues = []) {
  if (!Array.isArray(data) || data.length === 0) {
    return defaultValues;
  }
  
  const uniqueValues = new Set();
  
  data.forEach(item => {
    if (item[propertyName] && Array.isArray(item[propertyName])) {
      item[propertyName].forEach(value => {
        if (value && typeof value === 'string') {
          // Process values, remove quotes and brackets and other special characters
          const cleanValue = value.replace(/[\[\]'"]/g, '').trim();
          if (cleanValue) {
            uniqueValues.add(cleanValue);
          }
        }
      });
    }
  });
  
  return uniqueValues.size > 0 ? Array.from(uniqueValues) : defaultValues;
}

const sql300 = `select * from listings_summary where TransactionType = 'For Sale' and ContractStatus = 'Available' order by OriginalEntryTimestamp desc`;
const sql = `select * from listings_summary where ContractStatus = 'Available' or (ContractStatus = 'Unavailable' and MlsStatus in ('Leased', 'Sold', 'Sold Conditional')) order by OriginalEntryTimestamp desc`;

// Preload cache function
async function preloadCache() {
  if (globalCache.initializing) {
    console.log("Cache preloading is in progress, skipping duplicate initialization");
    return;
  }
  
  try {
    console.log("Starting cache preloading...");
    globalCache.initializing = true;

    // 优化预加载：减少单次请求量，提升性能
    const fromToPreload = [[1, 50], [51, 100], [101, 150]];

    for (const a of fromToPreload) {
        const cacheKey = getCacheKey(a[0], a[1]);
        console.log(`Preloading: ${a[0]}, ${a[1]} records`);

        const query = `${a[1] == 300 ? sql300 : sql} LIMIT ${a[1] - a[0] + 1} OFFSET ${a[0] - 1}`;
        const [rows] = await pool.query(query);
        
        const listingsData = rows.map(row => {
          let basement = [];
          if (row.Basement) {
            if (typeof row.Basement === 'string') {
              // Process string format, may contain brackets and quotes
              const cleanedString = row.Basement.replace(/[\[\]'"]/g, '');
              basement = cleanedString.split(',')
                .map(item => item.trim())
                .filter(item => item.length > 0); // Filter out empty strings
            } else if (Array.isArray(row.Basement)) {
              // Process array format, ensure each element is a clean string
              basement = row.Basement
                .map(item => {
                  if (item && typeof item === 'string') {
                    return item.replace(/[\[\]'"]/g, '').trim();
                  }
                  return '';
                })
                .filter(item => item.length > 0); // Filter out empty strings
            }
          }
          
          return {
            id: row.ListingKey,
            title: row.Address || "Property",
            city: row.City || "Unknown",
            price: row.OriginalListPrice || "100000",
            forRent: row.TransactionType === "For Lease" || row.TransactionType === "For Sub-Lease",
            propertyType: row.PropertyType || "Houses",
            propertySubType: row.PropertySubType || "",
            bedrooms: row.BedroomsTotal || 3,
            bathrooms: row.BathroomsTotalInteger || 2,
            basement: basement,
            lat: row.latitude,
            long: row.longitude,
            thumbnail: row.MediaURL,
            TransactionType: row.TransactionType,
            MlsStatus: row.MlsStatus,
            ContractStatus: row.ContractStatus,
            ListPrice: row.ListPrice,
            OriginalListPrice: row.OriginalListPrice,
            ClosePrice: row.ClosePrice,
            PurchaseContractDate: row.PurchaseContractDate,
            OriginalEntryTimestamp: row.OriginalEntryTimestamp,
            GarageType: row.GarageType || 'Unknown',
            IsIDX: row.IsIDX
          };
        });

        let listingsData2 = null
        if(a[1] > 300) {
          const cachedData = getFromGlobalCache(getCacheKey(1, 300));
          listingsData2 = listingsData.filter((item) => !cachedData.listings.some((ele) => ele.id === item.id));
        }

        // Save to cache
        const responseData = {
          listings: listingsData2 ?? listingsData,
          filterMetadata: {
            basementTypes: extractUniqueValues(listingsData, 'basement', ['Finished', 'Unfinished', 'Partial']),
          },
          fromCache: false
        };
        
        saveToGlobalCache(cacheKey, responseData);
        console.log(`Preloading: Cached ${cacheKey}`);
    }
    console.log("Cache preloading complete");
    globalCache.initialized = true;
    
    // Process pending requests
    if (globalCache.pendingRequests.length > 0) {
      console.log(`Processing ${globalCache.pendingRequests.length} pending requests`);
      globalCache.pendingRequests.forEach(({ resolve }) => {
        resolve();
      });
      globalCache.pendingRequests = [];
    }
  } catch (error) {
    console.error("Cache preloading failed:", error);
  } finally {
    globalCache.initializing = false;
  }
}

// Preload cache on server startup
preloadCache();

// Wait for cache initialization to complete
function waitForCacheInitialization() {
  return new Promise((resolve) => {
    if (globalCache.initialized) {
      resolve();
    } else {
      console.log("Waiting for cache initialization to complete...");
      globalCache.pendingRequests.push({ resolve });
    }
  });
}

export default async function handler(req, res) {
  let userId = null;
  
  try {
    // 尝试获取用户ID，但不强制要求
    const authResult = getAuth(req);
    userId = authResult?.userId;
  } catch (error) {
    console.log('用户未登录或认证失败，继续处理请求');
  }
  
  // If request includes force refresh parameter, clear cache and reinitialize
  if (req.query.refresh === 'true') {
    console.log("Received force refresh request, clearing global cache and reinitializing");
    globalCache.data = {};
    globalCache.timestamp = {};
    globalCache.initialized = false;
    globalCache.lastUpdated = new Date().toISOString();
    
    // Reinitialize cache
    preloadCache();
  }
  
  // 添加分页限制以提升性能
  const from = parseInt(req.query.from) || 1;
  const to = parseInt(req.query.to) || 50; // 默认50条记录
  
  // 限制单次请求最大记录数为100条
  const maxRecords = 100;
  const requestedRecords = to - from + 1;
  
  if(!from || !to) {
    res.status(500).json({error: 'invalid param'});
    return;
  }
  
  if (requestedRecords > maxRecords) {
    res.status(400).json({
      error: `Maximum ${maxRecords} records per request. Requested: ${requestedRecords}`,
      suggestion: 'Use pagination with smaller page sizes for better performance'
    });
    return;
  }
  
  try {
    console.log(`Requested: ${from}, ${to} records`);
    console.log(`Global cache status: Last update time ${globalCache.lastUpdated || 'never'}, Cache item count: ${Object.keys(globalCache.data).length}, Initialization status: ${globalCache.initialized ? 'complete' : 'incomplete'}`);
    
    // If cache is not initialized, wait for initialization to complete or timeout
    if (!globalCache.initialized) {
      const timeoutPromise = new Promise(resolve => setTimeout(resolve, 3000)); // 3 second timeout
      await Promise.race([waitForCacheInitialization(), timeoutPromise]);
    }
    
    // Check if data is in global cache
    const cacheKey = getCacheKey(from, to);
    const cachedData = getFromGlobalCache(cacheKey);
    if(cachedData) {
      let cachedData2 = cachedData
      /*
      if(userId == null) {
        cachedData2 = {...cachedData}
        cachedData2.listings.forEach(i => {
          if((i.MlsStatus == 'Sold' || i.MlsStatus == 'Leased')) {
            i.title = '******'
            i.ClosePrice = '******'
            i.PurchaseContractDate = '******'
          }
        })
      }*/
      res.setHeader('Cache-Control', 'no-store')
      return res.status(200).json({
        ...cachedData2,
        fromCache: true,
        cacheUpdated: globalCache.lastUpdated
      });
    }
    
    console.log("Global cache miss, getting data from database");
    const query = `${to == 300 ? sql300 : sql} LIMIT ${to - from + 1} OFFSET ${from - 1}`;
    
    // Try to connect to database
    let connection;
    try {
      connection = await pool.getConnection();
    } catch (connError) {
      console.error("Database connection failed:", connError);
      throw new Error(`Database connection failed: ${connError.message}`);
    }
    
    // Execute query
    let rows;
    try {
      [rows] = await connection.query(query);
      console.log(`Query returned ${rows.length} records`);
    } catch (queryError) {
      console.error("Main query execution failed:", queryError);
      throw new Error(`Main query execution failed: ${queryError.message}`);
    } finally {
      connection.release();
    }
    
    // Process query results
    const listingsData = rows.map((row) => {
      // Process parking features and basement data
      let basement = [];
      if (row.Basement) {
        if (typeof row.Basement === 'string') {
          // Process string format, may contain brackets and quotes
          const cleanedString = row.Basement.replace(/[\[\]'"]/g, '');
          basement = cleanedString.split(',')
            .map(item => item.trim())
            .filter(item => item.length > 0); // Filter out empty strings
        } else if (Array.isArray(row.Basement)) {
          // Process array format, ensure each element is a clean string
          basement = row.Basement
            .map(item => {
              if (item && typeof item === 'string') {
                return item.replace(/[\[\]'"]/g, '').trim();
              }
              return '';
            })
            .filter(item => item.length > 0); // Filter out empty strings
        }
      }
      
      return {
        id: row.ListingKey,
        title: row.Address,
        city: row.City || "Unknown",
        price: row.OriginalListPrice || "100000",
        forRent: row.TransactionType === "For Lease" || row.TransactionType === "For Sub-Lease",
        propertyType: row.PropertyType || "Houses",
        propertySubType: row.PropertySubType || "",
        bedrooms: row.BedroomsTotal || 3,
        bathrooms: row.BathroomsTotalInteger || 2,
        basement: basement,
        lat: row.latitude,
        long: row.longitude,
        thumbnail: row.MediaURL,
        TransactionType: row.TransactionType,
        MlsStatus: row.MlsStatus,
        ContractStatus: row.ContractStatus,
        ListPrice: row.ListPrice,
        OriginalListPrice: row.OriginalListPrice,
        ClosePrice: row.ClosePrice,
        PurchaseContractDate: row.PurchaseContractDate,
        OriginalEntryTimestamp: row.OriginalEntryTimestamp,
        GarageType: row.GarageType || 'Unknown',
        IsIDX: row.IsIDX
      };
    });

    let listingsData2 = null
    if(to > 300) {
      const cachedData = getFromGlobalCache(getCacheKey(1, 300))
      listingsData2 = listingsData.filter((item) => !cachedData.listings.some((ele) =>  ele.id === item.id))
    }
    
    // Build response data
    const responseData = {
      listings: listingsData2 ?? listingsData,
      filterMetadata: {
        basementTypes: extractUniqueValues(listingsData, 'basement', ['Finished', 'Unfinished', 'Partial']),
      },
      fromCache: false
    };
    
    // Save to global cache
    saveToGlobalCache(cacheKey, responseData);
    
    // Return data
    let responseData2 = responseData
    /*
    if(userId == null) {
      responseData2 = {...responseData}
      responseData2.listings.forEach(i => {
        if((i.MlsStatus == 'Sold' || i.MlsStatus == 'Leased')) {
          i.title = '******'
          i.ClosePrice = '******'
          i.PurchaseContractDate = '******'
        }
      })
    }
    */
    res.setHeader('Cache-Control', 'no-store')
    res.status(200).json({
      ...responseData2,
      cacheUpdated: globalCache.lastUpdated
    });
    
  } catch (error) {
    console.error('Error getting property data:', error);
    
    // Return error message
    res.status(500).json({ 
      error: 'Failed to get data', 
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
} 
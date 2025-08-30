import { pool } from '@/config/database';
import { getAuth } from '@clerk/nextjs/server';

// Build WHERE clause based on filters
function buildWhereClause(filters) {
  const conditions = [];
  const params = [];

  // Base conditions - always applied
  conditions.push('(ContractStatus = ? OR (ContractStatus = ? AND MlsStatus IN (?, ?, ?)))');
  params.push('Available', 'Unavailable', 'Leased', 'Sold', 'Sold Conditional');

  // Search filtering
  if (filters.search) {
    conditions.push('(ListingKey LIKE ? OR Address LIKE ? OR City LIKE ?)');
    const searchPattern = `%${filters.search}%`;
    params.push(searchPattern, searchPattern, searchPattern);
  }

  // Property Tab filtering (replaces transaction type + status)
  if (filters.propertyTab) {
    switch (filters.propertyTab) {
      case 'forSale':
        conditions.push('TransactionType = ? AND ContractStatus = ?');
        params.push('For Sale', 'Available');
        break;
      case 'sold':
        conditions.push('TransactionType = ? AND MlsStatus = ?');
        params.push('For Sale', 'Sold');
        break;
      case 'forLease':
        conditions.push('TransactionType = ? AND ContractStatus = ?');
        params.push('For Lease', 'Available');
        break;
      case 'leased':
        conditions.push('TransactionType = ? AND MlsStatus = ?');
        params.push('For Lease', 'Leased');
        break;
    }
  }

  // Transaction type filtering (fallback for older components)
  if (filters.transactionType && filters.transactionType !== 'All') {
    if (filters.transactionType === 'For Sale') {
      conditions.push('TransactionType = ?');
      params.push('For Sale');
    } else if (filters.transactionType === 'For Lease') {
      conditions.push('TransactionType IN (?, ?)');
      params.push('For Lease', 'For Sub-Lease');
    }
  }

  // Contract status filtering (fallback for older components)
  if (filters.contractStatus && filters.contractStatus !== 'all') {
    conditions.push('ContractStatus = ?');
    params.push(filters.contractStatus);
  }

  // Price range filtering
  if (filters.priceRange) {
    if (filters.priceRange.min > 0) {
      conditions.push('OriginalListPrice >= ?');
      params.push(filters.priceRange.min);
    }
    if (filters.priceRange.max < 10000000) {
      conditions.push('OriginalListPrice <= ?');
      params.push(filters.priceRange.max);
    }
  }

  // Property type filtering
  if (filters.propertyType) {
    if (filters.propertyType.type) {
      conditions.push('PropertyType = ?');
      params.push(filters.propertyType.type);
      
      // Property subtype filtering
      if (filters.propertyType.subTypes && filters.propertyType.subTypes.length > 0) {
        const subTypePlaceholders = filters.propertyType.subTypes.map(() => '?').join(',');
        conditions.push(`PropertySubType IN (${subTypePlaceholders})`);
        params.push(...filters.propertyType.subTypes);
      }
    }
  }

  // More filters
  if (filters.moreFilters) {
    // Bedrooms filtering
    if (filters.moreFilters.bedrooms) {
      conditions.push('BedroomsTotal >= ?');
      params.push(parseInt(filters.moreFilters.bedrooms));
    }

    // Bathrooms filtering
    if (filters.moreFilters.bathrooms) {
      conditions.push('BathroomsTotalInteger >= ?');
      params.push(parseInt(filters.moreFilters.bathrooms));
    }

    // Garage/Parking filtering
    if (filters.moreFilters.garageParking && filters.moreFilters.garageParking.length > 0) {
      // This needs to be handled based on the garage type mapping from filterConfig
      const garagePlaceholders = filters.moreFilters.garageParking.map(() => '?').join(',');
      conditions.push(`GarageType IN (${garagePlaceholders})`);
      params.push(...filters.moreFilters.garageParking);
    }

    // Basement filtering - requires special handling since it's an array field
    if (filters.moreFilters.basement && filters.moreFilters.basement.length > 0) {
      const basementConditions = filters.moreFilters.basement.map(() => 'Basement LIKE ?').join(' OR ');
      conditions.push(`(${basementConditions})`);
      filters.moreFilters.basement.forEach(basementType => {
        params.push(`%${basementType}%`);
      });
    }
  }

  // Time filtering
  if (filters.timeFilter && filters.timeFilter.period && filters.timeFilter.period !== 'all') {
    const period = filters.timeFilter.period;
    
    // For listing date filters
    if (period.startsWith('last')) {
      const days = parseInt(period.replace('last', '').replace('days', ''));
      conditions.push('OriginalEntryTimestamp >= DATE_SUB(NOW(), INTERVAL ? DAY)');
      params.push(days);
    } else if (period.startsWith('more')) {
      const days = parseInt(period.replace('more', '').replace('days', ''));
      conditions.push('OriginalEntryTimestamp <= DATE_SUB(NOW(), INTERVAL ? DAY)');
      params.push(days);
    } else if (period.match(/^\d{4}$/)) {
      // Year filter for sold/leased properties
      const year = parseInt(period);
      conditions.push('YEAR(PurchaseContractDate) = ?');
      params.push(year);
    } else if (period.match(/^\d+$/)) {
      // Days filter for sold/leased properties
      const days = parseInt(period);
      conditions.push('PurchaseContractDate >= DATE_SUB(NOW(), INTERVAL ? DAY)');
      params.push(days);
    }
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params
  };
}

// Build ORDER BY clause
function buildOrderClause(filters) {
  // Default ordering
  return 'ORDER BY OriginalEntryTimestamp DESC';
}

// Process basement data
function processBasementData(basementStr) {
  if (!basementStr) return [];
  
  if (typeof basementStr === 'string') {
    const cleanedString = basementStr.replace(/[\[\]'"]/g, '');
    return cleanedString.split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
  } else if (Array.isArray(basementStr)) {
    return basementStr
      .map(item => {
        if (item && typeof item === 'string') {
          return item.replace(/[\[\]'"]/g, '').trim();
        }
        return '';
      })
      .filter(item => item.length > 0);
  }
  
  return [];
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
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Parse filters from query parameters
    const filters = {};
    
    // Parse page and pageSize
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    
    // Parse search
    if (req.query.search) {
      filters.search = req.query.search;
    }
    
    // Parse propertyTab
    if (req.query.propertyTab) {
      filters.propertyTab = req.query.propertyTab;
    }
    
    // Parse transaction type (fallback)
    if (req.query.transactionType) {
      filters.transactionType = req.query.transactionType;
    }
    
    // Parse contract status (fallback)
    if (req.query.contractStatus) {
      filters.contractStatus = req.query.contractStatus;
    }
    
    // Parse price range
    if (req.query.priceMin || req.query.priceMax) {
      filters.priceRange = {
        min: parseInt(req.query.priceMin) || 0,
        max: parseInt(req.query.priceMax) || 10000000
      };
    }
    
    // Parse property type
    if (req.query.propertyType) {
      filters.propertyType = {
        type: req.query.propertyType,
        subTypes: req.query.propertySubTypes ? req.query.propertySubTypes.split(',') : []
      };
    }
    
    // Parse more filters
    const moreFilters = {};
    if (req.query.bedrooms) moreFilters.bedrooms = req.query.bedrooms;
    if (req.query.bathrooms) moreFilters.bathrooms = req.query.bathrooms;
    if (req.query.garageParking) moreFilters.garageParking = req.query.garageParking.split(',');
    if (req.query.basement) moreFilters.basement = req.query.basement.split(',');
    
    if (Object.keys(moreFilters).length > 0) {
      filters.moreFilters = moreFilters;
    }
    
    // Parse time filter
    if (req.query.timePeriod) {
      filters.timeFilter = {
        period: req.query.timePeriod
      };
    }

    console.log('Server-side filters:', filters);
    
    // Build SQL query
    const { whereClause, params } = buildWhereClause(filters);
    const orderClause = buildOrderClause(filters);
    
    // Count total records
    const countQuery = `SELECT COUNT(*) as total FROM listings_summary ${whereClause}`;
    const [countResult] = await pool.query(countQuery, params);
    const totalRecords = countResult[0].total;
    
    // Get filtered data with pagination
    const offset = (page - 1) * pageSize;
    const dataQuery = `
      SELECT * FROM listings_summary 
      ${whereClause} 
      ${orderClause} 
      LIMIT ? OFFSET ?
    `;
    
    const [rows] = await pool.query(dataQuery, [...params, pageSize, offset]);
    
    console.log(`Server-side filtering: ${totalRecords} total records, returning ${rows.length} records for page ${page}`);
    
    // Process query results
    const listingsData = rows.map((row) => {
      const basement = processBasementData(row.Basement);
      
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
    
    // Build pagination info
    const totalPages = Math.ceil(totalRecords / pageSize);
    
    // Response data
    const responseData = {
      listings: listingsData,
      pagination: {
        currentPage: page,
        pageSize: pageSize,
        totalRecords: totalRecords,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      filterMetadata: {
        basementTypes: ['Finished', 'Unfinished', 'Partial', 'Apartment', 'Crawl Space', 'Full', 'Half', 'None', 'Partially Finished', 'Separate Entrance', 'Walk Out', 'Walk-Up']
      },
      fromServerFilter: true,
      appliedFilters: filters
    };
    
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(responseData);
    
  } catch (error) {
    console.error('Error in server-side filtering:', error);
    
    res.status(500).json({ 
      error: 'Failed to filter data on server', 
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
} 
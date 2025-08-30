const filterConfig = {
  // 搜索框配置
  searchFilter: {
    type: 'search',
    fields: ['ListingKey', 'Address', 'PostCode', 'Neighbourhood'],
    placeholder: 'Search by listing ID, address, postcode or neighbourhood'
  },

  // 新的Tab配置 - 替换原有的交易类型和状态筛选
  propertyTab: {
    type: 'tab',
    options: [
      { value: 'forSale', label: 'For Sale', transactionType: 'For Sale', status: 'Available', mlsStatus: null },
      { value: 'sold', label: 'Sold', transactionType: 'For Sale', status: null, mlsStatus: 'Sold' },
      { value: 'forLease', label: 'For Lease', transactionType: 'For Lease', status: 'Available', mlsStatus: null },
      { value: 'leased', label: 'Leased', transactionType: 'For Lease', status: null, mlsStatus: 'Leased' }
    ],
    defaultValue: 'forSale'
  },

  // 时间筛选配置 - 根据Tab类型显示不同的选项
  timeFilter: {
    type: 'dropdown',
    defaultValue: {
      period: 'all'
    },
    // For Sale 和 For Lease 的时间选项
    listingDateOptions: [
      { value: 'last1days', label: 'Last 1 days' },
      { value: 'last3days', label: 'Last 3 days' },
      { value: 'last7days', label: 'Last 7 days' },
      { value: 'last30days', label: 'Last 30 days' },
      { value: 'last90days', label: 'Last 90 days' },
      { value: 'all', label: 'Listing date - All' },
      { value: 'more15days', label: 'More than 15 days' },
      { value: 'more30days', label: 'More than 30 days' },
      { value: 'more60days', label: 'More than 60 days' },
      { value: 'more90days', label: 'More than 90 days' }
    ],
    // Sold 和 Leased 的时间选项
    transactionDateOptions: [
      { value: '7', label: 'Last 7 days' },
      { value: '14', label: 'Last 14 days' },
      { value: '30', label: 'Last 30 days' },
      { value: '90', label: 'Last 90 days' },
      { value: '180', label: 'Last 180 days' },
      { value: '360', label: 'Last 360 days' },
      { value: '2025', label: 'Year 2025' },
      { value: '2024', label: 'Year 2024' },
      { value: '2023', label: 'Year 2023' }
    ]
  },

  // 保留原有的交易类型配置（用于兼容性）
  transactionType: {
    type: 'radio',
    options: [
      { value: 'For Sale', label: 'For Sale' },
      { value: 'For Lease', label: 'For Lease' }
    ],
    defaultValue: 'For Sale'
  },

  // 保留原有的合同状态配置（用于兼容性）
  contractStatus: {
    type: 'radio',
    options: [
      { value: 'Available', label: 'Active' },
      { value: 'Unavailable', label: 'Inactive' }
    ],
    defaultValue: 'Available'
  },

  // 保留原有的合并状态过滤器配置（用于兼容性）
  combinedStatus: {
    type: 'dropdown',
    defaultValue: {
      status: 'active',
      period: 'all'
    },
    statusOptions: [
      { value: 'active', label: 'Listing Date' }
    ],
    periodOptions: [
      { value: 'last1days', label: 'Last 1 days' },
      { value: 'last3days', label: 'Last 3 days' },
      { value: 'last7days', label: 'Last 7 days' },
      { value: 'last30days', label: 'Last 30 days' },
      { value: 'last90days', label: 'Last 90 days' },
      { value: 'all', label: 'Listing date - All' },
      { value: 'more15days', label: 'More than 15 days' },
      { value: 'more30days', label: 'More than 30 days' },
      { value: 'more60days', label: 'More than 60 days' },
      { value: 'more90days', label: 'More than 90 days' }
    ]
  },

  // 保留原有的销售状态过滤器配置（用于兼容性）
  soldStatus: {
    type: 'dropdown',
    defaultValue: {
      enabled: false,
      period: '90'
    },
    options: [
      { value: '7', label: 'Last 7 days' },
      { value: '14', label: 'Last 14 days' },
      { value: '30', label: 'Last 30 days' },
      { value: '90', label: 'Last 90 days' },
      { value: '180', label: 'Last 180 days' },
      { value: '360', label: 'Last 360 days' },
      { value: '2025', label: 'Year 2025' },
      { value: '2024', label: 'Year 2024' },
      { value: '2023', label: 'Year 2023' }
    ]
  },

  // 房产类型配置
  propertyType: {
    type: 'multiSelect',
    defaultValue: {
      type: '',
      subTypes: []
    },
    // 数据将由CSV解析动态填充
    options: {
      types: [
        "Residential Freehold",
        "Residential Condo & Other",
        "Commercial"
      ],
      subTypesByType: {
        "Residential Freehold": [
          "Detached", "Att/Row/Townhouse", "Semi-Detached", "Vacant Land", 
          "Duplex", "Triplex", "Fourplex", "Multiplex", "Rural Residential", 
          "MobileTrailer", "Other", "Link", "Farm", "Modular Home"
        ],
        "Residential Condo & Other": [
          "Condo Apartment", "Condo Townhouse", "Detached Condo", 
          "Semi-Detached Condo", "Parking Space", "Common Element Condo", 
          "Other", "Co-op Apartment", "Leasehold Condo"
        ],
        "Commercial": [
          "Sale Of Business", "Land", "Commercial Retail", "Investment", 
          "Industrial", "Office", "Store W Apt/Office", "Farm"
        ]
      }
    }
  },

  // 价格范围配置
  price: {
    type: 'range',
    min: 0,
    max: 5000000,
    step: 50000
  },

  // More filters配置
  moreFilters: {
    bedrooms: {
      type: 'select',
      options: [
        { value: '1', label: '1+' },
        { value: '2', label: '2+' },
        { value: '3', label: '3+' },
        { value: '4', label: '4+' },
        { value: '5', label: '5+' },
        { value: '6', label: '6+' },
        { value: '7', label: '7+' }
      ]
    },
    bathrooms: {
      type: 'select',
      options: [
        { value: '1', label: '1+' },
        { value: '2', label: '2+' },
        { value: '3', label: '3+' },
        { value: '4', label: '4+' },
        { value: '5', label: '5+' },
        { value: '6', label: '6+' },
        { value: '7', label: '7+' }
      ]
    },
    garageParking: {
      type: 'select',
      label: 'Parking',
      options: [
        {label: 'Attached', value: 'Attached'},
        {label: 'Underground', value: 'Underground'},
        {label: 'None', value: 'None'},
        {label: 'Detached', value: ['Detached', 'Single Detached', 'Double Detached']},
        {label: 'Public', value: 'Public'},
        {label: 'Not Specified', value: null},
        {label: 'Carport', value: 'Carport'},
        {label: 'Unknown', value: 'Unknown'},
        {label: 'Built-In', value: 'Built-In'},
        {label: 'Street', value: 'Street'},
        {label: 'Outside/Surface', value: ['Outside/Surface', 'Surface']},
        {label: 'Other', value: ['Other', 'Covered', 'In/Out', 'Plaza', 'Lane', 'Visitor', 'Reserved/Assignd', 'Pay']},
      ]
    },
    basement: {
      type: 'select',
      options: [
        { value: 'Apartment', label: 'Apartment' },
        { value: 'Crawl Space', label: 'Crawl Space' },
        { value: 'Finished', label: 'Finished' },
        { value: 'Full', label: 'Full' },
        { value: 'Half', label: 'Half' },
        { value: 'None', label: 'None' },
        { value: 'Partially Finished', label: 'Partially Finished' },
        { value: 'Separate Entrance', label: 'Separate Entrance' },
        { value: 'Unfinished', label: 'Unfinished' },
        { value: 'Walk Out', label: 'Walk Out' },
        { value: 'Walk-Up', label: 'Walk-Up' }
      ]
    },
    soldPeriod: {
      type: 'select',
      options: [
        { value: '30', label: '30 days' },
        { value: '90', label: '90 days' },
        { value: '180', label: '180 days' },
        { value: '2025', label: 'Year 2025' },
        { value: '2024', label: 'Year 2024' },
        { value: '2023', label: 'Year 2023' },
        { value: '2022', label: 'Year 2022' }
      ]
    },
    priceRange: {
      min: 0,
      max: 5000000
    }
  }
};

module.exports = filterConfig; 
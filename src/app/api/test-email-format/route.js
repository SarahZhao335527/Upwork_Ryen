import { NextResponse } from 'next/server';

// 从邮件脚本中导入邮件生成函数
function formatPrice(price) {
  if (!price || price === '0' || price === '') return 'N/A';
  const numPrice = parseFloat(price);
  if (numPrice >= 1000000) {
    return `$${(numPrice / 1000000).toFixed(1)}M`;
  } else if (numPrice >= 1000) {
    return `$${(numPrice / 1000).toFixed(0)}K`;
  } else {
    return `$${numPrice.toFixed(0)}`;
  }
}

function processImageUrl(imageUrl) {
  if (!imageUrl) return 'https://redahomes.ca/images/listings/g1-1.jpg';
  if (imageUrl.startsWith('http')) return imageUrl;
  return `https://redahomes.ca${imageUrl}`;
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
  const address = [
    listing.StreetNumber,
    listing.StreetName,
    listing.StreetSuffix,
    listing.City,
    listing.StateOrProvince
  ].filter(Boolean).join(' ');
  
  const imageUrl = processImageUrl(listing.image || `https://redahomes.ca/images/listings/g1-1.jpg`);
  const detailUrl = `https://redahomes.ca/single-v3/${listing.ResourceRecordKey}`;
  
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

export async function POST(request) {
  try {
    const { search, newListings, soldListings } = await request.json();
    
    const emailHtml = generateEmailHtml(search, newListings, soldListings);
    
    if (!emailHtml) {
      return NextResponse.json({ 
        success: false, 
        error: 'No content to generate email' 
      });
    }
    
    return NextResponse.json({ 
      success: true, 
      html: emailHtml 
    });
    
  } catch (error) {
    console.error('Error generating test email:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
} 
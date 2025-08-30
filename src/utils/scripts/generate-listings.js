const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function generateListings() {
  let connection;
  let schoolConnection;
  
 
    // 获取PropertyLocation记录
    const [locations] = await connection.execute(
      'SELECT ListingKey, Address, StreetNumber, StreetName, PostCode, City, CityRegion FROM PropertyLocation LIMIT 110'
    );
    
    const listings = [];
    
    // 获取所有唯一的PropertyType和PropertySubType组合
    const [propertyTypes] = await connection.execute(
      'SELECT DISTINCT PropertyType, PropertySubType FROM Property WHERE PropertyType IS NOT NULL ORDER BY PropertyType, PropertySubType'
    );
    
    // 获取所有唯一的GarageType
    const [garageTypes] = await connection.execute(
      'SELECT DISTINCT GarageType FROM Property WHERE GarageType IS NOT NULL ORDER BY GarageType'
    );
    
    // 获取所有唯一的Basement类型
    const [basementTypes] = await connection.execute(
      'SELECT DISTINCT Basement FROM Property WHERE Basement IS NOT NULL ORDER BY Basement'
    );
    
    for (let i = 0; i < locations.length; i++) {
      const location = locations[i];
      const listingKey = location.ListingKey;
      
      // 获取Property表数据
      const [properties] = await connection.execute(
        'SELECT BedroomsTotal, BathroomsTotalInteger, OriginatingSystemKey, PropertyType, PropertySubType, GarageType, Basement, DDFYN, PrivateRemarks, PublicRemarks, ID, LotWidth, LotDepth, ParkingFeatures FROM Property WHERE ListingKey = ?',
        [listingKey]
      );
      
      // 获取PropertyTransaction表数据
      const [transactions] = await connection.execute(
        'SELECT OriginalListPrice, TransactionType, ContractStatus, DaysOnMarket, CloseDate, ExpirationDate, TerminatedDate, TaxYear, TaxAnnualAmount, SoldEntryTimestamp, OriginalEntryTimestamp FROM PropertyTransaction WHERE ListingKey = ?',
        [listingKey]
      );
      
      // 获取PropertyMedia表数据
      const [media] = await connection.execute(
        'SELECT MediaURL, MediaOrder, ImageSizeDescription FROM PropertyMedia WHERE ResourceRecordKey = ? ORDER BY MediaOrder ASC, FIELD(ImageSizeDescription, "LargestNoWatermark", "Largest", "Large", "Medium", "Thumbnail")',
        [listingKey]
      );

      const mediaList = [];
      let target = 0, current = -1;
      for (let i = 0; i < media.length; i++) {
        if(target <= media[i].MediaOrder && current !== media[i].MediaOrder) {
          if(media[i].ImageSizeDescription !== 'Thumbnail') mediaList.push(media[i]);
          current = media[i].MediaOrder;
          target = current + 1;
        }
      }

      const cleanMediaList = mediaList.map(({ ImageSizeDescription, ...rest }) => rest);
      
      // 获取geo_info表数据
      const [geoInfo] = await schoolConnection.execute(
        'SELECT Lantitude, Longtitude FROM geo_info WHERE listing_key = ?',
        [listingKey]
      );
      
      // 处理特征数据
      let features = [];
      if (properties.length > 0 && properties[0].PrivateRemarks) {
        // 将PrivateRemarks拆分为特征数组
        const remarks = properties[0].PrivateRemarks.toString();
        features = remarks.split(/[,;.]/).filter(item => item.trim().length > 0).map(item => item.trim());
        // 限制特征数量为10个
        features = features.slice(0, 10);
      }
      
      // 处理标签数据
      let tags = [];
      if (properties.length > 0 && properties[0].FoundationDetails) {
        const foundationDetails = properties[0].FoundationDetails.toString();
        tags = foundationDetails.split(/[,;.]/).filter(item => item.trim().length > 0).map(item => item.trim());
        // 限制标签数量为3个
        tags = tags.slice(0, 3);
      }
      
      // 如果标签为空，添加默认标签
      if (tags.length === 0) {
        tags = ["house", "office"];
      }
      
      // 获取随机图片
      const randomImage = randomImages[Math.floor(Math.random() * randomImages.length)];
      
      // 获取媒体URL
      const MediaURL = mediaList.length > 0 && mediaList[0].MediaURL ? mediaList[0].MediaURL : null;

      // 构建listing对象
      const listing = {
        id: listingKey,
        propertyId: properties.length > 0 && properties[0].ID ? properties[0].ID : "0",
        address: {
          full: location.Address,
          streetNumber: location.StreetNumber,
          streetName: location.StreetName,
          postCode: location.PostCode,
          city: location.City,
          cityRegion: location.CityRegion
        },
        propertyDetails: {
          type: properties.length > 0 ? properties[0].PropertyType : null,
          subType: properties.length > 0 ? properties[0].PropertySubType : null,
          bedrooms: properties.length > 0 ? properties[0].BedroomsTotal : null,
          bathrooms: properties.length > 0 ? properties[0].BathroomsTotalInteger : null,
          garageType: properties.length > 0 ? properties[0].GarageType : null,
          basement: properties.length > 0 ? properties[0].Basement : null,
        },
        transaction: {
          type: transactions.length > 0 ? transactions[0].TransactionType : null,
          status: transactions.length > 0 ? transactions[0].ContractStatus : null,
          price: transactions.length > 0 ? transactions[0].OriginalListPrice : null,
          soldDate: transactions.length > 0 ? transactions[0].SoldEntryTimestamp : null
        },
        lotSize: properties.length > 0 && properties[0].LotDepth && properties[0].LotWidth ? properties[0].LotDepth + " x " + properties[0].LotWidth : "Not Available",
        parkingFeatures: properties.length > 0 && properties[0].ParkingFeatures ? properties[0].ParkingFeatures : "Not Available",
        thumbnail: cleanMediaList.length > 0 ? cleanMediaList[0].MediaURL : null,
        mediaList: cleanMediaList.length > 0 ? cleanMediaList : null,
        title: location.Address || "Luxury Property",
        city: location.City || "Unknown",
        cityRegion: location.CityRegion || "Unknown",
        location: `${location.City || "Unknown"} City, CA, USA`,
        bed: properties.length > 0 ? (properties[0].BedroomsBelowGrade || "1") : "1",
        bath: properties.length > 0 ? (properties[0].BathroomsTotalInteger || "1") : "1",
        sqft: properties.length > 0 ? (properties[0].OriginatingSystemKey || 1200) : 1200,
        description: properties.length > 0 ? (properties[0].PublicRemarks || "") : "",
        forRent: transactions.length > 0 ? (transactions[0].TransactionType === "Rent") : false,
        howLongAgo: transactions.length > 0 ? transactions[0].DaysOnMarket : "unavailable",
        availability: transactions.length > 0 && transactions[0].CloseDate ? false : true,
        expirationDate: transactions.length > 0 ? transactions[0].ExpirationDate : "unavailable",
        cancelledDate: transactions.length > 0 && transactions[0].TerminatedDate ? true : false,
        tax: transactions.length > 0 && transactions[0].TaxAnnualAmount ? transactions[0].TaxAnnualAmount : "unavailable",
        taxYear: transactions.length > 0 && transactions[0].TaxYear ? transactions[0].TaxYear : "unavailable",
        postDate: transactions.length > 0 && transactions[0].OriginalEntryTimestamp ? transactions[0].OriginalEntryTimestamp : "unavailable",
        tags: tags,
        propertyType: properties.length > 0 ? (properties[0].PropertyType || "") : "Houses",
        propertySubType: properties.length > 0 ? (properties[0].PropertySubType || "") : "Houses",
        yearBuilding: 2020, // 默认值，数据库中没有对应字段
        featured: properties.length > 0 ? (properties[0].DDFYN === "Y") : false,
        lat: geoInfo.length > 0 ? (geoInfo[0].Lantitude || 40.7279707552121) : 40.7279707552121,
        long: geoInfo.length > 0 ? (geoInfo[0].Longtitude || -74.07152705896405) : -74.07152705896405,
        features: features.length > 0 ? features : [
          "Air Conditioning",
          "Lawn",
          "TV Cable",
          "Dryer",
          "Outdoor Shower",
          "Washer",
          "Lake view",
          "Wine cellar",
          "Front yard",
          "Refrigerator"
        ]
      };
      
      listings.push(listing);
      
      if ((i + 1) % 5 === 0) {
        console.log(`已处理 ${i + 1} / ${locations.length} 条记录`);
      }
    }
    
    // 生成filterMetadata对象
    const filterMetadata = {
      propertyTypes: propertyTypes.map(type => ({
        type: type.PropertyType,
        subType: type.PropertySubType
      })),
      garageTypes: garageTypes.map(type => type.GarageType),
      basementTypes: basementTypes.map(type => type.Basement)
    };
    
    // 将数据写入文件
    const rootDir = path.join(__dirname, '..', '..', '..');
    const outputPath = path.join(rootDir, 'src', 'data', 'listings.js');
    const fileContent = `
module.exports = {
  listings: ${JSON.stringify(listings, null, 2)},
  filterMetadata: ${JSON.stringify(filterMetadata, null, 2)}
};`;
    
    fs.writeFileSync(outputPath, fileContent);
    console.log(`成功生成listings.js文件，共 ${listings.length} 条记录`);
    
  } catch (error) {
    console.error('生成listings.js时出错:', error);
  } finally {
    if (connection) await connection.end();
    if (schoolConnection) await schoolConnection.end();
  }
}

// 执行函数
generateListings(); 
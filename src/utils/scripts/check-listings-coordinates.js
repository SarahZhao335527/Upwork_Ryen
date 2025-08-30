const listings = require('../@data/listings.js');

// 检查经纬度数据
let validCoordinates = 0;
let invalidCoordinates = 0;
let defaultCoordinates = 0;

listings.forEach((listing, index) => {
  if (!listing.lat || !listing.long || isNaN(listing.lat) || isNaN(listing.long)) {
    console.log(`无效坐标 #${index + 1}: ID=${listing.id}, lat=${listing.lat}, long=${listing.long}`);
    invalidCoordinates++;
  } else if (listing.lat === 40.7279707552121 && listing.long === -74.07152705896405) {
    console.log(`默认坐标 #${index + 1}: ID=${listing.id}, lat=${listing.lat}, long=${listing.long}`);
    defaultCoordinates++;
  } else {
    validCoordinates++;
  }
});

console.log(`\n总结:`);
console.log(`总列表数: ${listings.length}`);
console.log(`有效坐标: ${validCoordinates}`);
console.log(`无效坐标: ${invalidCoordinates}`);
console.log(`默认坐标: ${defaultCoordinates}`); 
export const formatPrice = (price) => {
  if (!price || price === 'null' || price === 'undefined' || price === '') {
    return 'Price on request';
  }
  
  // 确保价格是字符串格式
  const priceStr = String(price);
  
  // 移除所有非数字字符（保留小数点）
  const cleanPrice = priceStr.replace(/[^0-9.]/g, '');
  
  if (!cleanPrice || isNaN(parseFloat(cleanPrice))) {
    return 'Price on request';
  }
  
  // 格式化为带逗号的数字
  const formattedPrice = parseFloat(cleanPrice).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  
  return '$' + formattedPrice;
}
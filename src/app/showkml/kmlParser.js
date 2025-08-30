// 简单的KML解析器
export function parseKML(kmlContent) {
  try {
    // 创建一个DOM解析器
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(kmlContent, "text/xml");
    
    // 查找所有Placemark元素
    const placemarks = xmlDoc.getElementsByTagName("Placemark");
    const polygons = [];
    
    for (let i = 0; i < placemarks.length; i++) {
      const placemark = placemarks[i];
      
      // 获取名称
      const nameElement = placemark.getElementsByTagName("name")[0];
      const name = nameElement ? nameElement.textContent : `Polygon ${i + 1}`;
      
      // 获取样式URL
      const styleUrlElement = placemark.getElementsByTagName("styleUrl")[0];
      const styleUrl = styleUrlElement ? styleUrlElement.textContent : null;
      
      // 获取多边形坐标
      const polygonElement = placemark.getElementsByTagName("Polygon")[0];
      if (!polygonElement) continue;
      
      const coordinatesElement = polygonElement.getElementsByTagName("coordinates")[0];
      if (!coordinatesElement) continue;
      
      const coordinatesText = coordinatesElement.textContent.trim();
      const coordinates = coordinatesText.split(" ")
        .filter(coord => coord.trim() !== "")
        .map(coord => {
          const [lng, lat, _] = coord.split(",").map(parseFloat);
          return { lat, lng };
        });
      
      // 确定颜色（可以从样式中提取，这里简化处理）
      let color = "#2196F3"; // 默认蓝色
      
      // 根据styleUrl确定颜色
      if (styleUrl) {
        const styleId = styleUrl.replace("#", "");
        const styleElement = xmlDoc.getElementById(styleId);
        
        if (styleElement) {
          const polyStyleElement = styleElement.getElementsByTagName("PolyStyle")[0];
          if (polyStyleElement) {
            const colorElement = polyStyleElement.getElementsByTagName("color")[0];
            if (colorElement) {
              // KML颜色格式为AABBGGRR，需要转换为#RRGGBB
              const kmlColor = colorElement.textContent;
              if (kmlColor && kmlColor.length === 8) {
                color = `#${kmlColor.substring(6, 8)}${kmlColor.substring(4, 6)}${kmlColor.substring(2, 4)}`;
              }
            }
          }
        }
      }
      
      polygons.push({
        name,
        paths: coordinates,
        color
      });
    }
    
    console.log(`解析了 ${polygons.length} 个多边形`);
    return polygons;
  } catch (error) {
    console.error("解析KML文件错误:", error);
    return [];
  }
} 
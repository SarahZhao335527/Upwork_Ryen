/**
 * 解析 KML 文件内容，提取多边形数据
 * @param {string} kmlContent - KML 文件内容
 * @returns {Array} 多边形数据数组
 */
export function parseKML(kmlContent) {
  try {
    if (!kmlContent || typeof kmlContent !== 'string') {
      console.error('无效的 KML 内容:', kmlContent);
      return [];
    }
    
    if (kmlContent.length < 50) {
      console.error('KML内容过短:', kmlContent);
      return [];
    }
    
    // 创建 DOM 解析器
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(kmlContent, "text/xml");
    
    // 检查解析错误
    const parseError = xmlDoc.getElementsByTagName("parsererror");
    if (parseError.length > 0) {
      console.error('XML 解析错误:', parseError[0].textContent);
      return [];
    }
    
    // 获取所有 Placemark 元素
    const placemarks = xmlDoc.getElementsByTagName("Placemark");
    console.log(`找到 ${placemarks.length} 个 Placemark 元素`);
    
    if (placemarks.length === 0) {
      console.warn('KML中没有找到Placemark元素');
      // 输出KML内容的前200个字符，帮助调试
      console.log('KML内容预览:', kmlContent.substring(0, 200));
    }
    
    const polygons = [];
    
    for (let i = 0; i < placemarks.length; i++) {
      const placemark = placemarks[i];
      
      // 获取名称
      const nameElement = placemark.getElementsByTagName("name")[0];
      const name = nameElement ? nameElement.textContent : `区域 ${i + 1}`;
      
      // 获取描述
      const descriptionElement = placemark.getElementsByTagName("description")[0];
      const description = descriptionElement ? descriptionElement.textContent : '';
      
      // 获取样式 URL
      const styleUrlElement = placemark.getElementsByTagName("styleUrl")[0];
      const styleUrl = styleUrlElement ? styleUrlElement.textContent : '';
      
      // 获取多边形坐标
      const polygonElement = placemark.getElementsByTagName("Polygon")[0];
      if (!polygonElement) {
        console.log(`Placemark ${i} 没有 Polygon 元素`);
        continue;
      }
      
      const coordinatesElement = polygonElement.getElementsByTagName("coordinates")[0];
      if (!coordinatesElement) {
        console.log(`Polygon ${i} 没有 coordinates 元素`);
        continue;
      }
      
      const coordinatesText = coordinatesElement.textContent.trim();
      const coordinateStrings = coordinatesText.split(/\s+/);
      
      const paths = [];
      for (const coordStr of coordinateStrings) {
        if (!coordStr.trim()) continue;
        
        const [lng, lat, _] = coordStr.split(',').map(Number);
        if (!isNaN(lat) && !isNaN(lng)) {
          paths.push({ lat, lng });
        }
      }
      
      console.log(`Placemark ${i} 有 ${paths.length} 个坐标点`);
      
      // 确定颜色 (可以根据 styleUrl 或其他属性设置不同颜色)
      let color = '#4CAF50';  // 默认绿色
      if (styleUrl.includes('#red')) {
        color = '#F44336';
      } else if (styleUrl.includes('#blue')) {
        color = '#2196F3';
      } else if (styleUrl.includes('#yellow')) {
        color = '#FFEB3B';
      }
      
      if (paths.length > 0) {
        polygons.push({
          name,
          description,
          styleUrl,
          paths,
          color
        });
      }
    }
    
    return polygons;
  } catch (error) {
    console.error('解析 KML 文件出错:', error);
    return [];
  }
} 
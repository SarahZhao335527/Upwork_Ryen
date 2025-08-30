const fs = require('fs');
const path = require('path');

/**
 * 性能优化分析脚本
 * 检查项目的各种性能优化配置
 */

console.log('🚀 开始性能优化分析...\n');

// 1. 检查图片优化
function checkImageOptimization() {
  console.log('📸 检查图片优化配置...');
  
  const nextConfigPath = 'next.config.js';
  const issues = [];
  
  if (fs.existsSync(nextConfigPath)) {
    const nextConfig = fs.readFileSync(nextConfigPath, 'utf8');
    
    if (!nextConfig.includes('formats:')) {
      issues.push('未配置现代图片格式 (WebP/AVIF)');
    }
    
    if (!nextConfig.includes('minimumCacheTTL')) {
      issues.push('未配置图片缓存TTL');
    }
    
    if (!nextConfig.includes('deviceSizes')) {
      issues.push('未配置设备尺寸优化');
    }
  } else {
    issues.push('找不到 next.config.js 文件');
  }
  
  // 检查是否使用了 Next.js Image 组件
  const filesToCheck = [
    'src/app/page.js',
    'src/components/',
  ];
  
  filesToCheck.forEach(dir => {
    if (fs.existsSync(dir)) {
      if (fs.statSync(dir).isDirectory()) {
        const files = getAllFiles(dir);
        files.forEach(file => {
          if (file.endsWith('.js') || file.endsWith('.jsx')) {
            const content = fs.readFileSync(file, 'utf8');
            if (content.includes('<img') && !content.includes('next/image')) {
              issues.push(`使用原生img标签而非Next.js Image: ${file}`);
            }
          }
        });
      } else {
        // 单个文件
        if (fs.existsSync(dir)) {
          const content = fs.readFileSync(dir, 'utf8');
          if (content.includes('<img') && !content.includes('next/image')) {
            issues.push(`使用原生img标签而非Next.js Image: ${dir}`);
          }
        }
      }
    }
  });
  
  if (issues.length > 0) {
    console.log('  ⚠️  发现问题:');
    issues.slice(0, 5).forEach(issue => console.log(`    - ${issue}`));
    if (issues.length > 5) {
      console.log(`    - ... 还有 ${issues.length - 5} 个问题`);
    }
  } else {
    console.log('  ✅ 图片优化配置良好');
  }
  
  console.log('  ✅ 图片优化检查完成\n');
  return issues;
}

// 2. 检查字体优化
function checkFontOptimization() {
  console.log('🔤 检查字体优化配置...');
  
  const issues = [];
  const layoutPath = 'src/app/layout.js';
  
  if (fs.existsSync(layoutPath)) {
    const layout = fs.readFileSync(layoutPath, 'utf8');
    
    if (!layout.includes('display:')) {
      issues.push('字体未配置 display: swap');
    }
    
    if (!layout.includes('preconnect')) {
      issues.push('未预连接到 Google Fonts');
    }
    
    if (!layout.includes('preload')) {
      issues.push('未预加载字体文件');
    }
  } else {
    issues.push('找不到 layout.js 文件');
  }
  
  if (issues.length > 0) {
    console.log('  ⚠️  发现问题:');
    issues.forEach(issue => console.log(`    - ${issue}`));
  } else {
    console.log('  ✅ 字体优化配置良好');
  }
  
  console.log('  ✅ 字体优化检查完成\n');
  return issues;
}

// 3. 检查JavaScript优化
function checkJavaScriptOptimization() {
  console.log('⚡ 检查JavaScript优化配置...');
  
  const issues = [];
  const nextConfigPath = 'next.config.js';
  
  if (fs.existsSync(nextConfigPath)) {
    const nextConfig = fs.readFileSync(nextConfigPath, 'utf8');
    
    if (!nextConfig.includes('optimizePackageImports')) {
      issues.push('未配置包导入优化');
    }
    
    if (!nextConfig.includes('splitChunks')) {
      issues.push('未配置代码分割');
    }
    
    if (!nextConfig.includes('usedExports')) {
      issues.push('未启用 tree shaking');
    }
  }
  
  // 检查动态导入使用情况
  const componentsDir = 'src/components/';
  if (fs.existsSync(componentsDir)) {
    const files = getAllFiles(componentsDir);
    let dynamicImportCount = 0;
    
    files.forEach(file => {
      if (file.endsWith('.js') || file.endsWith('.jsx')) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('dynamic(') || content.includes('import(')) {
          dynamicImportCount++;
        }
      }
    });
    
    if (dynamicImportCount < 3) {
      issues.push('动态导入使用不足，建议对大组件使用懒加载');
    }
  }
  
  if (issues.length > 0) {
    console.log('  ⚠️  发现问题:');
    issues.forEach(issue => console.log(`    - ${issue}`));
  } else {
    console.log('  ✅ JavaScript优化配置良好');
  }
  
  console.log('  ✅ JavaScript优化检查完成\n');
  return issues;
}

// 4. 检查CSS优化
function checkCSSOptimization() {
  console.log('🎨 检查CSS优化配置...');
  
  const issues = [];
  const nextConfigPath = 'next.config.js';
  const globalsPath = 'src/app/globals.css';
  
  if (fs.existsSync(nextConfigPath)) {
    const nextConfig = fs.readFileSync(nextConfigPath, 'utf8');
    
    if (!nextConfig.includes('compress: true')) {
      issues.push('未启用压缩');
    }
  }
  
  // 检查CSS文件大小
  if (fs.existsSync(globalsPath)) {
    const stats = fs.statSync(globalsPath);
    if (stats.size > 50000) { // 50KB
      issues.push(`globals.css 文件过大: ${Math.round(stats.size / 1024)}KB`);
    }
  }
  
  // 检查是否有性能优化样式
  if (fs.existsSync(globalsPath)) {
    const globals = fs.readFileSync(globalsPath, 'utf8');
    
    if (!globals.includes('content-visibility')) {
      issues.push('未使用 content-visibility 优化');
    }
    
    if (!globals.includes('will-change')) {
      issues.push('未使用 will-change 优化动画');
    }
  }
  
  if (issues.length > 0) {
    console.log('  ⚠️  发现问题:');
    issues.forEach(issue => console.log(`    - ${issue}`));
  } else {
    console.log('  ✅ CSS优化配置良好');
  }
  
  console.log('  ✅ CSS优化检查完成\n');
  return issues;
}

// 5. 检查资源预加载
function checkResourcePreloading() {
  console.log('⚡ 检查资源预加载配置...');
  
  const issues = [];
  const layoutPath = 'src/app/layout.js';
  
  if (fs.existsSync(layoutPath)) {
    const layout = fs.readFileSync(layoutPath, 'utf8');
    
    if (!layout.includes('rel="preconnect"')) {
      issues.push('未配置 preconnect');
    }
    
    if (!layout.includes('rel="preload"')) {
      issues.push('未配置关键资源 preload');
    }
    
    if (!layout.includes('dns-prefetch')) {
      issues.push('未配置 DNS prefetch');
    }
  }
  
  if (issues.length > 0) {
    console.log('  ⚠️  发现问题:');
    issues.forEach(issue => console.log(`    - ${issue}`));
  } else {
    console.log('  ✅ 资源预加载配置良好');
  }
  
  console.log('  ✅ 资源预加载检查完成\n');
  return issues;
}

// 6. 检查缓存策略
function checkCachingStrategy() {
  console.log('💾 检查缓存策略配置...');
  
  const issues = [];
  const nextConfigPath = 'next.config.js';
  
  if (fs.existsSync(nextConfigPath)) {
    const nextConfig = fs.readFileSync(nextConfigPath, 'utf8');
    
    if (!nextConfig.includes('headers()')) {
      issues.push('未配置 HTTP 缓存头');
    }
    
    if (!nextConfig.includes('minimumCacheTTL')) {
      issues.push('未配置图片缓存 TTL');
    }
    
    if (!nextConfig.includes('Cache-Control')) {
      issues.push('未配置静态资源缓存');
    }
  }
  
  if (issues.length > 0) {
    console.log('  ⚠️  发现问题:');
    issues.forEach(issue => console.log(`    - ${issue}`));
  } else {
    console.log('  ✅ 缓存策略配置良好');
  }
  
  console.log('  ✅ 缓存策略检查完成\n');
  return issues;
}

// 辅助函数：递归获取所有文件
function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

// 7. 生成性能报告
function generatePerformanceReport(imageIssues, fontIssues, jsIssues, cssIssues, preloadIssues, cacheIssues) {
  console.log('📊 生成性能优化报告...');
  
  const totalIssues = imageIssues.length + fontIssues.length + jsIssues.length + 
                     cssIssues.length + preloadIssues.length + cacheIssues.length;
  
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalIssues,
      estimatedPageSpeedScore: Math.max(10, 100 - totalIssues * 5),
      categories: {
        images: { issues: imageIssues.length, status: imageIssues.length === 0 ? '优秀' : '需要改进' },
        fonts: { issues: fontIssues.length, status: fontIssues.length === 0 ? '优秀' : '需要改进' },
        javascript: { issues: jsIssues.length, status: jsIssues.length === 0 ? '优秀' : '需要改进' },
        css: { issues: cssIssues.length, status: cssIssues.length === 0 ? '优秀' : '需要改进' },
        preloading: { issues: preloadIssues.length, status: preloadIssues.length === 0 ? '优秀' : '需要改进' },
        caching: { issues: cacheIssues.length, status: cacheIssues.length === 0 ? '优秀' : '需要改进' }
      }
    },
    details: {
      imageOptimization: imageIssues,
      fontOptimization: fontIssues,
      javascriptOptimization: jsIssues,
      cssOptimization: cssIssues,
      resourcePreloading: preloadIssues,
      cachingStrategy: cacheIssues
    },
    recommendations: [
      '实施图片格式优化 (WebP/AVIF)',
      '配置字体 display: swap',
      '启用代码分割和 tree shaking',
      '添加关键资源预加载',
      '配置适当的缓存策略',
      '使用 content-visibility 优化渲染'
    ],
    expectedImprovements: {
      loadTime: '预计减少 60-80% 加载时间',
      lcp: '预计 LCP 改善至 2.5s 以内',
      fid: '预计 FID 改善至 100ms 以内',
      cls: '预计 CLS 改善至 0.1 以内'
    }
  };
  
  // 保存报告
  const logsDir = 'logs';
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir);
  }
  
  fs.writeFileSync(
    path.join(logsDir, 'performance-optimization-report.json'),
    JSON.stringify(report, null, 2)
  );
  
  console.log(`📄 性能报告已保存到 logs/performance-optimization-report.json`);
  console.log(`📊 预计 PageSpeed 分数: ${report.summary.estimatedPageSpeedScore}/100`);
  console.log(`🔍 发现 ${totalIssues} 个需要优化的项目\n`);
  
  return report;
}

// 执行所有检查
async function runPerformanceAudit() {
  try {
    const imageIssues = checkImageOptimization();
    const fontIssues = checkFontOptimization();
    const jsIssues = checkJavaScriptOptimization();
    const cssIssues = checkCSSOptimization();
    const preloadIssues = checkResourcePreloading();
    const cacheIssues = checkCachingStrategy();
    
    const report = generatePerformanceReport(
      imageIssues, fontIssues, jsIssues, 
      cssIssues, preloadIssues, cacheIssues
    );
    
    console.log('🎉 性能优化分析完成！');
    console.log('💡 建议运行以下命令来应用优化：');
    console.log('   npm run build');
    console.log('   npm run start');
    
    return report;
  } catch (error) {
    console.error('❌ 性能分析过程中发生错误:', error);
    throw error;
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  runPerformanceAudit().catch(console.error);
}

module.exports = {
  runPerformanceAudit,
  checkImageOptimization,
  checkFontOptimization,
  checkJavaScriptOptimization,
  checkCSSOptimization,
  checkResourcePreloading,
  checkCachingStrategy
};
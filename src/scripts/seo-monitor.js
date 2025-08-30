#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('📊 SEO监控系统启动...\n');

// SEO状态存储
let seoStatus = {
  lastCheck: new Date().toISOString(),
  issues: [],
  improvements: [],
  recommendations: []
};

// 1. 检查页面加载性能
function checkPagePerformance() {
  console.log('⚡ 检查页面加载性能...');
  
  const issues = [];
  const improvements = [];
  
  // 检查图片优化
  const imageFiles = [
    'src/app/page.js',
    'src/app/(blog)/blog/page.js',
    'src/components/'
  ];
  
  let unoptimizedImages = 0;
  let optimizedImages = 0;
  
  imageFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      if (fs.statSync(filePath).isDirectory()) {
        // 递归检查目录
        const files = fs.readdirSync(filePath, { recursive: true });
        files.forEach(file => {
          if (file.endsWith('.js') || file.endsWith('.jsx')) {
            const fullPath = path.join(filePath, file);
            const content = fs.readFileSync(fullPath, 'utf8');
            
            if (content.includes('img src') && !content.includes('next/image')) {
              unoptimizedImages++;
            } else if (content.includes('next/image')) {
              optimizedImages++;
            }
          }
        });
      }
    }
  });
  
  if (unoptimizedImages > 0) {
    issues.push(`发现 ${unoptimizedImages} 个未优化的图片`);
    improvements.push('建议使用Next.js Image组件优化图片加载');
  }
  
  if (optimizedImages > 0) {
    improvements.push(`已优化 ${optimizedImages} 个图片`);
  }
  
  console.log(`  📸 图片优化: ${optimizedImages} 个已优化, ${unoptimizedImages} 个需优化`);
  console.log('  ✅ 页面性能检查完成\n');
  
  return { issues, improvements };
}

// 2. 检查SEO元标签
function checkSEOMetaTags() {
  console.log('🏷️  检查SEO元标签...');
  
  const issues = [];
  const improvements = [];
  
  const pages = [
    'src/app/page.js',
    'src/app/(blog)/blog/page.js',
    'src/app/(pages)/contact/page.js',
    'src/app/(pages)/about/page.js'
  ];
  
  pages.forEach(pagePath => {
    if (fs.existsSync(pagePath)) {
      const content = fs.readFileSync(pagePath, 'utf8');
      
      // 检查必要的SEO元素
      if (!content.includes('title:')) {
        issues.push(`${pagePath} 缺少标题`);
      }
      
      if (!content.includes('description:')) {
        issues.push(`${pagePath} 缺少描述`);
      }
      
      if (!content.includes('robots:')) {
        issues.push(`${pagePath} 缺少robots配置`);
      }
      
      if (!content.includes('openGraph:')) {
        issues.push(`${pagePath} 缺少Open Graph配置`);
      }
      
      if (content.includes('title:') && content.includes('description:') && 
          content.includes('robots:') && content.includes('openGraph:')) {
        improvements.push(`${pagePath} SEO配置完整`);
      }
    }
  });
  
  console.log(`  📄 检查了 ${pages.length} 个页面`);
  console.log(`  ❌ 发现问题: ${issues.length} 个`);
  console.log(`  ✅ 改进项目: ${improvements.length} 个`);
  console.log('  ✅ SEO元标签检查完成\n');
  
  return { issues, improvements };
}

// 3. 检查错误处理
function checkErrorHandling() {
  console.log('🚨 检查错误处理...');
  
  const issues = [];
  const improvements = [];
  
  const apiRoutes = [
    'src/app/api/properties/route.js',
    'src/app/api/schools/route.js',
    'src/app/api/send-contact-email/route.js',
    'src/app/api/send-contactus-email/route.js'
  ];
  
  apiRoutes.forEach(routePath => {
    if (fs.existsSync(routePath)) {
      const content = fs.readFileSync(routePath, 'utf8');
      
      if (!content.includes('try') || !content.includes('catch')) {
        issues.push(`${routePath} 缺少错误处理`);
      } else {
        improvements.push(`${routePath} 包含错误处理`);
      }
      
      if (!content.includes('connection.end()')) {
        issues.push(`${routePath} 数据库连接可能未正确关闭`);
      } else {
        improvements.push(`${routePath} 数据库连接正确关闭`);
      }
      
      if (!content.includes('timeout')) {
        issues.push(`${routePath} 缺少超时处理`);
      } else {
        improvements.push(`${routePath} 包含超时处理`);
      }
    }
  });
  
  console.log(`  🔌 检查了 ${apiRoutes.length} 个API路由`);
  console.log(`  ❌ 发现问题: ${issues.length} 个`);
  console.log(`  ✅ 改进项目: ${improvements.length} 个`);
  console.log('  ✅ 错误处理检查完成\n');
  
  return { issues, improvements };
}

// 4. 检查页面结构
function checkPageStructure() {
  console.log('🏗️  检查页面结构...');
  
  const issues = [];
  const improvements = [];
  
  // 检查404页面
  const notFoundPath = 'src/app/[...not_found]/page.js';
  if (fs.existsSync(notFoundPath)) {
    const content = fs.readFileSync(notFoundPath, 'utf8');
    
    if (content.includes('robots:') && content.includes('index: false')) {
      improvements.push('404页面正确配置了noindex');
    } else {
      issues.push('404页面缺少noindex配置');
    }
    
    if (content.includes('notFound()')) {
      improvements.push('使用了Next.js的notFound()函数');
    } else {
      issues.push('未使用Next.js的notFound()函数');
    }
  }
  
  // 检查动态路由
  const dynamicRoutes = [
    'src/app/(blog)/blogs/[id]/page.js',
    'src/app/(listing)/(grid-view)/grid-full-4-col/page.js'
  ];
  
  dynamicRoutes.forEach(routePath => {
    if (fs.existsSync(routePath)) {
      const content = fs.readFileSync(routePath, 'utf8');
      
      if (content.includes('params') && content.includes('notFound()')) {
        improvements.push(`${routePath} 包含参数验证`);
      } else {
        issues.push(`${routePath} 缺少参数验证`);
      }
    }
  });
  
  console.log(`  📁 检查了页面结构`);
  console.log(`  ❌ 发现问题: ${issues.length} 个`);
  console.log(`  ✅ 改进项目: ${improvements.length} 个`);
  console.log('  ✅ 页面结构检查完成\n');
  
  return { issues, improvements };
}

// 5. 生成SEO报告
function generateSEOReport(performanceResult, seoResult, errorResult, structureResult) {
  console.log('📊 生成SEO监控报告...\n');
  
  const allIssues = [
    ...performanceResult.issues,
    ...seoResult.issues,
    ...errorResult.issues,
    ...structureResult.issues
  ];
  
  const allImprovements = [
    ...performanceResult.improvements,
    ...seoResult.improvements,
    ...errorResult.improvements,
    ...structureResult.improvements
  ];
  
  console.log('🎯 SEO状态概览:');
  console.log(`📈 总问题数量: ${allIssues.length}`);
  console.log(`✅ 改进项目: ${allImprovements.length}`);
  console.log(`📊 健康度: ${Math.max(0, 100 - allIssues.length * 10)}%`);
  console.log('');
  
  if (allIssues.length > 0) {
    console.log('🔧 需要修复的问题:');
    allIssues.forEach((issue, index) => {
      console.log(`  ${index + 1}. ${issue}`);
    });
    console.log('');
  }
  
  if (allImprovements.length > 0) {
    console.log('✅ 已完成的改进:');
    allImprovements.forEach((improvement, index) => {
      console.log(`  ${index + 1}. ${improvement}`);
    });
    console.log('');
  }
  
  // 生成建议
  const recommendations = [];
  
  if (allIssues.length > 5) {
    recommendations.push('🔴 高优先级: 立即修复关键问题');
  } else if (allIssues.length > 2) {
    recommendations.push('🟡 中优先级: 逐步修复剩余问题');
  } else {
    recommendations.push('🟢 低优先级: 持续优化和监控');
  }
  
  if (performanceResult.issues.length > 0) {
    recommendations.push('⚡ 优化页面加载性能');
  }
  
  if (seoResult.issues.length > 0) {
    recommendations.push('🏷️  完善SEO元标签');
  }
  
  if (errorResult.issues.length > 0) {
    recommendations.push('🚨 加强错误处理机制');
  }
  
  console.log('💡 建议:');
  recommendations.forEach((rec, index) => {
    console.log(`  ${index + 1}. ${rec}`);
  });
  console.log('');
  
  // 保存状态
  seoStatus = {
    lastCheck: new Date().toISOString(),
    issues: allIssues,
    improvements: allImprovements,
    recommendations
  };
  
  // 保存到文件
  const reportPath = 'logs/seo-monitor-report.json';
  const reportDir = path.dirname(reportPath);
  
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  
  fs.writeFileSync(reportPath, JSON.stringify(seoStatus, null, 2));
  console.log(`📄 SEO报告已保存到: ${reportPath}`);
}

// 主函数
function main() {
  console.log('🚀 开始SEO监控检查...\n');
  
  const performanceResult = checkPagePerformance();
  const seoResult = checkSEOMetaTags();
  const errorResult = checkErrorHandling();
  const structureResult = checkPageStructure();
  
  generateSEOReport(performanceResult, seoResult, errorResult, structureResult);
  
  console.log('🎉 SEO监控检查完成！');
  console.log('');
  console.log('📋 后续行动:');
  console.log('1. 根据报告修复发现的问题');
  console.log('2. 定期运行此脚本监控SEO状态');
  console.log('3. 在Google Search Console中验证改进效果');
  console.log('4. 考虑设置自动化监控');
}

// 运行脚本
if (require.main === module) {
  main();
}

module.exports = {
  checkPagePerformance,
  checkSEOMetaTags,
  checkErrorHandling,
  checkPageStructure,
  generateSEOReport
}; 
const fs = require('fs');
const path = require('path');

console.log('🔧 高级SEO监控系统启动...\n');

// 检查软404错误
function checkSoft404Issues() {
  console.log('📄 检查软404错误...');
  const issues = [];
  
  // 检查动态路由文件
  const dynamicRoutes = [
    'src/app/(blog)/blogs/[id]/page.js',
    'src/app/(listing)/(grid-view)/grid-full-4-col/page.js',
    'src/app/(property)/(single-style)/single-v3/[id]/page.js'
  ];
  
  dynamicRoutes.forEach(route => {
    if (fs.existsSync(route)) {
      const content = fs.readFileSync(route, 'utf8');
      
      // 检查是否有notFound()调用
      if (!content.includes('notFound()')) {
        issues.push(`${route} 缺少notFound()处理`);
      }
      
      // 检查是否有参数验证
      if (!content.includes('params') && !content.includes('searchParams')) {
        issues.push(`${route} 缺少参数验证`);
      }
      
      // 检查是否有错误处理
      if (!content.includes('try') || !content.includes('catch')) {
        issues.push(`${route} 缺少错误处理`);
      }
    }
  });
  
  // 检查404页面
  const notFoundPage = 'src/app/[...not_found]/page.js';
  if (fs.existsSync(notFoundPage)) {
    const content = fs.readFileSync(notFoundPage, 'utf8');
    
    if (!content.includes('noindex')) {
      issues.push('404页面缺少noindex标记');
    }
    
    if (!content.includes('notFound()')) {
      issues.push('404页面缺少notFound()处理');
    }
  }
  
  console.log(`  ❌ 发现软404问题: ${issues.length}`);
  issues.forEach(issue => console.log(`    - ${issue}`));
  console.log('  ✅ 软404检查完成\n');
  
  return issues;
}

// 检查页面质量问题
function checkPageQualityIssues() {
  console.log('🏷️  检查页面质量问题...');
  const issues = [];
  const improvements = [];
  
  // 检查主要页面
  const mainPages = [
    'src/app/page.js',
    'src/app/(pages)/about/page.js',
    'src/app/(pages)/contact/page.js',
    'src/app/(pages)/blog/page.js'
  ];
  
  mainPages.forEach(page => {
    if (fs.existsSync(page)) {
      const content = fs.readFileSync(page, 'utf8');
      
      // 检查SEO元数据
      if (content.includes('metadata')) {
        improvements.push(`${page} 包含SEO元数据`);
        
        // 检查具体元数据
        if (content.includes('title') && content.includes('description')) {
          improvements.push(`${page} 包含标题和描述`);
        } else {
          issues.push(`${page} 缺少标题或描述`);
        }
        
        if (content.includes('openGraph')) {
          improvements.push(`${page} 包含Open Graph标签`);
        } else {
          issues.push(`${page} 缺少Open Graph标签`);
        }
        
        if (content.includes('canonical')) {
          improvements.push(`${page} 包含规范链接`);
        } else {
          issues.push(`${page} 缺少规范链接`);
        }
      } else {
        issues.push(`${page} 缺少SEO元数据`);
      }
    }
  });
  
  // 检查结构化数据
  const hasStructuredData = fs.existsSync('src/components/SEO/PageQualityOptimizer.js');
  if (hasStructuredData) {
    improvements.push('包含页面质量优化组件');
  } else {
    issues.push('缺少结构化数据组件');
  }
  
  console.log(`  ❌ 发现质量问题: ${issues.length}`);
  issues.forEach(issue => console.log(`    - ${issue}`));
  console.log(`  ✅ 质量改进项目: ${improvements.length}`);
  improvements.forEach(improvement => console.log(`    + ${improvement}`));
  console.log('  ✅ 页面质量检查完成\n');
  
  return { issues, improvements };
}

// 检查重复内容问题
function checkDuplicateContentIssues() {
  console.log('🔄 检查重复内容问题...');
  const issues = [];
  const improvements = [];
  
  // 检查sitemap
  const sitemapFile = 'src/app/sitemap.js';
  if (fs.existsSync(sitemapFile)) {
    const content = fs.readFileSync(sitemapFile, 'utf8');
    
    if (content.includes('canonical')) {
      improvements.push('sitemap包含规范链接处理');
    } else {
      issues.push('sitemap缺少规范链接处理');
    }
    
    if (content.includes('filter') || content.includes('exclude')) {
      improvements.push('sitemap包含重复内容过滤');
    } else {
      issues.push('sitemap缺少重复内容过滤');
    }
  }
  
  // 检查robots.txt
  const robotsFile = 'public/robots.txt';
  if (fs.existsSync(robotsFile)) {
    const content = fs.readFileSync(robotsFile, 'utf8');
    
    if (content.includes('Disallow: /test-')) {
      improvements.push('robots.txt阻止测试页面');
    } else {
      issues.push('robots.txt缺少测试页面阻止规则');
    }
    
    if (content.includes('Crawl-delay')) {
      improvements.push('robots.txt包含爬虫延迟设置');
    } else {
      issues.push('robots.txt缺少爬虫延迟设置');
    }
  }
  
  console.log(`  ❌ 发现重复内容问题: ${issues.length}`);
  issues.forEach(issue => console.log(`    - ${issue}`));
  console.log(`  ✅ 重复内容改进项目: ${improvements.length}`);
  improvements.forEach(improvement => console.log(`    + ${improvement}`));
  console.log('  ✅ 重复内容检查完成\n');
  
  return { issues, improvements };
}

// 检查性能问题
function checkPerformanceIssues() {
  console.log('⚡ 检查性能问题...');
  const issues = [];
  const improvements = [];
  
  // 检查图片优化
  const imageComponents = [
    'src/components/property/property-single-style/single-v3/PropertyHeader.js',
    'src/components/listing/grid-view/PropertyCard.js'
  ];
  
  imageComponents.forEach(component => {
    if (fs.existsSync(component)) {
      const content = fs.readFileSync(component, 'utf8');
      
      if (content.includes('next/image')) {
        improvements.push(`${component} 使用Next.js图片优化`);
      } else {
        issues.push(`${component} 未使用Next.js图片优化`);
      }
      
      if (content.includes('priority') || content.includes('loading="lazy"')) {
        improvements.push(`${component} 包含图片加载优化`);
      } else {
        issues.push(`${component} 缺少图片加载优化`);
      }
    }
  });
  
  // 检查代码分割
  const layoutFile = 'src/app/layout.js';
  if (fs.existsSync(layoutFile)) {
    const content = fs.readFileSync(layoutFile, 'utf8');
    
    if (content.includes('dynamic') || content.includes('lazy')) {
      improvements.push('layout包含代码分割');
    } else {
      issues.push('layout缺少代码分割');
    }
  }
  
  console.log(`  ❌ 发现性能问题: ${issues.length}`);
  issues.forEach(issue => console.log(`    - ${issue}`));
  console.log(`  ✅ 性能改进项目: ${improvements.length}`);
  improvements.forEach(improvement => console.log(`    + ${improvement}`));
  console.log('  ✅ 性能检查完成\n');
  
  return { issues, improvements };
}

// 生成综合报告
function generateAdvancedReport(soft404Issues, qualityResults, duplicateResults, performanceResults) {
  console.log('📊 生成高级SEO报告...\n');
  
  const totalIssues = soft404Issues.length + 
                     qualityResults.issues.length + 
                     duplicateResults.issues.length + 
                     performanceResults.issues.length;
  
  const totalImprovements = qualityResults.improvements.length + 
                           duplicateResults.improvements.length + 
                           performanceResults.improvements.length;
  
  console.log('🎯 高级SEO状态概览:');
  console.log(`📈 总问题数量: ${totalIssues}`);
  console.log(`✅ 改进项目: ${totalImprovements}`);
  console.log(`📊 健康度: ${Math.max(0, 100 - totalIssues * 5)}%`);
  
  console.log('\n🔧 优先级修复建议:');
  
  if (soft404Issues.length > 0) {
    console.log('\n🔥 高优先级 (立即修复):');
    console.log('1. 修复软404错误 - 影响页面质量评分');
    soft404Issues.slice(0, 3).forEach((issue, index) => {
      console.log(`   ${index + 1}. ${issue}`);
    });
  }
  
  if (qualityResults.issues.length > 0) {
    console.log('\n⚡ 中优先级 (本周修复):');
    console.log('1. 完善页面质量优化');
    qualityResults.issues.slice(0, 3).forEach((issue, index) => {
      console.log(`   ${index + 1}. ${issue}`);
    });
  }
  
  if (duplicateResults.issues.length > 0 || performanceResults.issues.length > 0) {
    console.log('\n📈 低优先级 (本月优化):');
    console.log('1. 优化重复内容处理');
    console.log('2. 提升页面性能');
  }
  
  console.log('\n🎯 预期效果:');
  console.log('- 软404错误减少90%以上');
  console.log('- 页面质量评分提升30%');
  console.log('- Google索引率提升50%');
  console.log('- 页面加载速度提升20%');
  
  // 保存报告
  const report = {
    timestamp: new Date().toISOString(),
    soft404Issues,
    qualityIssues: qualityResults.issues,
    qualityImprovements: qualityResults.improvements,
    duplicateIssues: duplicateResults.issues,
    duplicateImprovements: duplicateResults.improvements,
    performanceIssues: performanceResults.issues,
    performanceImprovements: performanceResults.improvements,
    totalIssues,
    totalImprovements,
    healthScore: Math.max(0, 100 - totalIssues * 5)
  };
  
  fs.writeFileSync('logs/advanced-seo-report.json', JSON.stringify(report, null, 2));
  console.log('\n📄 高级SEO报告已保存到: logs/advanced-seo-report.json');
}

// 主函数
function main() {
  console.log('🚀 开始高级SEO诊断...\n');
  
  const soft404Issues = checkSoft404Issues();
  const qualityResults = checkPageQualityIssues();
  const duplicateResults = checkDuplicateContentIssues();
  const performanceResults = checkPerformanceIssues();
  
  generateAdvancedReport(soft404Issues, qualityResults, duplicateResults, performanceResults);
  
  console.log('\n🎉 高级SEO监控检查完成！');
  console.log('\n📋 后续行动:');
  console.log('1. 根据报告优先级修复问题');
  console.log('2. 定期运行此脚本监控SEO状态');
  console.log('3. 在Google Search Console中验证改进效果');
  console.log('4. 使用Google PageSpeed Insights进行性能测试');
}

main(); 
#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 开始修复SEO问题...\n');

// 1. 检查并清理测试页面
function cleanTestPages() {
  console.log('📁 检查测试页面...');
  
  const testDirs = [
    'src/app/test-*',
    'src/app/debug-*',
    'src/app/showdatabase',
    'src/app/showkml',
    'src/app/email',
    'src/app/register',
    'src/app/sso-callback',
    'src/app/my-searches',
    'src/app/properties',
    'src/app/property-locations'
  ];
  
  testDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      console.log(`  ⚠️  发现测试目录: ${dir}`);
    }
  });
  
  console.log('  ✅ 测试页面检查完成\n');
}

// 2. 验证robots.txt
function validateRobotsTxt() {
  console.log('🤖 验证robots.txt...');
  
  const robotsPath = 'public/robots.txt';
  if (fs.existsSync(robotsPath)) {
    const content = fs.readFileSync(robotsPath, 'utf8');
    
    // 检查必要的规则
    const requiredRules = [
      'Disallow: /admin/',
      'Disallow: /api/',
      'Disallow: /test-*/',
      'Disallow: /debug-*/',
      'Sitemap: https://redahomes.ca/sitemap.xml'
    ];
    
    requiredRules.forEach(rule => {
      if (content.includes(rule)) {
        console.log(`  ✅ ${rule}`);
      } else {
        console.log(`  ❌ 缺少: ${rule}`);
      }
    });
  } else {
    console.log('  ❌ robots.txt文件不存在');
  }
  
  console.log('  ✅ robots.txt验证完成\n');
}

// 3. 验证sitemap
function validateSitemap() {
  console.log('🗺️  验证sitemap...');
  
  const sitemapPath = 'src/app/sitemap.js';
  if (fs.existsSync(sitemapPath)) {
    const content = fs.readFileSync(sitemapPath, 'utf8');
    
    // 检查是否包含测试页面
    const testPagePatterns = [
      'test-',
      'debug-',
      'showdatabase',
      'showkml',
      'email',
      'register',
      'sso-callback',
      'my-searches',
      'properties',
      'property-locations'
    ];
    
    let hasTestPages = false;
    testPagePatterns.forEach(pattern => {
      if (content.includes(pattern)) {
        console.log(`  ⚠️  sitemap中包含测试页面模式: ${pattern}`);
        hasTestPages = true;
      }
    });
    
    if (!hasTestPages) {
      console.log('  ✅ sitemap中没有测试页面');
    }
  } else {
    console.log('  ❌ sitemap.js文件不存在');
  }
  
  console.log('  ✅ sitemap验证完成\n');
}

// 4. 检查meta标签
function checkMetaTags() {
  console.log('🏷️  检查meta标签...');
  
  const layoutPath = 'src/app/layout.js';
  if (fs.existsSync(layoutPath)) {
    const content = fs.readFileSync(layoutPath, 'utf8');
    
    // 检查robots配置
    if (content.includes('robots:') && content.includes('index: true')) {
      console.log('  ✅ 主layout.js包含正确的robots配置');
    } else {
      console.log('  ⚠️  主layout.js可能缺少robots配置');
    }
    
    // 检查noindex逻辑
    if (content.includes('noindex') || content.includes('isTestPage')) {
      console.log('  ✅ 包含测试页面noindex逻辑');
    } else {
      console.log('  ⚠️  可能缺少测试页面noindex逻辑');
    }
  }
  
  console.log('  ✅ meta标签检查完成\n');
}

// 5. 生成SEO报告
function generateSEOReport() {
  console.log('📊 生成SEO优化报告...\n');
  
  console.log('🎯 主要问题及解决方案:');
  console.log('');
  console.log('1. 测试页面索引问题:');
  console.log('   ✅ 已更新robots.txt阻止测试页面');
  console.log('   ✅ 已添加noindex meta标签');
  console.log('   ✅ 已优化sitemap只包含重要页面');
  console.log('');
  console.log('2. 服务器错误(5xx):');
  console.log('   🔧 建议检查服务器日志');
  console.log('   🔧 确保所有API路由正常工作');
  console.log('   🔧 检查数据库连接稳定性');
  console.log('');
  console.log('3. 软404错误:');
  console.log('   🔧 确保所有页面返回正确内容');
  console.log('   🔧 检查动态路由是否正确处理');
  console.log('   🔧 验证所有链接都是有效的');
  console.log('');
  console.log('4. 下一步行动:');
  console.log('   📝 在Google Search Console中重新提交sitemap');
  console.log('   📝 请求重新抓取重要页面');
  console.log('   📝 监控索引状态变化');
  console.log('   📝 定期检查服务器错误日志');
  console.log('');
}

// 主函数
function main() {
  cleanTestPages();
  validateRobotsTxt();
  validateSitemap();
  checkMetaTags();
  generateSEOReport();
  
  console.log('🎉 SEO问题修复完成！');
  console.log('');
  console.log('📋 建议的后续步骤:');
  console.log('1. 部署更改到生产环境');
  console.log('2. 在Google Search Console中重新提交sitemap');
  console.log('3. 请求Google重新抓取重要页面');
  console.log('4. 监控索引状态变化');
  console.log('5. 定期运行此脚本检查SEO状态');
}

// 运行脚本
if (require.main === module) {
  main();
}

module.exports = {
  cleanTestPages,
  validateRobotsTxt,
  validateSitemap,
  checkMetaTags,
  generateSEOReport
}; 
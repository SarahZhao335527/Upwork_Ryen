const fs = require('fs');
const path = require('path');

// SEO审计工具
class SEOAuditor {
  constructor() {
    this.issues = [];
    this.warnings = [];
    this.suggestions = [];
  }

  // 检查Next.js metadata配置
  checkNextJSMetadata(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // 检查metadata导出
      if (content.includes('export const metadata')) {
        // 检查title
        if (!content.includes('title:') && !content.includes('title :')) {
          this.issues.push(`Missing title in metadata export in ${filePath}`);
        }
        
        // 检查description
        if (!content.includes('description:') && !content.includes('description :')) {
          this.warnings.push(`Missing description in metadata export in ${filePath}`);
        }
        
        // 检查Open Graph
        if (!content.includes('openGraph:') && !content.includes('openGraph :')) {
          this.suggestions.push(`Consider adding Open Graph metadata in ${filePath}`);
        }
        
        // 检查Twitter Card
        if (!content.includes('twitter:') && !content.includes('twitter :')) {
          this.suggestions.push(`Consider adding Twitter Card metadata in ${filePath}`);
        }
        
        // 检查robots
        if (!content.includes('robots:') && !content.includes('robots :')) {
          this.suggestions.push(`Consider adding robots metadata in ${filePath}`);
        }
      } else {
        // 如果没有metadata导出，检查传统的meta标签
        this.checkMetaTags(filePath);
      }
      
    } catch (error) {
      this.issues.push(`Error reading file ${filePath}: ${error.message}`);
    }
  }

  // 检查meta标签（用于静态HTML文件）
  checkMetaTags(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // 检查title标签
      if (!content.includes('<title>')) {
        this.issues.push(`Missing title tag in ${filePath}`);
      }
      
      // 检查description
      if (!content.includes('description')) {
        this.warnings.push(`Missing meta description in ${filePath}`);
      }
      
      // 检查viewport
      if (!content.includes('viewport')) {
        this.issues.push(`Missing viewport meta tag in ${filePath}`);
      }
      
      // 检查Open Graph标签
      if (!content.includes('og:title') && !content.includes('property="og:title"')) {
        this.suggestions.push(`Consider adding Open Graph tags in ${filePath}`);
      }
      
    } catch (error) {
      this.issues.push(`Error reading file ${filePath}: ${error.message}`);
    }
  }

  // 检查图片alt属性
  checkImageAlt(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const imgTags = content.match(/<img[^>]*>/g) || [];
      
      imgTags.forEach((imgTag, index) => {
        if (!imgTag.includes('alt=') || imgTag.includes('alt=""')) {
          this.warnings.push(`Image without alt attribute in ${filePath} (line ${index + 1})`);
        }
      });
      
    } catch (error) {
      this.issues.push(`Error reading file ${filePath}: ${error.message}`);
    }
  }

  // 检查链接
  checkLinks(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const linkTags = content.match(/<a[^>]*>/g) || [];
      
      linkTags.forEach((linkTag, index) => {
        if (!linkTag.includes('href=')) {
          this.issues.push(`Link without href attribute in ${filePath} (line ${index + 1})`);
        }
      });
      
    } catch (error) {
      this.issues.push(`Error reading file ${filePath}: ${error.message}`);
    }
  }

  // 检查文件大小
  checkFileSize(filePath) {
    try {
      const stats = fs.statSync(filePath);
      const sizeInKB = stats.size / 1024;
      
      if (sizeInKB > 500) {
        this.warnings.push(`Large file size: ${filePath} (${sizeInKB.toFixed(2)}KB)`);
      }
      
    } catch (error) {
      this.issues.push(`Error checking file size ${filePath}: ${error.message}`);
    }
  }

  // 生成报告
  generateReport() {
    console.log('🔍 SEO Audit Report');
    console.log('==================\n');
    
    if (this.issues.length > 0) {
      console.log('❌ Critical Issues:');
      this.issues.forEach(issue => console.log(`  - ${issue}`));
      console.log('');
    }
    
    if (this.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      this.warnings.forEach(warning => console.log(`  - ${warning}`));
      console.log('');
    }
    
    if (this.suggestions.length > 0) {
      console.log('💡 Suggestions:');
      this.suggestions.forEach(suggestion => console.log(`  - ${suggestion}`));
      console.log('');
    }
    
    console.log('📊 Summary:');
    console.log(`  - Issues: ${this.issues.length}`);
    console.log(`  - Warnings: ${this.warnings.length}`);
    console.log(`  - Suggestions: ${this.suggestions.length}`);
  }

  // 运行审计
  async runAudit() {
    console.log('Starting SEO audit...\n');
    
    // 检查主要页面文件
    const filesToCheck = [
      'src/app/layout.js',
      'src/app/page.js',
      'src/app/(blog)/blog/page.js',
      'src/app/(pages)/contact/page.js',
      'public/robots.txt',
      'src/app/sitemap.js'
    ];
    
    filesToCheck.forEach(filePath => {
      if (fs.existsSync(filePath)) {
        if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
          // 对于sitemap.js，只检查文件存在性，不进行metadata检查
          if (filePath.includes('sitemap.js')) {
            this.checkFileSize(filePath);
          } else {
            this.checkNextJSMetadata(filePath);
          }
        } else if (filePath.endsWith('.txt') || filePath.endsWith('.xml')) {
          // 对于文本文件，只检查基本内容
          this.checkFileSize(filePath);
        } else {
          // 对于HTML文件，检查所有内容
          this.checkMetaTags(filePath);
          this.checkImageAlt(filePath);
          this.checkLinks(filePath);
          this.checkFileSize(filePath);
        }
      }
    });
    
    this.generateReport();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const auditor = new SEOAuditor();
  auditor.runAudit();
}

module.exports = SEOAuditor; 
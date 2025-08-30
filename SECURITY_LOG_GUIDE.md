# 📊 安全日志和配置查询指南

## 🔍 安全日志查询方法

### 1. 安全监控日志

#### 查看最新安全日志
```bash
# 查看最新的安全日志条目
tail -20 logs/security-monitor.log

# 实时监控安全日志
tail -f logs/security-monitor.log

# 查看所有安全日志
cat logs/security-monitor.log
```

#### 搜索特定安全事件
```bash
# 搜索错误事件
grep "ERROR" logs/security-monitor.log

# 搜索警告事件
grep "WARNING" logs/security-monitor.log

# 搜索可疑活动
grep "SUSPICIOUS" logs/security-monitor.log

# 搜索暴力破解尝试
grep "BRUTE_FORCE" logs/security-monitor.log

# 搜索特定IP地址
grep "192.168.1.1" logs/security-monitor.log
```

#### 按时间范围查询
```bash
# 查看今天的日志
grep "$(date +%Y-%m-%d)" logs/security-monitor.log

# 查看最近1小时的日志
grep "$(date -d '1 hour ago' +%Y-%m-%dT%H)" logs/security-monitor.log

# 查看特定日期的日志
grep "2025-01-15" logs/security-monitor.log
```

### 2. 系统日志查询

#### 查看应用日志
```bash
# 查看Next.js应用日志
pm2 logs redahomes

# 查看特定时间的日志
pm2 logs redahomes --lines 100

# 查看错误日志
pm2 logs redahomes --err
```

#### 查看服务器日志
```bash
# 查看Nginx访问日志
sudo tail -f /var/log/nginx/access.log

# 查看Nginx错误日志
sudo tail -f /var/log/nginx/error.log

# 查看系统日志
sudo journalctl -u nginx -f
```

### 3. 数据库日志查询

#### 查看MySQL日志
```bash
# 查看MySQL错误日志
sudo tail -f /var/log/mysql/error.log

# 查看MySQL慢查询日志
sudo tail -f /var/log/mysql/slow.log

# 查看MySQL通用日志
sudo tail -f /var/log/mysql/general.log
```

## ⚙️ 安全配置查询方法

### 1. 环境变量配置

#### 检查环境变量
```bash
# 查看环境变量文件权限
ls -la .env*

# 检查环境变量是否设置
echo $DB_HOST
echo $DB_USER
echo $NEXT_PUBLIC_SITE_URL

# 验证必需的环境变量
node -e "
const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = required.filter(key => !process.env[key]);
if (missing.length > 0) {
  console.log('缺少环境变量:', missing);
} else {
  console.log('所有必需的环境变量已设置');
}
"
```

### 2. 安全中间件配置

#### 检查中间件配置
```bash
# 查看中间件文件
cat src/middleware.js

# 检查安全配置
grep -n "securityConfig" src/middleware.js

# 查看速率限制配置
grep -A 5 "rateLimit" src/middleware.js
```

#### 验证安全头配置
```bash
# 检查安全头设置
grep -n "X-Content-Type-Options\|X-Frame-Options\|X-XSS-Protection" src/middleware.js

# 查看CORS配置
grep -A 3 "CORS" src/middleware.js
```

### 3. 依赖包安全配置

#### 检查依赖包安全
```bash
# 运行安全审计
npm audit

# 查看详细的安全报告
npm audit --json

# 检查特定包的漏洞
npm audit --audit-level=moderate

# 查看依赖包列表
npm list --depth=0
```

#### 检查安全相关包
```bash
# 查看已安装的安全包
npm list helmet express-rate-limit cors

# 检查安全包版本
npm list | grep -E "(helmet|rate-limit|cors)"
```

### 4. 文件权限配置

#### 检查文件权限
```bash
# 检查环境变量文件权限
ls -la .env*

# 检查日志文件权限
ls -la logs/

# 检查配置文件权限
ls -la src/middleware.js
ls -la next.config.js
```

#### 设置正确的文件权限
```bash
# 设置环境变量文件权限
chmod 600 .env.local

# 设置日志文件权限
chmod 644 logs/*.log

# 设置配置文件权限
chmod 644 src/middleware.js
chmod 644 next.config.js
```

## 🔧 安全配置验证命令

### 1. 一键安全检查
```bash
# 运行完整的安全审计
npm run security-audit

# 运行安全监控检查
npm run security-check

# 检查所有安全配置
npm run security-audit && echo "=== 环境变量检查 ===" && \
node -e "console.log('DB_HOST:', process.env.DB_HOST ? '已设置' : '未设置')" && \
echo "=== 文件权限检查 ===" && \
ls -la .env* logs/security-monitor.log
```

### 2. 安全状态报告
```bash
# 生成安全状态报告
echo "=== 安全状态报告 ===" && \
echo "时间: $(date)" && \
echo "依赖包漏洞: $(npm audit --audit-level=moderate 2>&1 | grep -c 'found')" && \
echo "安全日志大小: $(ls -lh logs/security-monitor.log | awk '{print $5}')" && \
echo "环境变量权限: $(ls -la .env.local | awk '{print $1}')" && \
echo "=== 最近安全事件 ===" && \
tail -5 logs/security-monitor.log
```

## 📋 常用查询脚本

### 1. 安全日志分析脚本
```bash
#!/bin/bash
# 安全日志分析脚本

echo "=== 安全日志分析报告 ==="
echo "时间: $(date)"
echo ""

echo "=== 最近安全事件 ==="
tail -10 logs/security-monitor.log
echo ""

echo "=== 错误事件统计 ==="
grep -c "ERROR" logs/security-monitor.log
echo ""

echo "=== 警告事件统计 ==="
grep -c "WARNING" logs/security-monitor.log
echo ""

echo "=== 可疑活动统计 ==="
grep -c "SUSPICIOUS" logs/security-monitor.log
echo ""

echo "=== 暴力破解尝试 ==="
grep -c "BRUTE_FORCE" logs/security-monitor.log
echo ""
```

### 2. 安全配置检查脚本
```bash
#!/bin/bash
# 安全配置检查脚本

echo "=== 安全配置检查报告 ==="
echo "时间: $(date)"
echo ""

echo "=== 依赖包安全 ==="
npm audit --audit-level=moderate
echo ""

echo "=== 环境变量检查 ==="
if [ -f .env.local ]; then
    echo "环境变量文件存在"
    echo "权限: $(ls -la .env.local | awk '{print $1}')"
else
    echo "警告: 环境变量文件不存在"
fi
echo ""

echo "=== 安全中间件检查 ==="
if grep -q "securityConfig" src/middleware.js; then
    echo "安全中间件已配置"
else
    echo "警告: 安全中间件未配置"
fi
echo ""

echo "=== 文件权限检查 ==="
ls -la .env* src/middleware.js logs/security-monitor.log
echo ""
```

## 🚨 异常事件处理

### 1. 发现安全事件时的查询
```bash
# 1. 立即查看最新日志
tail -50 logs/security-monitor.log

# 2. 搜索相关IP地址
grep "可疑IP地址" logs/security-monitor.log

# 3. 查看特定时间段的日志
grep "2025-01-15T10" logs/security-monitor.log

# 4. 检查系统资源使用
htop
df -h
free -h

# 5. 检查网络连接
netstat -tuln
ss -tuln
```

### 2. 安全事件响应查询
```bash
# 检查服务状态
pm2 status
pm2 logs redahomes --lines 20

# 检查数据库连接
npm run test-user-database

# 检查网络连接
curl -I https://your-domain.com

# 检查SSL证书
openssl s_client -connect your-domain.com:443 -servername your-domain.com
```

## 📊 日志分析工具

### 1. 使用grep进行日志分析
```bash
# 统计不同类型的日志条目
grep -c "ERROR" logs/security-monitor.log
grep -c "WARNING" logs/security-monitor.log
grep -c "INFO" logs/security-monitor.log

# 提取特定字段
grep "ERROR" logs/security-monitor.log | jq -r '.type'

# 按时间排序
sort logs/security-monitor.log
```

### 2. 使用awk进行数据分析
```bash
# 统计每小时的事件数量
awk '{print substr($1,1,13)}' logs/security-monitor.log | sort | uniq -c

# 提取IP地址
grep "ERROR" logs/security-monitor.log | awk -F'"' '{print $4}'
```

### 3. 使用jq处理JSON日志
```bash
# 解析JSON格式的日志
cat logs/security-monitor.log | jq -r '.type'

# 过滤特定类型的事件
cat logs/security-monitor.log | jq 'select(.type == "ERROR")'
```

---

## 🎯 最佳实践

### 1. 定期检查
- **每日**: 查看最新安全日志
- **每周**: 运行完整安全审计
- **每月**: 分析安全趋势

### 2. 监控重点
- 异常登录尝试
- 高频率请求
- 数据库连接异常
- 可疑文件访问

### 3. 响应流程
1. 发现异常 → 立即查看日志
2. 分析影响 → 评估威胁等级
3. 采取行动 → 阻止或监控
4. 记录事件 → 更新安全日志

---

*最后更新: 2025年1月15日*
*版本: 1.0* 
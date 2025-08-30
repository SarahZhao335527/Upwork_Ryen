# My Searches 邮件提醒功能设置指南

## 功能概述

My Searches 邮件提醒功能基于用户保存的搜索区域，定期检查符合条件的新上市房源和最近成交房源，并通过邮件通知用户。

### 主要特性

- 🏠 **新上市房源提醒**：检测用户绘制区域内的新上市房源
- ✅ **最近成交房源提醒**：追踪区域内的房源成交信息
- 📍 **精确地理定位**：使用 MySQL 空间函数 ST_Contains 进行精确的区域匹配
- 📧 **美观邮件模板**：基于 Draw 功能的邮件样式，提供专业的房源展示
- ⏰ **灵活提醒频率**：支持每日、隔天两种提醒频率
- 🎯 **智能过滤**：结合用户设定的价格、房间数等筛选条件

## 系统架构

```
用户保存搜索 → 定期检查器 → 数据库查询 → 邮件发送 → 用户收到提醒
     ↓              ↓           ↓          ↓           ↓
user_searches  alert-service  listings   SMTP      美观HTML邮件
```

## 安装和配置

### 1. 数据库设置

#### 创建必要的表

```bash
# 1. 创建用户表（如果不存在）
mysql -u [用户名] -p [数据库名] < sql/create_users_table.sql

# 2. 创建用户搜索表（如果不存在）
mysql -u [用户名] -p [数据库名] < sql/create_user_searches_table.sql

# 3. 更新表结构（添加邮件提醒相关字段）
mysql -u [用户名] -p [数据库名] < sql/alter_user_searches_table.sql
```

#### 表结构说明

**users 表**：
- `clerk_id`：Clerk 用户唯一标识
- `email`：用户邮箱地址
- `name`：用户姓名

**user_searches 表**：
- `clerk_id`：关联用户
- `search_name`：搜索名称
- `search_data`：搜索数据（JSON格式，包含多边形坐标和筛选条件）
- `email_alerts`：邮件提醒设置（'off', 'daily', 'every_other_day'）
- `last_check_time`：最后检查时间
- `sent_listings`：已发送房源列表（避免重复发送）

### 2. 环境变量配置

在 `.env.local` 文件中添加以下配置：

```env
# 数据库配置
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=[REDACTED_DB_NAME]
DB_PORT=3306

# 邮件配置
EMAIL_USER=service@[REDACTED_DB_NAME].ca
EMAIL_PASS=your_email_password

# 可选：提醒检查间隔（毫秒，默认1小时）
ALERT_CHECK_INTERVAL=3600000
```

### 3. 测试系统

运行测试脚本检查配置：

```bash
npm run test-search-alerts
```

这将检查：
- 数据库连接状态
- 必要表的存在性
- 表结构完整性
- 邮件配置
- 创建测试数据

## 使用方法

### 1. 启动邮件提醒服务

#### 方法一：持续运行服务
```bash
npm run start-alert-service
```

#### 方法二：手动执行一次检查
```bash
npm run run-search-alerts
```

#### 方法三：直接运行脚本
```bash
node src/scripts/send-search-alerts.js
```

### 2. 服务管理

#### 启动服务
```bash
# 前台运行
npm run start-alert-service

# 后台运行
nohup npm run start-alert-service > logs/alert-service.log 2>&1 &
```

#### 停止服务
```bash
# 找到进程ID
ps aux | grep "start-alert-service"

# 终止进程
kill [进程ID]
```

### 3. 监控日志

日志文件位置：`logs/search-alerts-YYYY-MM-DD.log`

```bash
# 查看今天的日志
tail -f logs/search-alerts-$(date +%Y-%m-%d).log

# 查看所有日志
tail -f logs/search-alerts-*.log
```

## 功能详细说明

### 新上市房源筛选标准

- **地理位置**：房源必须位于用户绘制的多边形区域内（ST_Contains 空间查询）
- **上市日期**：`OriginalEntryTimestamp` 晚于上次检查时间
- **房源状态**：Active 或 Coming Soon
- **数量限制**：每次最多 50 个房源
- **排序规则**：按 `OriginalEntryTimestamp` 从早到晚排序

### 最近成交房源筛选标准

- **地理位置**：房源必须位于用户绘制的多边形区域内
- **房源状态**：`MlsStatus = 'Sold'`
- **成交日期**：`UnavailableDate` 晚于上次检查时间
- **数量限制**：每次最多 50 个房源
- **排序规则**：按 `UnavailableDate` 从早到晚排序

### 邮件模板特性

基于 Draw 功能的邮件样式，包含：

- **渐变色标题**：专业的视觉设计
- **房源卡片**：包含图片、地址、价格、房间信息
- **状态标识**：新上市/已成交的视觉区分
- **响应式设计**：适配各种邮件客户端
- **品牌一致性**：与网站风格保持一致

### 智能防重复机制

- 记录已发送的房源 ID
- 避免同一房源重复发送
- 支持状态变更时的重新发送

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查数据库服务是否运行
   - 验证连接参数
   - 确认用户权限

2. **邮件发送失败**
   - 验证 SMTP 配置
   - 检查邮箱密码
   - 确认网络连接

3. **没有收到邮件**
   - 检查用户邮箱地址
   - 验证搜索条件
   - 查看日志文件

4. **表结构错误**
   - 运行 alter 脚本更新表结构
   - 检查字段名称是否正确

### 调试命令

```bash
# 检查系统状态
npm run test-search-alerts

# 手动执行一次，查看详细日志
npm run run-search-alerts

# 检查数据库中的搜索数据
mysql -u [用户名] -p -e "SELECT * FROM user_searches WHERE email_alerts != 'off';" [数据库名]
```

## 性能优化

### 数据库索引

确保以下索引存在：
- `user_searches.clerk_id`
- `user_searches.email_alerts`
- `user_searches.last_check_time`
- `listings.OriginalEntryTimestamp`
- `listings.UnavailableDate`
- `listings(latitude, longitude)` - 空间索引

### 监控指标

- 每小时处理的搜索数量
- 邮件发送成功率
- 数据库查询响应时间
- 内存和CPU使用率

## 扩展功能

### 未来可能的改进

1. **更多提醒类型**：价格变化、新点评等
2. **个性化模板**：用户自定义邮件样式
3. **推送通知**：除邮件外的其他通知方式
4. **统计分析**：用户行为分析和报告
5. **A/B测试**：不同邮件模板的效果对比

## 维护建议

1. **定期备份**：定期备份用户搜索数据
2. **日志清理**：定期清理过期日志文件
3. **性能监控**：监控服务运行状态
4. **用户反馈**：收集用户对邮件提醒的反馈
5. **安全更新**：定期更新依赖包版本
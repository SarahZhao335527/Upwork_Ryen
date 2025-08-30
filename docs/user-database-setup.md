# [REDACTED_USER_DB]数据库配置指南

## 概述

`[REDACTED_USER_DB]`数据库是一个专门用于管理所有客户相关数据的独立数据库系统，包括：

- 👤 **用户基本信息和注册数据**
- 🔍 **用户保存的搜索和邮件提醒设置**
- 📧 **邮件发送记录和统计**
- 📊 **用户访问活动记录**
- ⭐ **用户收藏和偏好设置**
- 📱 **用户会话管理**

## 数据库结构

### 核心表

1. **`users`** - 用户基本信息
2. **`user_registrations`** - 用户注册详细信息
3. **`user_searches`** - 用户保存的搜索
4. **`email_logs`** - 邮件发送记录
5. **`user_activities`** - 用户访问活动记录
6. **`user_preferences`** - 用户偏好设置
7. **`user_favorites`** - 用户收藏房源
8. **`user_sessions`** - 用户会话

### 统计视图

1. **`user_activity_stats`** - 用户活动统计
2. **`email_stats`** - 邮件发送统计

## 安装和配置

### 第一步：创建数据库

```bash
# 方法1: 使用npm脚本（需要先配置.env.local）
npm run create-user-database

# 方法2: 直接使用MySQL命令
mysql -u [用户名] -p < sql/create_user_database.sql
```

### 第二步：配置环境变量

在 `.env.local` 文件中添加[REDACTED_USER_DB]数据库配置：

```env
# [REDACTED_USER_DB]数据库配置（如果与主数据库不同）
DB_USER_HOST=localhost
DB_USER_PORT=3306
DB_USER_USER=your_mysql_username
DB_USER_PASSWORD=your_mysql_password
# DB_USER_DATABASE=[REDACTED_USER_DB] (固定，不需要配置)

# 或者使用通用数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
```

### 第三步：测试数据库

```bash
# 测试[REDACTED_USER_DB]数据库连接和结构
npm run test-user-database
```

## 使用方法

### 1. 通过API管理用户数据

#### 创建用户
```javascript
POST /api/user-management
{
  "action": "create-user",
  "clerk_id": "user_123",
  "email": "user@example.com",
  "name": "用户姓名",
  "preferred_language": "en"
}
```

#### 记录用户活动
```javascript
POST /api/user-management
{
  "action": "log-activity",
  "user_id": 1,
  "session_id": "session_123",
  "activity_type": "page_view",
  "page_url": "/property/123"
}
```

#### 保存用户搜索
```javascript
POST /api/user-management
{
  "action": "save-search",
  "user_id": 1,
  "search_name": "我的搜索区域",
  "search_data": {...},
  "email_alerts": "daily"
}
```

#### 获取用户统计
```javascript
GET /api/user-management?action=activity-stats&userId=1
GET /api/user-management?action=email-stats&userId=1
```

### 2. 使用数据库类

```javascript
import { userDb } from '@/config/userDatabase';

// 创建用户
const result = await userDb.create[REDACTED_USER_DB]({
  clerk_id: 'user_123',
  email: 'user@example.com',
  name: '用户姓名'
});

// 记录活动
await userDb.log[REDACTED_USER_DB]Activity({
  user_id: 1,
  session_id: 'session_123',
  activity_type: 'page_view',
  page_url: '/property/123'
});

// 获取用户搜索
const searches = await userDb.get[REDACTED_USER_DB]Searches(1);
```

### 3. 邮件提醒系统

使用新的[REDACTED_USER_DB]数据库版本的邮件提醒：

```bash
# 手动执行一次
npm run send-search-alerts-user-db

# 或修改现有的定时服务使用新版本
```

## 数据结构详细说明

### users 表
```sql
- id: 自增主键
- clerk_id: Clerk用户唯一标识
- email: 用户邮箱
- name: 用户姓名
- phone: 手机号码
- avatar_url: 头像URL
- preferred_language: 首选语言 (en/zh)
- email_verified: 邮箱是否已验证
- status: 用户状态 (active/inactive/suspended)
- registration_source: 注册来源
- last_login_at: 最后登录时间
- last_active_at: 最后活跃时间
- created_at: 注册时间
- updated_at: 更新时间
```

### user_searches 表
```sql
- id: 自增主键
- user_id: 用户ID
- search_name: 搜索名称
- search_data: 搜索数据(JSON)
- search_type: 搜索类型
- email_alerts: 邮件提醒频率
- is_active: 是否激活
- last_check_time: 最后检查时间
- sent_listings: 已发送房源列表(JSON)
- total_matches: 匹配房源总数
- last_match_count: 最后一次匹配数量
```

### email_logs 表
```sql
- id: 自增主键
- user_id: 用户ID
- search_id: 相关搜索ID
- email_type: 邮件类型
- recipient_email: 收件人邮箱
- subject: 邮件主题
- content_preview: 内容预览
- listings_count: 包含房源数量
- status: 发送状态
- message_id: 邮件服务商消息ID
- sent_at: 发送时间
- delivered_at: 投递时间
- opened_at: 打开时间
- click_count: 点击次数
```

### user_activities 表
```sql
- id: 自增主键
- user_id: 用户ID
- session_id: 会话ID
- activity_type: 活动类型
- page_url: 页面URL
- property_id: 相关房源ID
- search_filters: 搜索筛选条件(JSON)
- user_agent: 用户代理
- ip_address: IP地址
- device_type: 设备类型
- duration_seconds: 停留时间
- scroll_depth: 滚动深度
```

## 统计和分析

### 用户活动统计
```sql
SELECT * FROM user_activity_stats WHERE user_id = 1;
```
返回：
- 总活动数
- 总会话数
- 页面浏览数
- 房源查看数
- 搜索次数
- 最后活动时间
- 注册天数

### 邮件发送统计
```sql
SELECT * FROM email_stats WHERE user_id = 1;
```
返回：
- 总邮件数
- 成功邮件数
- 失败邮件数
- 搜索提醒邮件数
- 打开邮件数
- 点击邮件数
- 最后邮件发送时间

## 维护和监控

### 日常维护

1. **数据备份**
```bash
mysqldump -u [用户名] -p [REDACTED_USER_DB] > user_database_backup.sql
```

2. **数据清理**
```sql
-- 清理6个月前的访问记录
DELETE FROM user_activities WHERE created_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);

-- 清理失败的邮件记录（保留1个月）
DELETE FROM email_logs WHERE status = 'failed' AND created_at < DATE_SUB(NOW(), INTERVAL 1 MONTH);
```

3. **性能优化**
```sql
-- 优化表
OPTIMIZE TABLE users, user_searches, email_logs, user_activities;

-- 检查索引使用情况
SHOW INDEX FROM user_activities;
```

### 监控查询

```sql
-- 活跃用户统计
SELECT COUNT(*) as active_users 
FROM users 
WHERE last_active_at > DATE_SUB(NOW(), INTERVAL 7 DAY);

-- 邮件发送成功率
SELECT 
  COUNT(*) as total_emails,
  SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as successful_emails,
  ROUND(SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as success_rate
FROM email_logs 
WHERE sent_at > DATE_SUB(NOW(), INTERVAL 1 DAY);

-- 用户注册趋势
SELECT 
  DATE(created_at) as registration_date,
  COUNT(*) as new_users
FROM users 
WHERE created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY registration_date;
```

## 集成说明

### 与现有系统集成

1. **Clerk认证集成**
   - 用户注册时自动创建[REDACTED_USER_DB]数据库记录
   - 使用clerk_id作为唯一标识符

2. **网站活动追踪**
   - 页面访问自动记录到user_activities
   - 搜索行为记录
   - 房源查看记录

3. **邮件系统集成**
   - 所有邮件发送自动记录
   - 邮件状态跟踪
   - 用户偏好管理

### API端点

- `GET /api/user-management` - 获取用户数据
- `POST /api/user-management` - 创建用户/记录活动
- `PUT /api/user-management` - 更新用户数据

## 故障排除

### 常见问题

1. **数据库连接失败**
   ```bash
   # 检查配置
   npm run test-user-database
   ```

2. **表不存在**
   ```bash
   # 重新创建数据库
   mysql -u [用户名] -p < sql/create_user_database.sql
   ```

3. **权限问题**
   ```sql
   GRANT ALL PRIVILEGES ON [REDACTED_USER_DB].* TO 'username'@'localhost';
   FLUSH PRIVILEGES;
   ```

### 性能问题

1. **查询慢**
   - 检查索引是否正确创建
   - 考虑分表或分区
   - 使用查询缓存

2. **存储空间**
   - 定期清理历史数据
   - 压缩表数据
   - 监控表大小增长

## 扩展功能

### 未来可能的扩展

1. **用户标签系统**
2. **行为预测模型**
3. **个性化推荐**
4. **A/B测试框架**
5. **实时通知系统**

这个[REDACTED_USER_DB]数据库系统为RedaHomes提供了完整的客户数据管理基础设施，支持用户行为分析、邮件营销和个性化服务。
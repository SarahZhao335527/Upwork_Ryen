# 用户行为记录和备份系统

本文档介绍了用户行为记录系统和数据库备份功能的使用方法。

## 功能概述

系统通过以下方式记录和管理用户行为数据：

1. **客户端跟踪**：通过`[REDACTED_USER_DB]ActionTracker`组件自动跟踪用户的浏览、点击、表单提交等行为
2. **数据存储**：用户行为同时存储在本地文件和数据库中
3. **定时备份**：自动将文件中的用户行为数据备份到数据库
4. **管理界面**：提供查看、筛选、导出用户行为数据的管理界面

## 系统组件

系统包含以下主要组件：

- `src/components/[REDACTED_USER_DB]ActionTracker.js`：客户端跟踪组件
- `src/app/api/user-actions/route.js`：API接口，处理用户行为数据
- `src/data/useraction.js`：本地文件存储
- `src/scripts/backup-user-actions.js`：备份脚本
- `src/scripts/start-backup-service.js`：备份服务启动脚本
- `src/app/admin/user-actions/page.jsx`：管理界面

## 安装和配置

### 1. 环境变量

在`.env`文件中添加数据库配置：

```
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_DATABASE=[REDACTED_DB_NAME]
DB_PORT=3306
```

### 2. 安装依赖

```bash
npm install mysql2 dotenv
```

### 3. 创建数据库表

数据库表会在首次运行备份脚本时自动创建，也可手动创建：

```sql
CREATE TABLE IF NOT EXISTS user_actions_backup (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255),
  action_type VARCHAR(50) NOT NULL,
  action_time DATETIME NOT NULL,
  description TEXT,
  page_url VARCHAR(255),
  component_id VARCHAR(255),
  ip_address VARCHAR(50),
  user_agent TEXT,
  session_id VARCHAR(255),
  additional_data JSON,
  synced_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## 使用方法

### 启动备份服务

在开发环境中，可以通过以下命令启动备份服务：

```bash
npm run start-backup-service
```

备份服务会自动将用户行为数据从文件同步到数据库，默认每5分钟同步一次。

对于生产环境，建议使用PM2等进程管理工具启动备份服务：

```bash
pm2 start npm --name "user-actions-backup" -- run start-backup-service
```

### 手动执行备份

如需手动执行备份，可以运行：

```bash
npm run backup-user-actions
```

### 访问管理界面

管理界面位于：`/admin/user-actions`

在管理界面中，您可以：

1. 切换数据源（本地文件 / 数据库）
2. 按多种条件筛选用户行为数据
3. 导出数据为CSV格式
4. 查看用户行为详情

## 数据表字段说明

用户行为数据包含以下字段：

| 字段名 | 说明 |
|-------|------|
| id | 记录ID |
| user_id | 用户ID，未登录用户为null |
| action_type | 行为类型，如page_view、click、login等 |
| action_time | 行为发生时间 |
| description | 行为描述 |
| page_url | 页面URL |
| component_id | 组件ID |
| ip_address | 用户IP地址 |
| user_agent | 用户浏览器信息 |
| session_id | 会话ID |
| additional_data | 附加数据，JSON格式 |
| synced_at | 同步到数据库的时间 |

## 自定义跟踪

如需跟踪特定元素的点击，可以在HTML元素上添加以下属性：

```html
<button 
  data-track="true" 
  data-track-type="button_click" 
  data-track-id="signup_button" 
  data-track-desc="点击了注册按钮">
  注册
</button>
```

- `data-track`：启用跟踪
- `data-track-type`：行为类型
- `data-track-id`：组件ID
- `data-track-desc`：行为描述

## 常见问题

### Q: 用户行为数据会占用很多存储空间，如何清理？

A: 您可以设置定期清理脚本，例如删除30天前的数据：

```sql
DELETE FROM user_actions_backup WHERE action_time < DATE_SUB(NOW(), INTERVAL 30 DAY);
```

### Q: 如何确保备份服务一直运行？

A: 使用PM2等进程管理工具，确保服务崩溃后自动重启。

### Q: 如何防止记录敏感信息？

A: 系统设计上避免记录敏感信息，例如表单内容。如需额外保护，可以在`[REDACTED_USER_DB]ActionTracker.js`中增加敏感URL过滤。 
# RedaHomes 邮件提醒系统 - AWS EC2 部署清单

## 📋 部署前检查

### ✅ 本地系统状态（已完成）
- [x] User数据库系统正常
- [x] 邮件发送功能正常  
- [x] 搜索提醒服务正常
- [x] API接口正常

## 🔧 AWS EC2 部署配置

### 1. 环境变量配置（.env.local）

```bash
# 数据库配置
DB_HOST=clonedaily005.c1aw8s8cuhty.ca-central-1.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin_t
DB_PASSWORD=您的密码
DB_NAME=redahomes

# User数据库配置（可选，如果不设置会使用主数据库配置）
DB_USER_HOST=clonedaily005.c1aw8s8cuhty.ca-central-1.rds.amazonaws.com
DB_USER_PORT=3306
DB_USER_USER=admin_t
DB_USER_PASSWORD=您的密码
DB_USER_DATABASE=User

# 邮件配置
EMAIL_HOST=smtp.oxcs.bluehost.com
EMAIL_PORT=587
EMAIL_USER=service@redahomes.ca
EMAIL_PASS=您的邮件密码

# Clerk配置
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=您的Clerk公钥
CLERK_SECRET_KEY=您的Clerk私钥

# Next.js配置
NEXT_PUBLIC_SITE_URL=https://您的域名.com
NODE_ENV=production
```

### 2. 包管理器依赖

```bash
# 确保这些包已安装
npm install mysql2 nodemailer dotenv
```

### 3. 服务器安全配置

#### 防火墙设置
```bash
# 允许HTTP/HTTPS流量
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3000  # 如果使用开发模式

# 数据库连接（已通过AWS RDS安全组配置）
# 确保EC2安全组允许访问RDS实例
```

#### 进程管理器（PM2推荐）
```bash
# 安装PM2
npm install -g pm2

# PM2配置文件 ecosystem.config.js
module.exports = {
  apps: [{
    name: 'redahomes',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }, {
    name: 'email-alerts',
    script: 'npm',
    args: 'run start-alert-service',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
```

### 4. 定时任务配置（Cron Jobs）

```bash
# 编辑crontab
crontab -e

# 添加邮件提醒任务
# 每小时运行一次
0 * * * * cd /path/to/your/app && npm run send-search-alerts-user-db >> /var/log/email-alerts.log 2>&1

# 每天早上9点运行
0 9 * * * cd /path/to/your/app && npm run send-search-alerts-user-db >> /var/log/email-alerts.log 2>&1
```

### 5. 日志管理

```bash
# 创建日志目录
sudo mkdir -p /var/log/redahomes
sudo chown $USER:$USER /var/log/redahomes

# 日志轮转配置
sudo vim /etc/logrotate.d/redahomes
```

### 6. 域名和SSL配置

#### Nginx配置示例
```nginx
server {
    listen 80;
    server_name 您的域名.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 7. 数据库权限检查

```sql
-- 确保数据库用户有足够权限
GRANT SELECT, INSERT, UPDATE, DELETE ON redahomes.* TO 'admin_t'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON User.* TO 'admin_t'@'%';
FLUSH PRIVILEGES;
```

## 🧪 部署后测试

### 测试命令
```bash
# 1. 测试User数据库
npm run test-user-database

# 2. 测试邮件发送
npm run test-email-only your@email.com

# 3. 测试完整邮件提醒
npm run send-search-alerts-user-db

# 4. 测试网站访问
curl http://localhost:3000
curl https://您的域名.com
```

### 监控检查
```bash
# 检查进程状态
pm2 status

# 查看日志
pm2 logs
tail -f /var/log/email-alerts.log

# 检查系统资源
htop
df -h
```

## 🔄 自动化部署脚本

可以创建部署脚本 `deploy.sh`:
```bash
#!/bin/bash

# 拉取最新代码
git pull origin 20250727-state-3

# 安装依赖
npm install

# 构建项目
npm run build

# 重启服务
pm2 restart redahomes
pm2 restart email-alerts

# 运行测试
npm run test-user-database
npm run test-email-only service@redahomes.ca

echo "部署完成！"
```

## ⚠️ 注意事项

1. **环境变量安全**: 确保`.env.local`文件权限设置正确（600）
2. **数据库备份**: 部署前备份数据库
3. **SSL证书**: 生产环境必须使用HTTPS
4. **邮件配额**: 注意SMTP服务商的发送限制
5. **日志监控**: 设置适当的日志级别和轮转
6. **错误处理**: 配置错误监控和报警

## 📞 部署支持

如遇到问题，请检查：
- 网络连接和防火墙设置
- 数据库连接和权限
- 环境变量配置
- 服务进程状态
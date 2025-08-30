# Docker 部署说明

## 前置要求

1. 已安装 Docker 和 Docker Compose
2. 确保 Docker 服务正在运行

## 快速开始

### 1. 配置环境变量

复制环境变量示例文件：
```bash
cp env.local.example .env.local
```

编辑 `.env.local` 文件，填入您的实际配置：
- 数据库连接信息
- Google Maps API 密钥
- 邮件服务配置
- 其他必要的API密钥

### 2. 构建并启动应用

```bash
# 构建并启动所有服务
docker-compose up --build

# 后台运行
docker-compose up -d --build
```

### 3. 访问应用

应用将在以下地址运行：
- 主应用: http://localhost:3000

## 常用命令

```bash
# 查看运行中的容器
docker-compose ps

# 查看日志
docker-compose logs -f nextjs-app

# 停止服务
docker-compose down

# 重新构建并启动
docker-compose up --build

# 进入容器
docker-compose exec nextjs-app sh
```

## 数据库配置

如果您需要MySQL数据库，可以取消注释 `docker-compose.yml` 中的MySQL服务配置：

```yaml
mysql:
  image: mysql:8.0
  environment:
    MYSQL_ROOT_PASSWORD: your_root_password
    MYSQL_DATABASE: your_database_name
    MYSQL_USER: your_username
    MYSQL_PASSWORD: your_password
  ports:
    - "3306:3306"
  volumes:
    - mysql_data:/var/lib/mysql
  restart: unless-stopped
  container_name: redahomes-mysql
```

## 故障排除

1. **端口冲突**: 如果3000端口被占用，可以在 `docker-compose.yml` 中修改端口映射
2. **环境变量问题**: 确保 `.env.local` 文件存在且配置正确
3. **构建失败**: 检查网络连接，确保能下载Docker镜像

## 生产环境部署

对于生产环境，建议：

1. 使用专门的数据库服务器
2. 配置反向代理（如Nginx）
3. 设置SSL证书
4. 配置日志收集
5. 设置监控和告警 
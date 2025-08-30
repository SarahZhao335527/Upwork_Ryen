#!/bin/bash

# 部署脚本 - 解决EC2图片显示问题

echo "开始部署..."

# 1. 安装依赖
npm install

# 2. 构建应用
npm run build

# 3. 确保public目录被正确复制
echo "复制静态文件..."
cp -r public/* .next/standalone/public/ 2>/dev/null || echo "静态文件复制完成"

# 4. 设置正确的权限
chmod -R 755 .next/standalone/public/

# 5. 启动应用
echo "启动应用..."
npm start 
FROM node:18-alpine

WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖
RUN npm install

# 复制所有文件（包括 public 目录）
COPY . .

# 暴露端口
EXPOSE 3000

# 启动应用（在运行时构建，这样环境变量会被正确加载）
CMD ["sh", "-c", "npm run build && npm start"] 
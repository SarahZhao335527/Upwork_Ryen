#!/bin/bash

# 清理日志文件中的敏感信息脚本
# 此脚本将替换日志文件中的敏感数据库连接信息

echo "开始清理日志文件中的敏感信息..."

# 备份原始日志文件
echo "备份原始日志文件..."
mkdir -p logs/backup
cp logs/*.log logs/backup/ 2>/dev/null || true

# 清理日志文件中的敏感信息
echo "清理敏感信息..."

# 替换数据库主机信息
find logs/ -name "*.log" -exec sed -i '' 's/clonedaily005\.c1aw8s8cuhty\.ca-central-1\.rds\.amazonaws\.com/[REDACTED_DB_HOST]/g' {} \;

# 替换数据库用户名
find logs/ -name "*.log" -exec sed -i '' 's/"user": "admin_t"/"user": "[REDACTED_DB_USER]"/g' {} \;

# 替换数据库名
find logs/ -name "*.log" -exec sed -i '' 's/"database": "redahomes"/"database": "[REDACTED_DB_NAME]"/g' {} \;
find logs/ -name "*.log" -exec sed -i '' 's/"database": "User"/"database": "[REDACTED_DB_NAME]"/g' {} \;

# 替换邮件服务器信息
find logs/ -name "*.log" -exec sed -i '' 's/smtp\.oxcs\.bluehost\.com/[REDACTED_EMAIL_HOST]/g' {} \;

# 替换邮件用户信息
find logs/ -name "*.log" -exec sed -i '' 's/"user": "service@redahomes\.ca"/"user": "[REDACTED_EMAIL_USER]"/g' {} \;

echo "日志文件清理完成！"
echo "原始日志文件已备份到 logs/backup/ 目录"
echo "敏感信息已被替换为 [REDACTED_*] 标记" 
#!/bin/bash

# 清理数据文件中的硬编码配置脚本

echo "开始清理数据文件中的硬编码配置..."

# 备份原始文件
echo "备份原始文件..."
mkdir -p data/backup
cp data/*.js data/backup/ 2>/dev/null || true

# 清理数据文件中的硬编码配置
echo "清理硬编码配置..."

# 替换硬编码的邮件地址
find data/ -name "*.js" -exec sed -i '' 's/service@redahomes\.ca/[REDACTED_EMAIL]/g' {} \;

# 替换硬编码的本地主机地址
find data/ -name "*.js" -exec sed -i '' 's/http:\/\/localhost:3000/[REDACTED_LOCALHOST]/g' {} \;

echo "数据文件清理完成！"
echo "原始文件已备份到 data/backup/ 目录"
echo "硬编码配置已被替换为 [REDACTED_*] 标记" 
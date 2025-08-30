#!/bin/bash

# 清理文档文件中的硬编码配置脚本

echo "开始清理文档文件中的硬编码配置..."

# 备份原始文件
echo "备份原始文件..."
mkdir -p docs/backup
cp docs/*.md docs/backup/ 2>/dev/null || true

# 清理文档文件中的硬编码配置
echo "清理硬编码配置..."

# 替换硬编码的数据库配置
find docs/ -name "*.md" -exec sed -i '' 's/clonedaily005\.c1aw8s8cuhty\.ca-central-1\.rds\.amazonaws\.com/[REDACTED_DB_HOST]/g' {} \;
find docs/ -name "*.md" -exec sed -i '' 's/admin_t/[REDACTED_DB_USER]/g' {} \;
find docs/ -name "*.md" -exec sed -i '' 's/redahomes/[REDACTED_DB_NAME]/g' {} \;
find docs/ -name "*.md" -exec sed -i '' 's/User/[REDACTED_USER_DB]/g' {} \;

# 替换硬编码的邮件配置
find docs/ -name "*.md" -exec sed -i '' 's/smtp\.oxcs\.bluehost\.com/[REDACTED_EMAIL_HOST]/g' {} \;
find docs/ -name "*.md" -exec sed -i '' 's/service@redahomes\.ca/[REDACTED_EMAIL_USER]/g' {} \;

echo "文档文件清理完成！"
echo "原始文件已备份到 docs/backup/ 目录"
echo "硬编码配置已被替换为 [REDACTED_*] 标记" 
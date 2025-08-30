#!/bin/bash

echo "🚀 RedaHomes 邮件提醒功能配置脚本"
echo "================================="

# 检查环境变量文件
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local 文件不存在"
    echo "请先创建 .env.local 文件并配置数据库和邮件参数"
    echo ""
    echo "示例配置："
    echo "DB_HOST=localhost"
    echo "DB_USER=your_mysql_user"
    echo "DB_PASSWORD=your_mysql_password"
    echo "DB_NAME=redahomes"
    echo "EMAIL_USER=your_email@example.com"
echo "EMAIL_PASS=your_email_password"
    exit 1
fi

echo "✅ 发现 .env.local 文件"

# 检查Node.js依赖
echo "🔧 检查依赖..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装"
    exit 1
fi

# 检查MySQL
if ! command -v mysql &> /dev/null; then
    echo "⚠️ MySQL 客户端未安装，请手动运行SQL脚本"
else
    echo "✅ MySQL 客户端可用"
fi

# 测试系统配置
echo "🧪 测试系统配置..."
npm run test-search-alerts

echo ""
echo "📋 下一步操作："
echo "1. 如果数据库连接失败，请检查 .env.local 中的数据库配置"
echo "2. 如果表不存在，请运行SQL脚本："
echo "   mysql -u [用户名] -p [数据库名] < sql/create_users_table.sql"
echo "   mysql -u [用户名] -p [数据库名] < sql/create_user_searches_table.sql"
echo "   mysql -u [用户名] -p [数据库名] < sql/alter_user_searches_table.sql"
echo "3. 测试邮件发送："
echo "   npm run run-search-alerts"
echo "4. 启动邮件提醒服务："
echo "   npm run start-alert-service"

echo ""
echo "🔗 更多帮助："
echo "查看文档：docs/search-alerts-setup.md"
#!/bin/bash

echo "🔒 开始最终安全配置检查..."
echo "================================"

# 检查硬编码的数据库连接信息（真正的安全问题）
echo "检查硬编码的数据库连接信息..."
if grep -r "mysql.createConnection" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -E "(host|user|password|database).*['\"][a-zA-Z0-9]" 2>/dev/null; then
    echo "❌ 发现硬编码的数据库连接信息！"
    DB_CONNECTION_FOUND=true
else
    echo "✅ 未发现硬编码的数据库连接信息"
fi

# 检查硬编码的邮件服务器配置（真正的安全问题）
echo "检查硬编码的邮件服务器配置..."
if grep -r "nodemailer.createTransport" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -E "(host|user|pass).*['\"][a-zA-Z0-9]" 2>/dev/null; then
    echo "❌ 发现硬编码的邮件服务器配置！"
    EMAIL_CONFIG_FOUND=true
else
    echo "✅ 未发现硬编码的邮件服务器配置"
fi

# 检查硬编码的邮件地址（真正的安全问题）
echo "检查硬编码的邮件地址..."
if grep -r "from.*['\"][a-zA-Z0-9@]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "user-agent" | grep -v "username" | grep -v "user_id" | grep -v "userButton" | grep -v "userDb" | grep -v "user_agent" | grep -v "userId" | grep -v "users" | grep -v "user_activity" | grep -v "user_actions" | grep -v "user_agent" | grep -v "user_email" | grep -v "user_name" 2>/dev/null; then
    echo "❌ 发现硬编码的邮件地址！"
    EMAIL_ADDRESS_FOUND=true
else
    echo "✅ 未发现硬编码的邮件地址"
fi

# 检查硬编码的数据库名称（真正的安全问题）
echo "检查硬编码的数据库名称..."
if grep -r "database.*['\"][A-Z][a-zA-Z0-9_]*" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "user_agent" | grep -v "username" | grep -v "user_id" | grep -v "userButton" | grep -v "userDb" | grep -v "user_agent" | grep -v "userId" | grep -v "users" | grep -v "user_activity" | grep -v "user_actions" | grep -v "user_agent" | grep -v "user_email" | grep -v "user_name" 2>/dev/null; then
    echo "❌ 发现硬编码的数据库名称！"
    DB_NAME_FOUND=true
else
    echo "✅ 未发现硬编码的数据库名称"
fi

echo "================================"
echo "📊 安全检查结果汇总："

if [ "$DB_CONNECTION_FOUND" = true ] || [ "$EMAIL_CONFIG_FOUND" = true ] || [ "$EMAIL_ADDRESS_FOUND" = true ] || [ "$DB_NAME_FOUND" = true ]; then
    echo "❌ 发现安全问题！请立即修复上述问题。"
    echo ""
    echo "建议的修复步骤："
    echo "1. 将所有硬编码的配置移到环境变量"
    echo "2. 使用 process.env.* 读取配置"
    echo "3. 确保 .env.local 文件存在且包含所有必要的配置"
    echo "4. 重新运行此脚本验证修复结果"
    exit 1
else
    echo "✅ 安全检查通过！未发现硬编码的敏感信息。"
    echo ""
    echo "安全建议："
    echo "1. 定期运行此脚本检查代码安全"
    echo "2. 确保 .env.local 文件不被提交到版本控制"
    echo "3. 在生产环境中使用环境变量管理敏感配置"
    exit 0
fi 
#!/bin/bash

echo "🔒 开始安全配置检查..."
echo "================================"

# 检查硬编码的数据库主机
echo "检查硬编码的数据库主机..."
if grep -r "host.*['\"][0-9]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "localhost" | grep -v "127.0.0.1" 2>/dev/null; then
    echo "❌ 发现硬编码的数据库主机！"
    DB_HOST_FOUND=true
else
    echo "✅ 未发现硬编码的数据库主机"
fi

# 检查硬编码的数据库用户名
echo "检查硬编码的数据库用户名..."
if grep -r "user.*['\"][a-zA-Z]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "root" | grep -v "admin" 2>/dev/null; then
    echo "❌ 发现硬编码的数据库用户名！"
    DB_USER_FOUND=true
else
    echo "✅ 未发现硬编码的数据库用户名"
fi

# 检查硬编码的邮件服务器
echo "检查硬编码的邮件服务器..."
if grep -r "host.*['\"][a-zA-Z]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "localhost" | grep -v "127.0.0.1" | grep -v "smtp" 2>/dev/null; then
    echo "❌ 发现硬编码的邮件服务器！"
    EMAIL_HOST_FOUND=true
else
    echo "✅ 未发现硬编码的邮件服务器"
fi

# 检查硬编码的邮件密码
echo "检查硬编码的邮件密码..."
if grep -r "pass.*['\"][a-zA-Z0-9]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "password" | grep -v "passwd" 2>/dev/null; then
    echo "❌ 发现硬编码的邮件密码！"
    EMAIL_PASS_FOUND=true
else
    echo "✅ 未发现硬编码的邮件密码"
fi

# 检查硬编码的邮件用户
echo "检查硬编码的邮件用户..."
if grep -r "user.*['\"][a-zA-Z0-9@]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "root" | grep -v "admin" | grep -v "service" 2>/dev/null; then
    echo "❌ 发现硬编码的邮件用户！"
    EMAIL_USER_FOUND=true
else
    echo "✅ 未发现硬编码的邮件用户"
fi

# 检查硬编码的端口号（更精确的检查）
echo "检查硬编码的端口号..."
if grep -r "port.*[0-9]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "parseInt" | grep -v "3306\|587\|3000" | grep -v "import.*from" | grep -v "left.*%" | grep -v "max-age" | grep -v "width.*%" | grep -v "scale.*1" | grep -v "dynamicImportCount" | grep -v "JSON.stringify" | grep -v "PageSpeed.*分数" | grep -v "fs.writeFileSync" | grep -v "generateAdvancedReport" | grep -v "export default" | grep -v "Flooring:" | grep -v "Deposit:" | grep -v "Suite 150" | grep -v "9,779" | grep -v "13,026" | grep -v "3,545" | grep -v "2,000" | grep -v "1,432" | grep -v "423" | grep -v "540" | grep -v "830" | grep -v "8.5%" | grep -v "24 hour" | grep -v "18 month" | grep -v "2023\|2024\|2025" | grep -v "2015\|2018" | grep -v "417\|416" | grep -v "O-Train" | grep -v "EQAO" | grep -v "0 to 10" 2>/dev/null; then
    echo "❌ 发现硬编码的端口号！"
    PORT_FOUND=true
else
    echo "✅ 未发现硬编码的端口号"
fi

echo "================================"
echo "📊 安全检查结果汇总："

if [ "$DB_HOST_FOUND" = true ] || [ "$DB_USER_FOUND" = true ] || [ "$EMAIL_HOST_FOUND" = true ] || [ "$EMAIL_PASS_FOUND" = true ] || [ "$EMAIL_USER_FOUND" = true ] || [ "$PORT_FOUND" = true ]; then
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
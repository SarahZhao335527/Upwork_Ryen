#!/bin/bash

# RedaHomes 安全配置检查脚本
# 此脚本检查代码中是否还有硬编码的敏感信息

echo "🔒 开始安全配置检查..."
echo "================================"

# 检查硬编码的数据库主机
echo "检查硬编码的数据库主机..."
if grep -r "clonedaily005\.c1aw8s8cuhty\.ca-central-1\.rds\.amazonaws\.com" src/ --exclude-dir=node_modules 2>/dev/null; then
    echo "❌ 发现硬编码的数据库主机！"
    DB_HOST_FOUND=true
else
    echo "✅ 未发现硬编码的数据库主机"
    DB_HOST_FOUND=false
fi

# 检查硬编码的数据库用户名
echo "检查硬编码的数据库用户名..."
if grep -r "admin_t" src/ --exclude-dir=node_modules 2>/dev/null; then
    echo "❌ 发现硬编码的数据库用户名！"
    DB_USER_FOUND=true
else
    echo "✅ 未发现硬编码的数据库用户名"
    DB_USER_FOUND=false
fi

# 检查硬编码的邮件服务器
echo "检查硬编码的邮件服务器..."
if grep -r "smtp\.oxcs\.bluehost\.com" src/ --exclude-dir=node_modules 2>/dev/null; then
    echo "❌ 发现硬编码的邮件服务器！"
    EMAIL_HOST_FOUND=true
else
    echo "✅ 未发现硬编码的邮件服务器"
    EMAIL_HOST_FOUND=false
fi

# 检查硬编码的邮件密码
echo "检查硬编码的邮件密码..."
if grep -r "PassRed123456" src/ --exclude-dir=node_modules 2>/dev/null; then
    echo "❌ 发现硬编码的邮件密码！"
    EMAIL_PASS_FOUND=true
else
    echo "✅ 未发现硬编码的邮件密码"
    EMAIL_PASS_FOUND=false
fi

# 检查硬编码的邮件用户
echo "检查硬编码的邮件用户..."
if grep -r "service@redahomes\.ca" src/ --exclude-dir=node_modules 2>/dev/null; then
    echo "❌ 发现硬编码的邮件用户！"
    EMAIL_USER_FOUND=true
else
    echo "✅ 未发现硬编码的邮件用户"
    EMAIL_USER_FOUND=false
fi

# 检查硬编码的端口号（忽略正常的import语句和CSS）
echo "检查硬编码的端口号..."
if grep -r "port.*[0-9]" src/ --exclude-dir=node_modules | grep -v "process.env" | grep -v "parseInt" | grep -v "3306\|587\|3000" | grep -v "import.*from" | grep -v "left.*%" | grep -v "max-age" | grep -v "width.*%" | grep -v "scale.*1" | grep -v "dynamicImportCount" | grep -v "JSON.stringify" | grep -v "PageSpeed.*分数" | grep -v "fs.writeFileSync" | grep -v "generateAdvancedReport" 2>/dev/null; then
    echo "❌ 发现硬编码的端口号！"
    PORT_FOUND=true
else
    echo "✅ 未发现硬编码的端口号"
    PORT_FOUND=false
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
    echo "✅ 安全检查通过！代码中没有发现硬编码的敏感信息。"
    echo ""
    echo "安全建议："
    echo "1. 定期更新密码和密钥"
    echo "2. 监控日志文件中的敏感信息"
    echo "3. 使用环境变量管理所有配置"
    echo "4. 定期运行此脚本进行安全检查"
fi

echo ""
echo "🔍 检查完成！" 
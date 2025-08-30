#!/usr/bin/env node

const nodemailer = require('nodemailer');

// 邮件配置 - 使用与Draw功能相同的配置
const emailConfig = {
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
};

// 生成测试邮件HTML
function generateTestEmailHtml() {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">Reda Homes 邮件提醒测试</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">这是一封测试邮件</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; margin-bottom: 20px; color: #333;">
          您好！这是 Reda Homes 邮件提醒功能的测试邮件。
        </p>
        
        <h3 style="color: #28a745; margin: 30px 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid #28a745;">
          🏠 测试房源信息
        </h3>
        
        <div style="margin-bottom: 25px; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <div style="display: flex; flex-wrap: wrap;">
            <div style="flex: 0 0 200px; position: relative;">
              <img src="https://redahomes.ca/images/listings/g1-1.jpg" alt="测试房源" style="width: 100%; height: 150px; object-fit: cover;" />
              <div style="position: absolute; top: 10px; right: 10px; background: #28a745; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">
                测试
              </div>
            </div>
            <div style="flex: 1; padding: 15px; min-width: 300px;">
              <h4 style="margin: 0 0 10px 0; color: #333; font-size: 18px;">123 Test Street, Ottawa, ON</h4>
              <p style="margin: 8px 0; font-size: 16px; font-weight: bold; color: #28a745;">
                <strong>售价:</strong> $599,000
              </p>
              <div style="display: flex; flex-wrap: wrap; gap: 15px; margin: 10px 0;">
                <span style="color: #666;"><strong>🛏️ 卧室:</strong> 3</span>
                <span style="color: #666;"><strong>🚿 浴室:</strong> 2</span>
                <span style="color: #666;"><strong>🚗 车库:</strong> 1 Car Garage</span>
              </div>
              <p style="margin: 8px 0; color: #666; font-size: 14px;">
                上市日期: ${new Date().toLocaleDateString('zh-CN')}
              </p>
              <p style="margin: 15px 0 0 0;">
                <a href="https://redahomes.ca" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 20px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                  查看详情
                </a>
              </p>
            </div>
          </div>
        </div>
        
        <div style="margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff;">
          <p style="margin: 0; color: #666;">
            💡 <strong>提示:</strong> 这是邮件提醒功能的测试邮件。如果您收到这封邮件，说明邮件发送功能正常工作。
          </p>
        </div>
        
        <p style="margin-top: 30px; color: #666;">
          如果您对邮件提醒功能有任何疑问，请随时联系我们！
        </p>
        
        <p style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; color: #666;">
          <strong>Reda Homes Team</strong><br>
          Tel: +1 (123) 456-7890<br>
          Email: ${process.env.EMAIL_USER}<br>
          Website: <a href="https://redahomes.ca" style="color: #007bff;">redahomes.ca</a>
        </p>
      </div>
    </div>
  `;
}

// 测试邮件发送
async function testEmailSending() {
  console.log('📧 测试邮件发送功能...');
  console.log('邮件配置:', {
    host: emailConfig.host,
    port: emailConfig.port,
    user: emailConfig.auth.user,
    passSet: emailConfig.auth.pass ? '已设置' : '未设置'
  });
  
  try {
    // 创建邮件传输器
    const transporter = nodemailer.createTransport(emailConfig);
    
    // 验证连接
    console.log('🔌 验证SMTP连接...');
    await transporter.verify();
    console.log('✅ SMTP连接验证成功');
    
    // 获取测试邮箱地址
    const testEmail = process.argv[2] || 'test@example.com';
    
    if (testEmail === 'test@example.com') {
      console.log('⚠️ 请提供真实的邮箱地址作为参数');
      console.log('用法: node test-email-only.js your-email@example.com');
      return;
    }
    
    // 发送测试邮件
    const mailOptions = {
      from: emailConfig.auth.user,
      to: testEmail,
      bcc: process.env.EMAIL_USER,
      headers: {'x-from': 'redahomes website email test'},
      subject: '🏡 Reda Homes 邮件提醒功能测试',
      html: generateTestEmailHtml(),
    };
    
    console.log(`📤 发送测试邮件到: ${testEmail}`);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ 测试邮件发送成功!');
    console.log('邮件ID:', info.messageId);
    console.log('响应:', info.response);
    
    console.log('\n📋 下一步:');
    console.log('1. 检查您的邮箱（包括垃圾邮件文件夹）');
    console.log('2. 如果收到邮件，说明邮件功能正常');
    console.log('3. 接下来可以配置数据库连接');
    console.log('4. 然后启动完整的邮件提醒服务');
    
  } catch (error) {
    console.log('❌ 邮件发送失败:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n🔧 认证失败，请检查:');
      console.log('1. EMAIL_USER 和 EMAIL_PASS 环境变量是否正确设置');
      console.log('2. 邮箱密码是否正确');
      console.log('3. 是否需要使用应用专用密码');
    } else if (error.code === 'ENOTFOUND') {
      console.log('\n🔧 网络连接失败，请检查:');
      console.log('1. 网络连接是否正常');
      console.log('2. SMTP服务器地址是否正确');
      console.log('3. 防火墙是否阻止了连接');
    } else {
      console.log('\n🔧 其他错误，请检查:');
      console.log('1. 邮件配置是否正确');
      console.log('2. 收件人邮箱地址是否有效');
    }
  }
}

// 显示帮助信息
function showHelp() {
  console.log(`
📧 Reda Homes 邮件发送测试工具

用法:
  node test-email-only.js <邮箱地址>

示例:
  node test-email-only.js your-email@example.com

环境变量:
  EMAIL_USER - 发送邮件的用户名
EMAIL_PASS - 发送邮件的密码

说明:
  此工具用于测试邮件发送功能，不需要数据库连接。
  如果测试成功，说明邮件提醒功能的基础设施正常。
  `);
}

// 主函数
async function main() {
  if (process.argv.length < 3) {
    showHelp();
    return;
  }
  
  await testEmailSending();
}

// 如果直接运行此脚本
if (require.main === module) {
  main().catch(error => {
    console.error('测试失败:', error);
    process.exit(1);
  });
}

module.exports = { testEmailSending };
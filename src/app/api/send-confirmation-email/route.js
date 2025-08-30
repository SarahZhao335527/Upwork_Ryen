import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    // 解析请求体
    const body = await request.json();
    const { username, email, gender, age } = body;
    
    // 验证必填字段
    if (!username || !email || !gender || !age) {
      return NextResponse.json(
        { error: '所有字段都是必填的' },
        { status: 400 }
      );
    }
    
    // 创建邮件传输器
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false, // 使用TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    
    // 性别显示转换
    const genderDisplay = {
      'male': '男',
      'female': '女',
      'other': '其他'
    };
    
    // 邮件内容
    const mailOptions = {
      from: `"Reda Homes" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '感谢您的注册 - Reda Homes',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
          <h2 style="color: #333; text-align: center;">注册确认</h2>
          <p>尊敬的 <strong>${username}</strong>，</p>
          <p>感谢您在Reda Homes注册。我们已收到您的信息：</p>
          <ul>
            <li><strong>用户名:</strong> ${username}</li>
            <li><strong>邮箱:</strong> ${email}</li>
            <li><strong>性别:</strong> ${genderDisplay[gender] || gender}</li>
            <li><strong>年龄:</strong> ${age}</li>
          </ul>
          <p>我们将尽快处理您的注册信息，如有任何问题，请随时联系我们。</p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #777; font-size: 12px;">
            <p>此邮件由系统自动发送，请勿直接回复。</p>
            <p>&copy; ${new Date().getFullYear()} Reda Homes. 保留所有权利。</p>
          </div>
        </div>
      `
    };
    
    // 发送邮件
    await transporter.sendMail(mailOptions);
    
    // 返回成功响应
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('发送邮件失败:', error);
    
    return NextResponse.json(
      { error: '发送邮件失败，请稍后再试' },
      { status: 500 }
    );
  }
} 
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  let transporter = null;
  
  try {
    const {firstname, lastname, email, messages} = await request.json();

    // 参数验证
    if (!firstname || !lastname || !email || !messages) {
      return NextResponse.json(
        {error: 'Missing required fields', details: 'All fields are required'},
        {status: 400}
      );
    }

    // 创建邮件传输器，添加超时设置
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      },
      // 添加连接超时设置
      connectionTimeout: 10000, // 10秒连接超时
      greetingTimeout: 10000,   // 10秒问候超时
      socketTimeout: 30000,     // 30秒socket超时
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "Contact",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
          <p><strong>First Name: </strong>${firstname}</p>
          <p><strong>Last Name: </strong>${lastname}</p>
          <p><strong>Email: </strong>${email}</p>
          <p><strong>Messages: </strong>${messages}</p>
        </div>
      `
    };

    // 添加邮件发送超时处理
    const sendMailPromise = transporter.sendMail(mailOptions);
    const mailTimeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Email sending timeout')), 30000)
    );
    
    const info = await Promise.race([sendMailPromise, mailTimeoutPromise]);
    
    return NextResponse.json({
      success: true, 
      messageId: info.messageId,
      timestamp: new Date().toISOString()
    });
    
  } catch(error) {
    console.error('Contact email sending error:', error);
    
    let errorMessage = 'send mail failure';
    let statusCode = 500;
    
    if (error.message.includes('timeout')) {
      errorMessage = 'request timeout';
      statusCode = 408;
    } else if (error.message.includes('authentication')) {
      errorMessage = 'authentication failed';
      statusCode = 401;
    } else if (error.message.includes('connection')) {
      errorMessage = 'connection failed';
      statusCode = 503;
    }
    
    return NextResponse.json(
      {error: errorMessage, details: error.message, timestamp: new Date().toISOString()},
      {status: statusCode}
    );
  } finally {
    // 确保传输器被正确关闭
    if (transporter) {
      try {
        await transporter.close();
        console.log('Email transporter closed successfully');
      } catch (closeError) {
        console.error('Error closing email transporter:', closeError);
      }
    }
  }
}
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

/* use for debug in china
import { setGlobalDispatcher, ProxyAgent } from "undici";
*/

export async function POST(request) {
  let connection = null;
  
  try {
    const {token, name, email, phone, support, comment} = await request.json()

    if(!token) {
      return NextResponse.json(
        {error: 'send mail failure', details: 'token empty'},
        {status: 500}
      )
    }

    /* use for debug in china
    const httpDispatcher = new ProxyAgent({ uri: "http://127.0.0.1:7890" });
    setGlobalDispatcher(httpDispatcher);
    */

    // 添加超时处理的Google reCAPTCHA验证
    const recaptchaPromise = fetch('https://www.google.com/recaptcha/api/siteverify', {
      headers: {"Content-Type": "application/x-www-form-urlencoded"},
      method: 'POST',
      body: `secret=${process.env.GOOGLE_RECAPTCHA_SECRET}&response=${token}`
    });

    // 设置10秒超时
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('reCAPTCHA verification timeout')), 10000)
    );

    const response = await Promise.race([recaptchaPromise, timeoutPromise]);

    if(!response.ok) {
      return NextResponse.json(
        {error: 'send mail failure', details: 'fetch google failure'},
        {status: 500}
      )
    }
    
    const data = await response.json()
    if(!data.success) {
      return NextResponse.json(
        {error: 'send mail failure', details: data['error-codes']},
        {status: 500}
      )
    }

    // 创建邮件传输器，添加连接超时
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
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
      subject: "Contact us now",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
          <p><strong>Name: </strong>${name}</p>
          <p><strong>Email: </strong>${email}</p>
          <p><strong>Phone: </strong>${phone}</p>
          <p><strong>Support: </strong>${support}</p>
          <p><strong>Comment: </strong>${comment}</p>
        </div>
      `
    }
    
    // 添加邮件发送超时
    const sendMailPromise = transporter.sendMail(mailOptions);
    const mailTimeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Email sending timeout')), 30000)
    );

    const info = await Promise.race([sendMailPromise, mailTimeoutPromise]);
    
    return NextResponse.json({success: true, messageId: info.messageId});
    
  } catch(error) {
    console.error('Contact email sending error:', error);
    
    // 根据错误类型返回不同的错误信息
    let errorMessage = 'send mail failure';
    let errorDetails = error.message;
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
      {error: errorMessage, details: errorDetails},
      {status: statusCode}
    );
  } finally {
    // 确保连接被正确关闭
    if (connection) {
      try {
        await connection.end();
      } catch (closeError) {
        console.error('Error closing connection:', closeError);
      }
    }
  }
}
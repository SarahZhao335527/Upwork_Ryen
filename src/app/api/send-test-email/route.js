import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// 邮件配置
const emailConfig = {
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || ''
  }
};

export async function POST(request) {
  try {
    const { email, html, subject } = await request.json();
    
    if (!email || !html || !subject) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing required fields' 
      }, { status: 400 });
    }
    
    const transporter = nodemailer.createTransport(emailConfig);
    
    const mailOptions = {
      from: emailConfig.auth.user,
      to: email,
      subject: subject,
      html: html,
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Test email sent successfully:', info.messageId);
    
    return NextResponse.json({ 
      success: true, 
      messageId: info.messageId 
    });
    
  } catch (error) {
    console.error('Error sending test email:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to send email: ' + error.message 
    }, { status: 500 });
  }
} 
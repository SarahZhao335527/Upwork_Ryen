import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    const { email, listings, totalCount } = await request.json();
    
    if (!email || !listings || !Array.isArray(listings)) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }
    
    console.log('准备发送邮件到:', email);
    console.log('筛选出的房源数量:', listings.length);
    
    // 创建邮件传输器 - 使用环境变量配置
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
      }
    });
    
    // 记录认证信息（不包含完整密码）
    console.log('使用邮箱:', process.env.EMAIL_USER);
    console.log('密码是否已设置:', process.env.EMAIL_PASS ? '是' : '否');
    
    // 检查并确保图片URL格式正确
    const processedListings = listings.map(listing => {
      let imageUrl = listing.image || '';
      
      // 如果URL不是以http或https开头，添加https://前缀
      if (imageUrl && !imageUrl.match(/^https?:\/\//)) {
        imageUrl = `https://${imageUrl.replace(/^\/\//, '')}`;
      }
      
      console.log('处理房源图片URL:', {
        原始URL: listing.image,
        处理后URL: imageUrl
      });
      
      return {
        ...listing,
        image: imageUrl
      };
    });
    
    // 生成房源列表 HTML
    const listingsHtml = processedListings.map((listing, index) => {
      console.log(`构建房源 #${index + 1} HTML，图片URL: ${listing.image}`);
      return `
      <div style="margin-bottom: 20px; border: 1px solid #ddd; padding: 15px; border-radius: 5px;">
        <div style="display: flex; flex-wrap: wrap;">
          <div style="flex: 0 0 150px; margin-right: 15px;">
            <img src="${listing.image}" alt="${listing.title}" style="width: 100%; border-radius: 5px;" />
          </div>
          <div style="flex: 1;">
            <h3 style="margin-top: 0; margin-bottom: 10px;">${listing.title}</h3>
            <p style="margin: 5px 0;"><strong>Price:</strong> ${listing.price}</p>
            <p style="margin: 5px 0;">
              <span style="margin-right: 15px;"><strong>bedrooms:</strong> ${listing.bed}</span>
              <span style="margin-right: 15px;"><strong>bathrooms:</strong> ${listing.bath}</span>
              <span><strong>garage type:</strong> ${listing.GarageType}</span>
            </p>
            <p style="margin: 10px 0 0 0;">
              <a href="${listing.url}" style="background-color: #4CAF50; color: white; padding: 4px 15px; text-decoration: none; border-radius: 4px; display: inline-block;">View Detail</a>
            </p>
          </div>
        </div>
      </div>
    `;
    }).join('');
    
    // 邮件内容
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      bcc: process.env.EMAIL_USER,
      headers: {'x-from': 'redahomes website'},
      subject: `The ${totalCount} properties infomation you have selected - Reda Homes`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
          <h2 style="color: #333;">Hello！</h2>
          <p>Thank you for using Reda Homes' map filtering feature. Here is the information of the ${totalCount} properties you have selected:</p>
          
          <div style="margin: 30px 0;">
            ${listingsHtml}
          </div>
          
          <p>If you have any questions about these properties or need more information, please feel free to contact us at any time.</p>
          <p>Wishing you a pleasant home purchase!</p>
          <p style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd;">
            <strong>Reda Homes Team</strong><br>
            Tel: +1 (123) 456-7890<br>
            Email: ${process.env.EMAIL_USER}<br>
            Website: <a href="https://redahomes.ca">redahomes.ca</a>
          </p>
        </div>
      `,
    };
    
    // 发送邮件
    console.log('开始发送邮件...');
    const info = await transporter.sendMail(mailOptions);
    console.log('邮件发送成功:', info.messageId);
    
    return NextResponse.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('发送邮件失败:', error);
    return NextResponse.json(
      { error: '发送邮件失败', details: error.message },
      { status: 500 }
    );
  }
} 
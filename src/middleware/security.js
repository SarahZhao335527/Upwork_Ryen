import { NextResponse } from 'next/server';

// 安全中间件配置
const securityConfig = {
  // 允许的域名
  allowedOrigins: [
    'https://redahomes.ca',
    'https://www.redahomes.ca',
    process.env.NEXT_PUBLIC_SITE_URL
  ].filter(Boolean),
  
  // 速率限制配置
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 100, // 每个IP最多100个请求
  },
  
  // 可疑IP列表（可以动态更新）
  blockedIPs: new Set(),
  
  // 请求计数器
  requestCounts: new Map(),
};

// 清理过期的请求计数
function cleanupRequestCounts() {
  const now = Date.now();
  for (const [key, data] of securityConfig.requestCounts.entries()) {
    if (now - data.timestamp > securityConfig.rateLimit.windowMs) {
      securityConfig.requestCounts.delete(key);
    }
  }
}

// 检查速率限制
function checkRateLimit(ip) {
  cleanupRequestCounts();
  
  const key = `rate_limit_${ip}`;
  const now = Date.now();
  const data = securityConfig.requestCounts.get(key);
  
  if (!data) {
    securityConfig.requestCounts.set(key, {
      count: 1,
      timestamp: now
    });
    return true;
  }
  
  if (now - data.timestamp > securityConfig.rateLimit.windowMs) {
    securityConfig.requestCounts.set(key, {
      count: 1,
      timestamp: now
    });
    return true;
  }
  
  if (data.count >= securityConfig.rateLimit.max) {
    return false;
  }
  
  data.count++;
  return true;
}

// 验证请求来源
function validateOrigin(request) {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  
  if (!origin && !referer) {
    return true; // 允许直接访问
  }
  
  if (origin && securityConfig.allowedOrigins.includes(origin)) {
    return true;
  }
  
  if (referer) {
    const refererUrl = new URL(referer);
    if (securityConfig.allowedOrigins.includes(refererUrl.origin)) {
      return true;
    }
  }
  
  return false;
}

// 检查可疑请求
function checkSuspiciousRequest(request) {
  const url = request.url;
  const userAgent = request.headers.get('user-agent') || '';
  
  // 检查可疑路径
  const suspiciousPaths = [
    '/wp-admin',
    '/phpmyadmin',
    '/admin',
    '/administrator',
    '/.env',
    '/config',
    '/backup',
    '/sql',
    '/database'
  ];
  
  for (const path of suspiciousPaths) {
    if (url.includes(path)) {
      return true;
    }
  }
  
  // 检查可疑User-Agent
  const suspiciousUserAgents = [
    'sqlmap',
    'nikto',
    'nmap',
    'scanner',
    'bot',
    'crawler'
  ];
  
  const lowerUserAgent = userAgent.toLowerCase();
  for (const agent of suspiciousUserAgents) {
    if (lowerUserAgent.includes(agent)) {
      return true;
    }
  }
  
  return false;
}

// 主安全中间件函数
export function securityMiddleware(request) {
  const ip = request.headers.get('x-forwarded-for') || 
             request.headers.get('x-real-ip') || 
             'unknown';
  
  // 检查IP是否被阻止
  if (securityConfig.blockedIPs.has(ip)) {
    return new NextResponse('Access Denied', { status: 403 });
  }
  
  // 检查速率限制
  if (!checkRateLimit(ip)) {
    console.warn(`Rate limit exceeded for IP: ${ip}`);
    return new NextResponse('Too Many Requests', { status: 429 });
  }
  
  // 检查可疑请求
  if (checkSuspiciousRequest(request)) {
    console.warn(`Suspicious request detected from IP: ${ip}`, {
      url: request.url,
      userAgent: request.headers.get('user-agent')
    });
    
    // 可以选择阻止或记录
    // return new NextResponse('Access Denied', { status: 403 });
  }
  
  // 验证来源（仅对API请求）
  if (request.nextUrl.pathname.startsWith('/api/')) {
    if (!validateOrigin(request)) {
      console.warn(`Invalid origin for API request from IP: ${ip}`, {
        origin: request.headers.get('origin'),
        referer: request.headers.get('referer')
      });
      return new NextResponse('Forbidden', { status: 403 });
    }
  }
  
  // 添加安全头
  const response = NextResponse.next();
  
  // 安全头配置
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // HSTS头（仅HTTPS）
  if (request.nextUrl.protocol === 'https:') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  
  return response;
}

// 导出中间件配置
export const config = {
  matcher: [
    /*
     * 匹配所有请求路径，除了以下开头的路径：
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

// 工具函数
export const securityUtils = {
  // 阻止IP
  blockIP: (ip) => {
    securityConfig.blockedIPs.add(ip);
    console.log(`IP blocked: ${ip}`);
  },
  
  // 解除IP阻止
  unblockIP: (ip) => {
    securityConfig.blockedIPs.delete(ip);
    console.log(`IP unblocked: ${ip}`);
  },
  
  // 获取被阻止的IP列表
  getBlockedIPs: () => Array.from(securityConfig.blockedIPs),
  
  // 获取请求统计
  getRequestStats: () => {
    const stats = {};
    for (const [key, data] of securityConfig.requestCounts.entries()) {
      const ip = key.replace('rate_limit_', '');
      stats[ip] = {
        count: data.count,
        timestamp: data.timestamp
      };
    }
    return stats;
  }
}; 
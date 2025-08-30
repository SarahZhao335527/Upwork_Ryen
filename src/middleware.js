import { NextResponse } from 'next/server';
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// 安全配置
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
    max: 2000, // 每个IP最多2000个请求（开发环境）
  },
  
  // 可疑IP列表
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

// 检查可疑请求
function checkSuspiciousRequest(req) {
  const url = req.url;
  const userAgent = req.headers.get('user-agent') || '';
  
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

// 创建路由匹配器
const isProtectedRoute = createRouteMatcher([
  '/admin(.*)',
  '/my-searches(.*)',
  '/api/user-actions(.*)',
  '/api/user-searches(.*)',
  '/api/user-management(.*)',
]);

export default clerkMiddleware((auth, req) => {
  const { pathname } = req.nextUrl;
  
  // 安全检查
  const ip = req.headers.get('x-forwarded-for') || 
             req.headers.get('x-real-ip') || 
             'unknown';
  
  // 检查IP是否被阻止
  if (securityConfig.blockedIPs.has(ip)) {
    return new NextResponse('Access Denied', { status: 403 });
  }
  
  // 检查速率限制（开发环境放宽限制）
  if (!checkRateLimit(ip)) {
    console.warn(`Rate limit exceeded for IP: ${ip}`);
    // 开发环境下不阻止请求，只记录警告
    if (process.env.NODE_ENV === 'development') {
      console.warn('Development mode: Allowing request despite rate limit');
    } else {
      return new NextResponse('Too Many Requests', { status: 429 });
    }
  }
  
  // 检查可疑请求
  if (checkSuspiciousRequest(req)) {
    console.warn(`Suspicious request detected from IP: ${ip}`, {
      url: req.url,
      userAgent: req.headers.get('user-agent')
    });
    
    // 记录可疑请求但不阻止（可以根据需要调整）
    // return new NextResponse('Access Denied', { status: 403 });
  }
  
  // 防止无限重定向 - 降低重定向限制
  const redirectCount = req.headers.get('x-redirect-count') || 0;
  if (redirectCount > 3) {
    return NextResponse.redirect(new URL('/404', req.url));
  }
  
  // 处理测试页面的重定向
  if (pathname.startsWith('/test-') || 
      pathname.startsWith('/debug-') ||
      pathname.includes('showdatabase') ||
      pathname.includes('showkml') ||
      pathname.includes('/email') ||
      pathname.includes('/register') ||
      pathname.includes('/sso-callback') ||
      pathname.includes('/properties') ||
      pathname.includes('/property-locations')) {
    
    // 为测试页面添加noindex头
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }
  
  // 处理API路由的错误
  if (pathname.startsWith('/api/')) {
    const response = NextResponse.next();
    
    // 添加CORS头
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // 添加缓存控制
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    // 添加安全头
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    
    return response;
  }
  
  // 处理静态资源
  if (pathname.startsWith('/_next/') || 
      pathname.startsWith('/static/') ||
      pathname.includes('.') && !pathname.includes('?')) {
    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return response;
  }
  
  // 优化重定向链 - 减少重定向次数
  const redirects = [
    { from: '/home', to: '/' },
    { from: '/homepage', to: '/' },
    { from: '/index.html', to: '/' },
    { from: '/index.php', to: '/' },
  ];
  
  for (const redirect of redirects) {
    if (pathname === redirect.from) {
      const response = NextResponse.redirect(new URL(redirect.to, req.url));
      response.headers.set('x-redirect-count', String(parseInt(redirectCount) + 1));
      return response;
    }
  }
  
  // 处理旧的URL格式 - 使用301永久重定向
  if (pathname.startsWith('/property/') && !pathname.startsWith('/property-locations/')) {
    const newUrl = '/single-v3' + pathname.replace('/property', '');
    const response = NextResponse.redirect(new URL(newUrl, req.url), 301);
    response.headers.set('x-redirect-count', String(parseInt(redirectCount) + 1));
    return response;
  }
  
  // 为所有响应添加安全头
  const response = NextResponse.next();
  
  // 安全头配置
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // HSTS头（仅HTTPS）
  if (req.nextUrl.protocol === 'https:') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  
  return response;
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
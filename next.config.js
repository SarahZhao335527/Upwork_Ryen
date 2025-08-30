/** @type {import('next').NextConfig} */

const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin();

const nextConfig = {
  images: {
    // 全局禁用 Next.js 图片优化，直接使用原始图片 URL，避免远程域名白名单带来的加载限制
    //unoptimized: true,
    formats: ['image/webp'],
    remotePatterns: [{
      protocol: 'https',
      hostname: 'zsbfjyqtqlwaoibuxqmq.supabase.co'
    }, {
      protocol: 'https',
      hostname: 'trreb-image.ampre.ca',
      port: '',
      pathname: '/**'
    }]
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      net: false,
      dns: false,
      tls: false,
      fs: false,
      request: false,
    }
    return config
  },
  output: "standalone",
  compress: true,
  poweredByHeader: false,
}

module.exports = withNextIntl(nextConfig)
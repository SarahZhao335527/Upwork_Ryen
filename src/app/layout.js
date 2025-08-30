import { ClerkProvider } from '@clerk/nextjs';
import { Inter, DM_Sans, Poppins } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import "./blog-custom.css";
import ClientInitializer from "@/components/common/ClientInitializer";
import UserActionTracker from '@/components/UserActionTracker';
import BottomNavigation from "@/components/common/BottomNavigation";
import AuthBootstrapper from '@/components/auth/AuthBootstrapper';
import {NextIntlClientProvider} from 'next-intl';
import {getUserLocale} from '@/i18n';
import SimpleStructuredData from '@/components/SEO/SimpleStructuredData';
import { setupSocialButtonRemoval } from '@/utils/removeSocialButtons';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import PerformanceOptimizer from '@/components/SEO/PerformanceOptimizer';

// 导入所有样式
import "../../node_modules/react-modal-video/scss/modal-video.scss";
import "aos/dist/aos.css";
import "../../public/scss/main.scss";
import "rc-slider/assets/index.css";

// DM_Sans font - 优化字体加载
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--body-font-family",
  display: 'swap', // 优化字体加载
  preload: true,
});

// Poppins font - 优化字体加载
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--title-font-family",
  display: 'swap', // 优化字体加载
  preload: true,
});

const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap', // 优化字体加载
  preload: true,
});

export const metadata = {
  title: "Ottawa School District Real Estate Search | Find Homes by School Zones",
  description: "Easily search Ottawa real estate by school zones. Perfect for families seeking homes near top schools. View school boundaries and homes for sale in one place.",
  keywords: "Ottawa real estate, school districts, homes for sale, school zones, Ottawa properties, real estate search, school boundaries, family homes",
  authors: [{ name: "RedaHomes" }],
  creator: "RedaHomes",
  publisher: "RedaHomes",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://redahomes.ca'),
  alternates: {
    canonical: '/',
    languages: {
      'en': '/en',
      'zh': '/zh',
    },
  },
  openGraph: {
    title: "Ottawa School District Real Estate Search | Find Homes by School Zones",
    description: "Easily search Ottawa real estate by school zones. Perfect for families seeking homes near top schools. View school boundaries and homes for sale in one place.",
    url: 'https://redahomes.ca',
    siteName: 'RedaHomes',
    images: [
      {
        url: '/images/reda-homes-logo.png',
        width: 800,
        height: 600,
        alt: 'RedaHomes Ottawa Real Estate',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Ottawa School District Real Estate Search | Find Homes by School Zones",
    description: "Easily search Ottawa real estate by school zones. Perfect for families seeking homes near top schools.",
    images: ['/images/reda-homes-logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
    yahoo: 'your-yahoo-verification-code',
  },
};

// 禁用Next.js开发工具图标
export function reportWebVitals() {
  // 返回空函数来禁用性能指标收集和开发工具图标
  return;
}

export default async function RootLayout({ children, params }) {
  const locale = await getUserLocale();
  const messages = (await import(`@/i18n/lang/${locale}.json`)).default;
  
  // 检查是否为测试或调试页面
  const isTestPage = params?.slug?.startsWith('test-') || 
                    params?.slug?.startsWith('debug-') ||
                    params?.slug?.includes('showdatabase') ||
                    params?.slug?.includes('showkml') ||
                    params?.slug?.includes('email') ||
                    params?.slug?.includes('register') ||
                    params?.slug?.includes('sso-callback') ||
                    params?.slug?.includes('my-searches') ||
                    params?.slug?.includes('properties') ||
                    params?.slug?.includes('property-locations');
  
  // 为测试页面设置noindex
  const robotsConfig = isTestPage ? {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  } : {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  };
  
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ClerkProvider
        appearance={{
          variables: {
            colorPrimary: "#0061DF",
            colorBackground: "#ffffff",
            colorText: "#181a20"
          },
          elements: {
            formButtonPrimary: "bg-primary border-primary",
            formFieldInput: "border-gray-300",
            card: "shadow-lg",
            // 强制隐藏Facebook和LinkedIn按钮
            socialButtonsBlockButtonFacebook: "hidden !important",
            socialButtonsBlockButtonLinkedIn: "hidden !important"
          },
          layout: {
            logoImageUrl: undefined,
            helpPageUrl: undefined,
            privacyPageUrl: undefined,
            termsPageUrl: undefined,
            logoLinkUrl: "/",
          }
        }}
        localization={{
          signIn: {
            start: {
              title: "Sign in to RedaHomes",
              subtitle: "Welcome back! Please sign in to continue"
            }
          },
          signUp: {
            start: {
              title: "Create your RedaHomes account",
              subtitle: "Welcome! Please fill in the details to get started."
            }
          }
        }}
        publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      >
        <html lang={locale}>
          <head>
            {/* 预连接重要域名 */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link rel="preconnect" href="https://api.clerk.dev" />
            <link rel="preconnect" href="https://clerk.redahomes.ca" />
            <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
            <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
            
            {/* 预加载关键资源（仅存在的文件）*/}
            <link rel="preload" href="/images/reda-homes-logo.png" as="image" />
            
            <GoogleAnalytics />
            <SimpleStructuredData />
            {/* 为测试页面添加noindex meta标签 */}
            {isTestPage && (
              <meta name="robots" content="noindex, nofollow" />
            )}
          </head>
          <body className={`${inter.className} ${dmSans.variable} ${poppins.variable}`}>
            {/* 性能优化组件 */}
            <PerformanceOptimizer />
            {/* 登录后一次性上报组件：确保任意登录路径都会触发创建/检查用户 */}
            <AuthBootstrapper />
            <UserActionTracker>
              <ClientInitializer>
                <div className="wrapper ovh" style={{ minHeight: '100vh' }}>
                  {children}
                  <BottomNavigation />
                </div>
              </ClientInitializer>
            </UserActionTracker>
            {/* 移除会在hydration前修改DOM的内联脚本，改由客户端组件处理 */}
          </body>
        </html>
      </ClerkProvider>
    </NextIntlClientProvider>
  );
}

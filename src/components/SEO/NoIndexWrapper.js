'use client';

import { usePathname } from 'next/navigation';
import Head from 'next/head';

export default function NoIndexWrapper({ children }) {
  const pathname = usePathname();
  
  // 检查是否为测试或调试页面
  const isTestPage = pathname?.startsWith('/test-') || 
                    pathname?.startsWith('/debug-') ||
                    pathname?.includes('showdatabase') ||
                    pathname?.includes('showkml') ||
                    pathname?.includes('/email') ||
                    pathname?.includes('/register') ||
                    pathname?.includes('/sso-callback') ||
                    pathname?.includes('/my-searches') ||
                    pathname?.includes('/properties') ||
                    pathname?.includes('/property-locations') ||
                    pathname?.includes('/admin');

  if (isTestPage) {
    return (
      <>
        <Head>
          <meta name="robots" content="noindex, nofollow" />
          <meta name="googlebot" content="noindex, nofollow" />
        </Head>
        {children}
      </>
    );
  }

  return children;
} 
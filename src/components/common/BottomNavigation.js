"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FaHome, FaBlog, FaEnvelope, FaUser, FaSearch } from "react-icons/fa";
import { useTranslations } from 'next-intl';

// 动态导入Clerk组件，禁用SSR
const SignedIn = dynamic(() => import('@clerk/nextjs').then(mod => mod.SignedIn), { ssr: false });
const SignedOut = dynamic(() => import('@clerk/nextjs').then(mod => mod.SignedOut), { ssr: false });
const UserButton = dynamic(() => import('@clerk/nextjs').then(mod => mod.UserButton), { ssr: false });
const SignInButton = dynamic(() => import('@clerk/nextjs').then(mod => mod.SignInButton), { ssr: false });

const BottomNavigation = () => {
  const t = useTranslations('common');
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="bottom-navigation">
      <div className="bottom-nav-container">
        {/* 未登录用户看到的4个菜单 */}
        <SignedOut>
          <Link href="/" className={`bottom-nav-item ${pathname === "/" ? "active" : ""}`}>
            <FaHome className="bottom-nav-icon" />
            <span className="bottom-nav-text">{t('Home')}</span>
          </Link>
          
          <Link href="/blog" className={`bottom-nav-item ${pathname === "/blog" ? "active" : ""}`}>
            <FaBlog className="bottom-nav-icon" />
            <span className="bottom-nav-text">{t('Blog')}</span>
          </Link>
          
          <Link href="/contact" className={`bottom-nav-item ${pathname === "/contact" ? "active" : ""}`}>
            <FaEnvelope className="bottom-nav-icon" />
            <span className="bottom-nav-text">{t('Contact')}</span>
          </Link>
          
          <div className="bottom-nav-item bottom-nav-auth">
            {!mounted ? (
              // 服务器端渲染时的占位符
              <>
                <FaUser className="bottom-nav-icon" />
                <span className="bottom-nav-text">Sign In</span>
              </>
            ) : (
              // 客户端渲染时的实际Clerk组件
              <SignInButton mode="modal" appearance={{
                elements: {
                  formButtonPrimary: "bottom-nav-auth-content",
                  formButtonPrimaryText: "Sign In"
                }
              }}>
                <div className="bottom-nav-auth-content">
                  <FaUser className="bottom-nav-icon" />
                  <span className="bottom-nav-text">Sign In</span>
                </div>
              </SignInButton>
            )}
          </div>
        </SignedOut>

        {/* 登录用户看到的5个菜单（My Searches放在最接近登录按钮的位置） */}
        <SignedIn>
          <Link href="/" className={`bottom-nav-item ${pathname === "/" ? "active" : ""}`}>
            <FaHome className="bottom-nav-icon" />
            <span className="bottom-nav-text">{t('Home')}</span>
          </Link>
          
          <Link href="/blog" className={`bottom-nav-item ${pathname === "/blog" ? "active" : ""}`}>
            <FaBlog className="bottom-nav-icon" />
            <span className="bottom-nav-text">{t('Blog')}</span>
          </Link>
          
          <Link href="/contact" className={`bottom-nav-item ${pathname === "/contact" ? "active" : ""}`}>
            <FaEnvelope className="bottom-nav-icon" />
            <span className="bottom-nav-text">{t('Contact')}</span>
          </Link>
          
          <Link href="/my-searches" className={`bottom-nav-item ${pathname === "/my-searches" ? "active" : ""}`}>
            <FaSearch className="bottom-nav-icon" />
                            <span className="bottom-nav-text">{t('My Searches')}</span>
          </Link>
          
          <div className="bottom-nav-item bottom-nav-auth">
            {!mounted ? (
              // 服务器端渲染时的占位符
              <>
                <FaUser className="bottom-nav-icon" />
                <span className="bottom-nav-text">{t('Profile')}</span>
              </>
            ) : (
              // 客户端渲染时的实际Clerk组件
              <div className="bottom-nav-auth-content">
                <UserButton 
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      avatarBox: "w-6 h-6",
                      userButtonPopoverCard: "shadow-lg",
                      userButtonPopoverActionButton: "hover:bg-gray-100"
                    }
                  }}
                />
                <span className="bottom-nav-text">{t('Profile')}</span>
              </div>
            )}
          </div>
        </SignedIn>
      </div>
    </div>
  );
};

export default BottomNavigation; 
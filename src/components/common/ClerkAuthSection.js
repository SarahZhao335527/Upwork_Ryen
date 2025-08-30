"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

// 动态导入Clerk组件，禁用SSR
const SignedIn = dynamic(() => import('@clerk/nextjs').then(mod => mod.SignedIn), { ssr: false });
const SignedOut = dynamic(() => import('@clerk/nextjs').then(mod => mod.SignedOut), { ssr: false });
const UserButton = dynamic(() => import('@clerk/nextjs').then(mod => mod.UserButton), { ssr: false });
const SignInButton = dynamic(() => import('@clerk/nextjs').then(mod => mod.SignInButton), { ssr: false });

const ClerkAuthSection = ({ isMobile = false }) => {
  const t = useTranslations('common');
  const [mounted, setMounted] = useState(false);
  
  // 调试翻译 - 只在客户端执行
  useEffect(() => {
    console.log('Translation test:', t('SignIn'), t('Home'));
  }, [t]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 动态移除Facebook和LinkedIn按钮的函数
  const removeSocialButtons = () => {
    // 确保在客户端环境
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    
    // 方法1: 通过data-testid属性查找
    const facebookButton = document.querySelector('[data-testid="social-buttons-block-button-facebook"]');
    const linkedinButton = document.querySelector('[data-testid="social-buttons-block-button-linkedin"]');
    
    // 方法2: 通过文本内容查找
    const allButtons = document.querySelectorAll('button');
    const facebookButtonByText = Array.from(allButtons).find(button => 
      button.textContent?.includes('Facebook') || 
      button.textContent?.includes('facebook') ||
      button.innerHTML?.includes('Facebook')
    );
    const linkedinButtonByText = Array.from(allButtons).find(button => 
      button.textContent?.includes('LinkedIn') || 
      button.textContent?.includes('linkedin') ||
      button.innerHTML?.includes('LinkedIn')
    );
    
    // 方法3: 通过class名称查找
    const facebookButtonByClass = document.querySelector('.cl-socialButtonsBlockButtonFacebook');
    const linkedinButtonByClass = document.querySelector('.cl-socialButtonsBlockButtonLinkedIn');
    
    // 移除找到的按钮
    [facebookButton, linkedinButton, facebookButtonByText, linkedinButtonByText, facebookButtonByClass, linkedinButtonByClass].forEach(button => {
      if (button) {
        button.style.display = 'none';
        button.style.visibility = 'hidden';
        button.style.opacity = '0';
        button.style.height = '0';
        button.style.width = '0';
        button.style.margin = '0';
        button.style.padding = '0';
        button.style.overflow = 'hidden';
        button.remove();
      }
    });
    
    // 方法4: 移除包含Facebook/LinkedIn的父容器
    const socialContainers = document.querySelectorAll('[class*="social"], [class*="Social"]');
    socialContainers.forEach(container => {
      const hasFacebook = container.textContent?.includes('Facebook') || container.innerHTML?.includes('Facebook');
      const hasLinkedIn = container.textContent?.includes('LinkedIn') || container.innerHTML?.includes('LinkedIn');
      
      if (hasFacebook || hasLinkedIn) {
        container.style.display = 'none';
        container.style.visibility = 'hidden';
      }
    });
  };

  // 监听DOM变化，持续移除按钮
  useEffect(() => {
    if (!mounted) return;

    // 立即执行一次
    removeSocialButtons();
    
    // 设置定时器，持续检查
    const interval = setInterval(removeSocialButtons, 1000);
    
    // 监听DOM变化
    const observer = new MutationObserver(() => {
      removeSocialButtons();
    });
    
    // 开始观察
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style']
    });
    
    return () => {
      clearInterval(interval);
      observer.disconnect();
    };
  }, [mounted]);

  // 在服务器端渲染时显示占位符
  if (!mounted) {
    return (
      <div className={`clerk-section ${isMobile ? 'mobile-clerk' : 'ms-4'}`}>
        <button className="clerk-login-btn" disabled>
          <span className="login-text">Sign In</span>
        </button>
      </div>
    );
  }

  // 客户端渲染时显示实际的Clerk组件
  return (
    <div className={`clerk-section ${isMobile ? 'mobile-clerk' : 'ms-4'}`}>
      <SignedOut>
        <SignInButton mode="modal">
          <button className="clerk-login-btn">
            <span className="login-text">Sign In</span>
          </button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <UserButton 
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "w-8 h-8",
              userButtonPopoverCard: "shadow-lg",
              userButtonPopoverActionButton: "hover:bg-gray-100"
            }
          }}
        />
      </SignedIn>
    </div>
  );
};

export default ClerkAuthSection; 
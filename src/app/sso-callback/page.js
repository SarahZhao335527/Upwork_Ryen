'use client'

import { useEffect } from "react";
import { useSignIn, useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function SSOCallback() {
  const { isLoaded: isSignInLoaded, signIn } = useSignIn();
  const { isLoaded: isSignUpLoaded, signUp } = useSignUp();
  const router = useRouter();
  
  
  // 创建用户记录的函数
  async function createUserRecord(user) {
    try {
      const response = await fetch('/api/user-management', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-user',
          clerk_id: user.id,
          email: user.emailAddresses[0].emailAddress,
          name: `${user.firstName} ${user.lastName}`,
          avatar_url: user.imageUrl,
          registration_source: 'google_oauth'
        })
      });
      const rawText = await response.clone().text().catch(() => '');
      const result = await response.json().catch(() => ({ error: 'invalid_json', rawText }));
      return result;
    } catch (error) {
      console.error('创建用户失败:', error);
      return { error: error.message };
    }
  }
  
  useEffect(() => {
    // 确保 Clerk 已加载
    if (!isSignInLoaded || !isSignUpLoaded) return;

    // 处理 OAuth 回调
    async function handleCallback() {
      try {
        // 尝试处理 signIn
        if (signIn.status === "needs_first_factor") {
          const result = await signIn.authenticateWithRedirect({
            strategy: "oauth_callback",
            redirectUrl: "/sso-callback",
            redirectUrlComplete: "/",
          });
          return;
        }
        
        // 尝试处理 signUp
        if (signUp.status === "needs_first_factor") {
          const result = await signUp.authenticateWithRedirect({
            strategy: "oauth_callback",
            redirectUrl: "/sso-callback",
            redirectUrlComplete: "/",
          });
          return;
        }
        
        // 如果OAuth成功完成，创建用户记录
        if (signIn.status === "complete" || signUp.status === "complete") {
          const currentUser = signIn.user || signUp.user;
          
          if (currentUser) {
            await createUserRecord(currentUser);
          }
        }
        
        // 如果没有进行中的 OAuth 流程，重定向到首页
        router.push("/");
      } catch (error) {
        console.error("SSO 回调错误:", error);
        router.push("/");
      }
    }
    
    handleCallback();
  }, [isSignInLoaded, isSignUpLoaded, signIn, signUp, router]);

  return (
    <div className="container mt-5 text-center">
      <div className="spinner-border" role="status">
        <span className="visually-hidden">加载中...</span>
      </div>
      <p className="mt-3">正在处理您的登录，请稍候...</p>
    </div>
  );
} 
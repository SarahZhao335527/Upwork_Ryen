'use client'

import { useState } from "react";
import { useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";

const SignIn = () => {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // 处理表单提交
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isLoaded) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // 使用 Clerk 的 signIn 方法
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        // 设置活跃会话
        await setActive({ session: result.createdSessionId });
        // 重定向到首页或其他页面
        router.push("/");
        router.refresh();
      } else {
        // 处理其他状态，如需要验证等
        console.log("登录未完成:", result);
        setError("登录未完成，请重试");
      }
    } catch (err) {
      console.error("登录错误:", err);
      setError(err.errors?.[0]?.message || "登录失败，请检查您的凭据");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-content">
      <div className="modal-header">
        <h5 className="modal-title">登录</h5>
      </div>
      {/* 登录表单 */}
      <div className="modal-body">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        <div className="login-form">
          <form onSubmit={handleSubmit}>
            <div className="mb-2">
              <label className="form-label">电子邮箱</label>
              <input
                type="email"
                className="form-control"
                placeholder="邮箱地址"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-2">
              <label className="form-label">密码</label>
              <input
                type="password"
                className="form-control"
                placeholder="密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="d-grid mb-2">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "登录中..." : "登录"}
              </button>
            </div>
            <div className="mb-2">
              <a href="#" className="text-decoration-none">
                忘记密码?
              </a>
            </div>
          </form>
        </div>
        {/* 社交登录按钮 */}
        <div className="social-login">
          <div className="text-center mb-2">或使用社交账号登录</div>
          <div className="d-flex justify-content-center gap-3">
            <button 
              className="btn btn-outline-secondary" 
              onClick={() => signIn?.authenticateWithRedirect({
                strategy: "oauth_google",
                redirectUrl: "/sso-callback",
                redirectUrlComplete: "/"
              })}
              disabled={isLoading || !isLoaded}
            >
              <i className="fab fa-google me-2"></i>谷歌
            </button>
            <button 
              className="btn btn-outline-secondary"
              onClick={() => signIn?.authenticateWithRedirect({
                strategy: "oauth_facebook",
                redirectUrl: "/sso-callback",
                redirectUrlComplete: "/"
              })}
              disabled={isLoading || !isLoaded}
            >
              <i className="fab fa-facebook-f me-2"></i>脸书
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;

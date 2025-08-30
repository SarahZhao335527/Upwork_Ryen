'use client'

import { useState } from "react";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

const SignUp = () => {
  const { isLoaded, signUp, setActive } = useSignUp();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // 处理第一步注册
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isLoaded) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // 使用 Clerk 的 signUp 方法
      await signUp.create({
        firstName,
        lastName,
        emailAddress: email,
        password,
      });

      // 开始邮箱验证流程
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      
      // 设置等待验证状态
      setPendingVerification(true);
    } catch (err) {
      console.error("注册错误:", err);
      setError(err.errors?.[0]?.message || "注册失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  // 处理验证码验证
  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (!isLoaded || !code) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // 验证邮箱
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === "complete") {
        // 设置活跃会话
        await setActive({ session: completeSignUp.createdSessionId });
        // 重定向到首页或其他页面
        router.push("/");
        router.refresh();
      } else {
        // 处理其他状态
        console.log("注册未完成:", completeSignUp);
        setError("验证未完成，请重试");
      }
    } catch (err) {
      console.error("验证错误:", err);
      setError(err.errors?.[0]?.message || "验证失败，请检查验证码");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-content">
      <div className="modal-header">
        <h5 className="modal-title">注册</h5>
      </div>
      <div className="modal-body">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        
        {!pendingVerification ? (
          // 注册表单
          <div className="signup-form">
            <form onSubmit={handleSubmit}>
              <div className="row mb-2">
                <div className="col">
                  <label className="form-label">名</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="名"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="col">
                  <label className="form-label">姓</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="姓"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>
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
                  {isLoading ? "注册中..." : "注册"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          // 验证码表单
          <div className="verification-form">
            <form onSubmit={handleVerify}>
              <div className="mb-3">
                <label className="form-label">验证码</label>
                <p className="text-muted small">
                  我们已向您的邮箱发送了验证码，请输入验证码完成注册。
                </p>
                <input
                  type="text"
                  className="form-control"
                  placeholder="验证码"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>
              <div className="d-grid mb-2">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? "验证中..." : "验证"}
                </button>
              </div>
            </form>
          </div>
        )}
        
        {/* 社交注册按钮 */}
        {!pendingVerification && (
          <div className="social-signup">
            <div className="text-center mb-2">或使用社交账号注册</div>
            <div className="d-flex justify-content-center gap-3">
              <button 
                className="btn btn-outline-secondary"
                onClick={() => signUp?.authenticateWithRedirect({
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
                onClick={() => signUp?.authenticateWithRedirect({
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
        )}
      </div>
    </div>
  );
};

export default SignUp;

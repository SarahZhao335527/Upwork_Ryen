"use client";

import { SessionProvider } from "next-auth/react";
import CheckAuth from "@/components/common/CheckAuth";
import Link from "next/link";

export default function AdminLogin() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card shadow">
              <div className="card-body p-5">
                {/* Header */}
                <div className="text-center mb-4">
                  <Link href="/" className="text-decoration-none">
                    <h2 className="text-primary mb-2">RedaHomes</h2>
                  </Link>
                  <h4 className="text-dark">管理员登录</h4>
                  <p className="text-muted">请使用管理员账户登录</p>
                </div>

                {/* Login Section */}
                <div className="text-center">
                  <SessionProvider>
                    <CheckAuth />
                  </SessionProvider>
                </div>

                {/* Footer */}
                <div className="text-center mt-4">
                  <hr />
                  <Link href="/" className="text-muted text-decoration-none">
                    ← 返回首页
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 
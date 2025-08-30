"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminIndex() {
  const router = useRouter();

  useEffect(() => {
    // 自动重定向到管理员登录页面
    router.push("/admin/login");
  }, [router]);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">重定向中...</span>
      </div>
    </div>
  );
} 
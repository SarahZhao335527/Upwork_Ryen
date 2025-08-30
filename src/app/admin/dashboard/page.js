"use client";

import { SessionProvider, useSession } from "next-auth/react";
import CheckAuth from "@/components/common/CheckAuth";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

function DashboardContent() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return; // 等待session加载
    if (!session) {
      router.push("/admin/login"); // 未登录则跳转到管理员登录页
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">加载中...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return null; // 正在重定向
  }

  return (
    <div className="min-vh-100 bg-light">
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <Link href="/" className="navbar-brand">
            RedaHomes 管理后台
          </Link>
          <div className="navbar-nav ms-auto">
            <CheckAuth />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container-fluid py-4">
        <div className="row">
          {/* Sidebar */}
          <div className="col-md-3 col-lg-2">
            <div className="bg-white rounded shadow-sm p-3">
              <h6 className="text-muted mb-3">管理功能</h6>
              <ul className="nav flex-column">
                <li className="nav-item">
                  <Link href="/admin/user-actions" className="nav-link">
                    用户行为分析
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/dashboard" className="nav-link active">
                    仪表板
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/" className="nav-link text-muted">
                    返回首页
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Panel */}
          <div className="col-md-9 col-lg-10">
            <div className="bg-white rounded shadow-sm p-4">
              <h2 className="mb-4">管理员仪表板</h2>
              
              {/* Welcome Card */}
              <div className="card mb-4">
                <div className="card-body">
                  <h5 className="card-title">欢迎，{session.user.email}</h5>
                  <p className="card-text text-muted">
                    您已成功登录到RedaHomes管理后台。这里是使用next-auth认证的管理员专用区域。
                  </p>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="row">
                <div className="col-md-4 mb-3">
                  <div className="card border-primary">
                    <div className="card-body text-center">
                      <h5 className="card-title text-primary">系统状态</h5>
                      <p className="card-text">
                        <span className="badge bg-success">正常运行</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="card border-info">
                    <div className="card-body text-center">
                      <h5 className="card-title text-info">认证系统</h5>
                      <p className="card-text">
                        <span className="badge bg-info">Next-Auth</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="card border-warning">
                    <div className="card-body text-center">
                      <h5 className="card-title text-warning">访问权限</h5>
                      <p className="card-text">
                        <span className="badge bg-warning">管理员</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card">
                <div className="card-header">
                  <h6 className="mb-0">快速操作</h6>
                </div>
                <div className="card-body">
                  <div className="d-flex gap-2 flex-wrap">
                    <Link href="/admin/user-actions" className="btn btn-primary">
                      查看用户行为
                    </Link>
                    <Link href="/" className="btn btn-outline-secondary">
                      返回首页
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <SessionProvider>
      <DashboardContent />
    </SessionProvider>
  );
} 
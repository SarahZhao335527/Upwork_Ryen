'use client';

import BottomNavigation from '@/components/common/BottomNavigation';
import { useState } from 'react';

const TestBottomNavPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="fas fa-mobile-alt me-2"></i>
                底部导航测试页面
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>测试说明:</h5>
                <div className="alert alert-info">
                  <i className="fas fa-info-circle me-2"></i>
                  <strong>功能说明:</strong>
                  <ul className="mb-0 mt-2">
                    <li><strong>未登录状态</strong>: 显示4个菜单（首页、博客、联系我们、登录）</li>
                    <li><strong>登录状态</strong>: 显示5个菜单（首页、博客、联系我们、我的检索、个人资料）</li>
                    <li><strong>菜单顺序</strong>: My Searches放在最接近登录按钮的位置</li>
                    <li><strong>权限控制</strong>: 只有登录用户才能看到"My Searches"选项</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>模拟登录状态:</h6>
                <div className="d-flex gap-2 mb-3">
                  <button 
                    className={`btn ${!isLoggedIn ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setIsLoggedIn(false)}
                  >
                    模拟未登录状态
                  </button>
                  <button 
                    className={`btn ${isLoggedIn ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setIsLoggedIn(true)}
                  >
                    模拟登录状态
                  </button>
                </div>
                <div className="alert alert-warning">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  <strong>注意:</strong> 这只是模拟状态，实际功能需要真实的Clerk登录状态。
                </div>
              </div>

              <div className="mb-4">
                <h6>菜单对比:</h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">未登录状态 (4个菜单)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li><i className="fas fa-home me-2 text-primary"></i>首页</li>
                          <li><i className="fas fa-blog me-2 text-primary"></i>博客</li>
                          <li><i className="fas fa-envelope me-2 text-primary"></i>联系我们</li>
                          <li><i className="fas fa-user me-2 text-primary"></i>登录</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">登录状态 (5个菜单)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li><i className="fas fa-home me-2 text-primary"></i>首页</li>
                          <li><i className="fas fa-blog me-2 text-primary"></i>博客</li>
                          <li><i className="fas fa-envelope me-2 text-primary"></i>联系我们</li>
                          <li><i className="fas fa-search me-2 text-success"></i>我的搜索</li>
                          <li><i className="fas fa-user me-2 text-primary"></i>个人资料</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6>修复内容:</h6>
                <div className="alert alert-success">
                  <i className="fas fa-check-circle me-2"></i>
                  <strong>已修复的问题:</strong>
                  <ul className="mb-0 mt-2">
                    <li>✅ 修复了"common.My Searches"显示问题，现在正确显示"My Searches"</li>
                    <li>✅ 调整了菜单顺序，将"My Searches"放在最接近登录按钮的位置</li>
                    <li>✅ 添加了中英文翻译支持</li>
                    <li>✅ 优化了响应式布局，确保5个菜单项良好显示</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>响应式测试:</h6>
                <div className="alert alert-success">
                  <i className="fas fa-check-circle me-2"></i>
                  <strong>测试方法:</strong>
                  <ul className="mb-0 mt-2">
                    <li>调整浏览器窗口大小到小于1400px宽度</li>
                    <li>观察底部导航的显示效果</li>
                    <li>测试不同屏幕尺寸下的菜单布局</li>
                    <li>验证"My Searches"只在登录后显示</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>技术实现:</h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">翻译键修复</h6>
                      </div>
                      <div className="card-body">
                        <pre className="mb-0" style={{fontSize: '12px'}}>
{`// 修复前
{t('My Searches')} // 显示为 "common.My Searches"

// 修复后  
{t('My Searches')} // 正确显示 "My Searches"`}
                        </pre>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">菜单顺序优化</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 首页 → 博客 → 联系我们</li>
                          <li>• 我的搜索 → 个人资料</li>
                          <li>• My Searches紧邻登录按钮</li>
                          <li>• 更好的用户体验</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="alert alert-info">
                <i className="fas fa-star me-2"></i>
                <strong>修复完成!</strong> 现在"My Searches"按钮正确显示，并且位置更接近登录按钮。
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 显示底部导航 */}
      <BottomNavigation />
    </div>
  );
};

export default TestBottomNavPage; 
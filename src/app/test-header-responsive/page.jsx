'use client';

import { useState } from 'react';

const TestHeaderResponsivePage = () => {
  const [currentSize, setCurrentSize] = useState('desktop');

  const simulateScreenSize = (size) => {
    setCurrentSize(size);
    // 这里可以添加实际的屏幕尺寸模拟逻辑
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="fas fa-desktop me-2"></i>
                Header响应式设计测试 - 修复版
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>当前模拟屏幕尺寸: <span className="badge bg-primary">{currentSize}</span></h5>
                <p className="text-muted">请调整浏览器窗口大小来测试header的响应式效果</p>
              </div>

              <div className="mb-4">
                <h6>修复说明:</h6>
                <div className="alert alert-success">
                  <i className="fas fa-check-circle me-2"></i>
                  <strong>已修复的问题:</strong>
                  <ul className="mb-0 mt-2">
                    <li>✅ <strong>强制隐藏菜单</strong>: 在1399px以下完全隐藏桌面菜单</li>
                    <li>✅ <strong>避免折叠</strong>: 使用!important确保菜单不会意外显示</li>
                                      <li>✅ <strong>底部导航</strong>: 在1399px以下显示底部导航</li>
                  <li>✅ <strong>中等屏幕优化</strong>: 在1200px-1400px之间也强制隐藏菜单</li>
                    <li>✅ <strong>布局优化</strong>: 确保header右侧只显示语言切换</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>断点说明:</h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">桌面端 (≥1400px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 显示完整菜单</li>
                          <li>• 显示通知栏</li>
                          <li>• 显示语言切换</li>
                          <li>• 隐藏底部导航</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">移动端 (≤1399px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• <strong>强制隐藏菜单</strong></li>
                          <li>• 保留通知栏</li>
                          <li>• 保留语言切换</li>
                          <li>• <strong>显示底部导航</strong></li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6>CSS规则:</h6>
                <div className="alert alert-info">
                  <i className="fas fa-code me-2"></i>
                  <strong>关键CSS规则:</strong>
                  <pre className="mb-0 mt-2" style={{fontSize: '12px'}}>
{`@media (max-width: 1399px) {
  .desktop-menu {
    display: none !important;
  }
  
  .col-auto .d-flex.align-items-center.gap-2 {
    display: none !important;
  }
  
  .col-auto .d-flex.align-items-center.gap-3 {
    justify-content: flex-end !important;
  }
}`}
                  </pre>
                </div>
              </div>

              <div className="mb-4">
                <h6>测试方法:</h6>
                <div className="alert alert-warning">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  <strong>测试步骤:</strong>
                  <ul className="mb-0 mt-2">
                    <li>1. 调整浏览器窗口宽度到1400px以下</li>
                    <li>2. 观察header菜单是否完全隐藏</li>
                    <li>3. 检查底部导航是否显示</li>
                    <li>4. 验证没有菜单折叠问题</li>
                    <li>5. 测试不同屏幕尺寸的过渡效果</li>
                  </ul>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('desktop')}
                >
                  <i className="fas fa-desktop me-1"></i>
                  桌面端 (≥1400px)
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('tablet')}
                >
                  <i className="fas fa-tablet-alt me-1"></i>
                  平板端 (1200px-1399px)
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('mobile')}
                >
                  <i className="fas fa-mobile-alt me-1"></i>
                  手机端 (≤1399px)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestHeaderResponsivePage; 
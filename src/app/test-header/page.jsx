'use client';

import { useState } from 'react';

const TestHeaderPage = () => {
  const [screenSize, setScreenSize] = useState('desktop');

  const simulateScreenSize = (size) => {
    setScreenSize(size);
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
                Header响应式设计测试
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>当前模拟屏幕尺寸: <span className="badge bg-primary">{screenSize}</span></h5>
                <p className="text-muted">请调整浏览器窗口大小来测试header的响应式效果</p>
              </div>

              <div className="mb-4">
                <h6>测试说明:</h6>
                <ul className="list-unstyled">
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>桌面端 (≥1400px)</strong>: 显示完整菜单、通知栏、语言切换
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>平板端 (768px-1399px)</strong>: 隐藏菜单，保留通知栏和语言切换
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>手机端 (≤768px)</strong>: 紧凑布局，隐藏通知栏，保留语言切换
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>小屏手机 (≤480px)</strong>: 最小化布局，只显示logo和语言切换
                  </li>
                </ul>
              </div>

              <div className="mb-4">
                <h6>优化特性:</h6>
                <ul className="list-unstyled">
                  <li>
                    <i className="fas fa-star text-warning me-2"></i>
                    <strong>紧凑布局</strong>: 移动端header高度从75px减少到60px
                  </li>
                  <li>
                    <i className="fas fa-star text-warning me-2"></i>
                    <strong>智能隐藏</strong>: 根据屏幕尺寸自动隐藏不重要的元素
                  </li>
                  <li>
                    <i className="fas fa-star text-warning me-2"></i>
                    <strong>避免遮挡</strong>: 确保所有元素都在一行内显示，不会折叠
                  </li>
                  <li>
                    <i className="fas fa-star text-warning me-2"></i>
                    <strong>美观设计</strong>: 保持品牌色彩和视觉一致性
                  </li>
                </ul>
              </div>

              <div className="alert alert-info">
                <i className="fas fa-info-circle me-2"></i>
                <strong>测试方法:</strong> 请调整浏览器窗口大小，观察header的变化。在移动端，菜单会完全隐藏，避免遮挡问题。
              </div>

              <div className="d-flex gap-2">
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('desktop')}
                >
                  <i className="fas fa-desktop me-1"></i>
                  桌面端
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('tablet')}
                >
                  <i className="fas fa-tablet-alt me-1"></i>
                  平板端
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('mobile')}
                >
                  <i className="fas fa-mobile-alt me-1"></i>
                  手机端
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => simulateScreenSize('small-mobile')}
                >
                  <i className="fas fa-mobile me-1"></i>
                  小屏手机
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestHeaderPage; 
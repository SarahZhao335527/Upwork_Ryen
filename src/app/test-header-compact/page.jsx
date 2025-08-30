'use client';

import { useState } from 'react';
import LangSwitch from '@/i18n/LangSwitch';

const TestHeaderCompactPage = () => {
  const [currentSize, setCurrentSize] = useState('desktop');

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="fas fa-compress me-2"></i>
                Header右侧菜单紧凑测试
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>Header右侧菜单优化</h5>
                <p className="text-muted">测试紧凑版本的header右侧菜单元素</p>
              </div>

              <div className="mb-4">
                <h6>优化说明:</h6>
                <div className="alert alert-success">
                  <i className="fas fa-check-circle me-2"></i>
                  <strong>已优化的项目:</strong>
                  <ul className="mb-0 mt-2">
                    <li>✅ <strong>Sign In按钮</strong>: 内边距从8px 16px缩小到6px 12px</li>
                    <li>✅ <strong>My Searches按钮</strong>: 内边距从6px 12px缩小到4px 8px</li>
                    <li>✅ <strong>语言切换按钮</strong>: 进一步缩小尺寸和间距</li>
                    <li>✅ <strong>元素间距</strong>: gap从0.5rem缩小到0.3rem</li>
                    <li>✅ <strong>字体大小</strong>: 所有按钮字体都相应缩小</li>
                    <li>✅ <strong>边框和圆角</strong>: 进一步优化视觉效果</li>
                    <li>✅ <strong>响应式优化</strong>: 在不同屏幕尺寸下都有紧凑调整</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>测试区域:</h6>
                <div className="border p-4 rounded">
                  <div className="d-flex justify-content-end align-items-center gap-3">
                    {/* 模拟My Searches按钮 */}
                    <button className="btn btn-primary" style={{
                      padding: '4px 8px',
                      fontSize: '0.85rem',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}>
                      <i className="fas fa-search" style={{fontSize: '0.9rem'}}></i>
                      My Searches
                    </button>
                    
                    {/* 模拟Sign In按钮 */}
                    <button className="btn btn-outline-primary" style={{
                      padding: '6px 12px',
                      fontSize: '13px',
                      borderRadius: '10px',
                      border: '1.5px solid',
                      minWidth: '80px',
                      height: '34px'
                    }}>
                      Sign In
                    </button>
                    
                    {/* 语言切换按钮 */}
                    <LangSwitch />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6>CSS规则:</h6>
                <div className="alert alert-info">
                  <i className="fas fa-code me-2"></i>
                  <strong>关键CSS规则:</strong>
                  <pre className="mb-0 mt-2" style={{fontSize: '12px'}}>
{`.clerk-section {
  gap: 0.3rem;
}

.clerk-login-btn {
  padding: 6px 12px;
  font-size: 13px;
  min-width: 80px;
  height: 34px;
  border: 1.5px solid;
  border-radius: 10px;
}

.my-searches-button {
  padding: 4px 8px;
  font-size: 0.85rem;
  border-radius: 6px;
  gap: 0.3rem;
}

.col-auto .d-flex.align-items-center.gap-3 {
  gap: 0.5rem !important;
}`}
                  </pre>
                </div>
              </div>

              <div className="mb-4">
                <h6>响应式断点:</h6>
                <div className="row">
                  <div className="col-md-4">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">桌面端 (≥1200px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• Sign In: 6px 12px, 13px</li>
                          <li>• My Searches: 4px 8px, 0.85rem</li>
                          <li>• 间距: 0.3rem</li>
                          <li>• 整体gap: 0.5rem</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">平板端 (≤1200px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• Sign In: 4px 8px, 12px</li>
                          <li>• My Searches: 3px 6px, 0.8rem</li>
                          <li>• 间距: 0.15rem</li>
                          <li>• 整体gap: 0.5rem</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">手机端 (≤768px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• Sign In: 3px 6px, 11px</li>
                          <li>• My Searches: 3px 6px, 0.8rem</li>
                          <li>• 间距: 0.15rem</li>
                          <li>• 整体gap: 0.5rem</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6>测试步骤:</h6>
                <div className="alert alert-warning">
                  <i className="fas fa-info-circle me-2"></i>
                  <strong>测试步骤:</strong>
                  <ul className="mb-0 mt-2">
                    <li>1. 访问主页查看header右侧菜单的紧凑效果</li>
                    <li>2. 观察按钮之间的间距是否缩小</li>
                    <li>3. 调整浏览器窗口大小测试响应式效果</li>
                    <li>4. 检查所有按钮的悬停效果是否正常</li>
                    <li>5. 测试语言切换功能是否正常工作</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestHeaderCompactPage; 
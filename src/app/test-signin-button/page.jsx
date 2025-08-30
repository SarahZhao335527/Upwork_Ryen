'use client';

import ClerkAuthSection from '@/components/common/ClerkAuthSection';

const TestSignInButtonPage = () => {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="fas fa-sign-in-alt me-2"></i>
                Sign In按钮美化效果
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>美化特性:</h5>
                <ul className="list-unstyled">
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>渐变背景</strong>: 使用品牌色彩渐变效果
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>悬停动画</strong>: 鼠标悬停时按钮上移并改变颜色
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>光效动画</strong>: 悬停时显示光线扫过效果
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>响应式设计</strong>: 在不同屏幕尺寸下都有良好显示
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>品牌一致性</strong>: 与整体设计风格保持一致
                  </li>
                </ul>
              </div>

              <div className="mb-4">
                <h6>测试说明:</h6>
                <div className="alert alert-info">
                  <i className="fas fa-info-circle me-2"></i>
                  <strong>测试方法:</strong>
                  <ul className="mb-0 mt-2">
                    <li>将鼠标悬停在Sign In按钮上</li>
                    <li>观察按钮的动画效果和颜色变化</li>
                    <li>点击按钮测试登录功能</li>
                    <li>调整浏览器窗口大小测试响应式效果</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>视觉效果:</h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-body text-center">
                        <h6>默认状态</h6>
                        <div className="d-flex justify-content-center">
                          <ClerkAuthSection />
                        </div>
                        <small className="text-muted">浅蓝色背景，品牌色彩边框</small>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-body text-center">
                        <h6>悬停效果</h6>
                        <div className="d-flex justify-content-center">
                          <div className="clerk-section">
                            <button className="clerk-login-btn" style={{pointerEvents: 'none'}}>
                              <span className="login-text">Sign In</span>
                            </button>
                          </div>
                        </div>
                        <small className="text-muted">鼠标悬停查看动画效果</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6>响应式测试:</h6>
                <div className="row">
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>桌面端</h6>
                      <div className="d-flex justify-content-center">
                        <ClerkAuthSection />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>平板端</h6>
                      <div className="d-flex justify-content-center">
                        <ClerkAuthSection />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>手机端</h6>
                      <div className="d-flex justify-content-center">
                        <ClerkAuthSection />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>移动端</h6>
                      <div className="d-flex justify-content-center">
                        <ClerkAuthSection isMobile={true} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6>技术实现:</h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">样式特性</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 渐变背景和边框</li>
                          <li>• 悬停时的颜色变化</li>
                          <li>• 上移动画效果</li>
                          <li>• 光线扫过动画</li>
                          <li>• 响应式尺寸调整</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">交互效果</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 鼠标悬停反馈</li>
                          <li>• 点击状态变化</li>
                          <li>• 禁用状态处理</li>
                          <li>• 平滑过渡动画</li>
                          <li>• 品牌色彩一致性</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="alert alert-success">
                <i className="fas fa-star me-2"></i>
                <strong>美化完成!</strong> Sign In按钮现在具有现代化的设计和良好的用户体验。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestSignInButtonPage; 
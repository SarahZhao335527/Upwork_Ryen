'use client';

import LangSwitch from '@/i18n/LangSwitch';

const TestLangSwitchPage = () => {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="fas fa-language me-2"></i>
                语言切换按钮美化效果
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>美化特性:</h5>
                <ul className="list-unstyled">
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>鼠标悬停效果</strong>: 鼠标移上去会变成小手，按钮会轻微上移
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>提示文字</strong>: 悬停时显示"点击切换语言"提示
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>渐变背景</strong>: 使用品牌色彩渐变效果
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>活跃状态</strong>: 当前语言高亮显示，带有阴影效果
                  </li>
                  <li>
                    <i className="fas fa-check text-success me-2"></i>
                    <strong>响应式设计</strong>: 在不同屏幕尺寸下都有良好显示
                  </li>
                </ul>
              </div>

              <div className="mb-4">
                <h6>测试说明:</h6>
                <div className="alert alert-info">
                  <i className="fas fa-info-circle me-2"></i>
                  <strong>测试方法:</strong>
                  <ul className="mb-0 mt-2">
                    <li>将鼠标悬停在语言切换按钮上</li>
                    <li>观察按钮的动画效果和提示文字</li>
                    <li>点击按钮测试语言切换功能</li>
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
                          <LangSwitch />
                        </div>
                        <small className="text-muted">当前语言高亮显示</small>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-body text-center">
                        <h6>悬停效果</h6>
                        <div className="d-flex justify-content-center">
                          <div className="lang-switch-container" style={{cursor: 'pointer'}}>
                            <div className="lang-switch-wrapper">
                              <span className="lang-option">中文</span>
                              <span className="lang-divider">|</span>
                              <span className="lang-option active">EN</span>
                            </div>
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
                        <LangSwitch />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>平板端</h6>
                      <div className="d-flex justify-content-center">
                        <LangSwitch />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>手机端</h6>
                      <div className="d-flex justify-content-center">
                        <LangSwitch />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6>小屏手机</h6>
                      <div className="d-flex justify-content-center">
                        <LangSwitch />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="alert alert-success">
                <i className="fas fa-star me-2"></i>
                <strong>美化完成!</strong> 语言切换按钮现在具有更好的视觉效果和用户体验。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestLangSwitchPage; 
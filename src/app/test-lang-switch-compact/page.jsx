'use client';

import LangSwitch from '@/i18n/LangSwitch';

const TestLangSwitchCompactPage = () => {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3 className="mb-0">
                <i className="fas fa-language me-2"></i>
                紧凑语言切换按钮测试
              </h3>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <h5>语言切换按钮优化</h5>
                <p className="text-muted">测试紧凑版本的中文/英文语言切换按钮</p>
              </div>

              <div className="mb-4">
                <h6>优化说明:</h6>
                <div className="alert alert-success">
                  <i className="fas fa-check-circle me-2"></i>
                  <strong>已优化的项目:</strong>
                  <ul className="mb-0 mt-2">
                    <li>✅ <strong>整体尺寸缩小</strong>: 按钮整体更加紧凑</li>
                    <li>✅ <strong>内边距优化</strong>: 从0.4rem 0.8rem缩小到0.25rem 0.6rem</li>
                    <li>✅ <strong>字体大小调整</strong>: 从14px缩小到13px</li>
                    <li>✅ <strong>间距优化</strong>: 选项间距从0.5rem缩小到0.3rem</li>
                    <li>✅ <strong>边框调整</strong>: 边框从2px缩小到1.5px</li>
                    <li>✅ <strong>圆角优化</strong>: 圆角从25px缩小到20px</li>
                    <li>✅ <strong>响应式优化</strong>: 在不同屏幕尺寸下都有相应的紧凑调整</li>
                  </ul>
                </div>
              </div>

              <div className="mb-4">
                <h6>测试区域:</h6>
                <div className="border p-4 rounded">
                  <div className="d-flex justify-content-center">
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
{`.lang-switch-wrapper {
  gap: 0.3rem;
  border: 1.5px solid rgba($primary-blue, 0.2);
  border-radius: 20px;
  padding: 0.25rem 0.6rem;
  font-size: 13px;
}

.lang-option {
  padding: 0.2rem 0.4rem;
  border-radius: 12px;
  font-size: 12px;
  letter-spacing: 0.3px;
}

.lang-divider {
  font-size: 11px;
  margin: 0 0.15rem;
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
                        <h6 className="mb-0">桌面端 (≥768px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 内边距: 0.25rem 0.6rem</li>
                          <li>• 字体: 13px</li>
                          <li>• 选项字体: 12px</li>
                          <li>• 分隔线字体: 11px</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">平板端 (≤768px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 内边距: 0.2rem 0.5rem</li>
                          <li>• 字体: 12px</li>
                          <li>• 选项字体: 11px</li>
                          <li>• 分隔线字体: 10px</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="mb-0">手机端 (≤480px)</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-0">
                          <li>• 内边距: 0.15rem 0.4rem</li>
                          <li>• 字体: 11px</li>
                          <li>• 选项字体: 10px</li>
                          <li>• 分隔线字体: 9px</li>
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
                    <li>1. 观察语言切换按钮是否更加紧凑</li>
                    <li>2. 点击按钮测试语言切换功能</li>
                    <li>3. 调整浏览器窗口大小测试响应式效果</li>
                    <li>4. 检查悬停效果是否正常</li>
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

export default TestLangSwitchCompactPage; 
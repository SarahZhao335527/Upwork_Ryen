'use client';

import { useTranslations } from 'next-intl';

const TestMySearchesPage = () => {
  const t = useTranslations('common');

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>测试 My Searches 翻译</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>当前翻译结果:</h3>
        <p><strong>My Searches:</strong> {t('My Searches')}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>翻译键检查:</h3>
        <p>使用的翻译键: 'My Searches'</p>
        <p>翻译函数: useTranslations('common') (common命名空间)</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>预期结果:</h3>
        <p>英文界面: My Searches</p>
        <p>中文界面: 我的搜索</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>调试信息:</h3>
        <p>如果显示的是英文，可能的原因:</p>
        <ul>
          <li>1. 当前语言设置为英文</li>
          <li>2. 翻译文件未正确加载</li>
          <li>3. 浏览器缓存问题</li>
        </ul>
      </div>

      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
        <h4>解决方案:</h4>
        <ol>
          <li>确保点击语言切换按钮切换到中文</li>
          <li>刷新页面</li>
          <li>清除浏览器缓存</li>
          <li>检查URL是否包含正确的语言参数</li>
        </ol>
      </div>
    </div>
  );
};

export default TestMySearchesPage; 
'use client';

import { useTranslations } from 'next-intl';

export default function TestTranslation() {
  const t = useTranslations();

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>翻译测试页面</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>测试 My Searches 翻译:</h3>
        <p><strong>英文:</strong> My Searches</p>
        <p><strong>中文:</strong> {t('My Searches')}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>测试其他翻译:</h3>
        <p><strong>Home:</strong> {t('Home')}</p>
        <p><strong>Blog:</strong> {t('Blog')}</p>
        <p><strong>Contact:</strong> {t('Contact')}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>测试按钮样式:</h3>
        <button 
          style={{
            fontSize: '14px',
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1.5px solid #0061DF',
            backgroundColor: 'transparent',
            color: '#0061DF',
            cursor: 'pointer'
          }}
        >
          {t('My Searches')}
        </button>
      </div>
    </div>
  );
} 
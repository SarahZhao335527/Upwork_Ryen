'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

const TestEmailFormat = () => {
  const t = useTranslations('common');
  const [emailHtml, setEmailHtml] = useState('');
  const [englishEmailHtml, setEnglishEmailHtml] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 模拟测试数据
  const mockSearch = {
    search_name: '测试搜索区域',
    preferred_language: 'zh'
  };

  const mockEnglishSearch = {
    search_name: 'Test Search Area',
    preferred_language: 'en'
  };

  const mockNewListings = [
    {
      ResourceRecordKey: '123456',
      StreetNumber: '123',
      StreetName: 'Main Street',
      StreetSuffix: '',
      City: 'Ottawa',
      StateOrProvince: 'ON',
      ListPrice: '750000',
      BedroomsTotal: '3',
      BathroomsTotalInteger: '2',
      GarageType: 'Attached',
      TransactionType: 'For Sale',
      image: 'https://redahomes.ca/images/listings/g1-1.jpg',
      OriginalEntryTimestamp: '2025-01-15T10:30:00Z'
    },
    {
      ResourceRecordKey: '123457',
      StreetNumber: '456',
      StreetName: 'Oak Avenue',
      StreetSuffix: '',
      City: 'Ottawa',
      StateOrProvince: 'ON',
      ListPrice: '850000',
      BedroomsTotal: '4',
      BathroomsTotalInteger: '3',
      GarageType: 'Detached',
      TransactionType: 'For Sale',
      image: 'https://redahomes.ca/images/listings/g1-2.jpg',
      OriginalEntryTimestamp: '2025-01-16T14:20:00Z'
    }
  ];

  const mockSoldListings = [
    {
      ResourceRecordKey: '123458',
      StreetNumber: '789',
      StreetName: 'Pine Road',
      StreetSuffix: '',
      City: 'Ottawa',
      StateOrProvince: 'ON',
      ClosePrice: '720000',
      BedroomsTotal: '3',
      BathroomsTotalInteger: '2',
      GarageType: 'Attached',
      TransactionType: 'For Sale',
      image: 'https://redahomes.ca/images/listings/g1-3.jpg',
      UnavailableDate: '2025-01-10T09:15:00Z'
    }
  ];

  const generateTestEmails = async () => {
    setIsLoading(true);
    try {
      // 生成中文邮件
      const chineseResponse = await fetch('/api/test-email-format', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          search: mockSearch,
          newListings: mockNewListings,
          soldListings: mockSoldListings
        }),
      });

      const chineseResult = await chineseResponse.json();
      if (chineseResult.success) {
        setEmailHtml(chineseResult.html);
      }

      // 生成英文邮件
      const englishResponse = await fetch('/api/test-email-format', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          search: mockEnglishSearch,
          newListings: mockNewListings,
          soldListings: mockSoldListings
        }),
      });

      const englishResult = await englishResponse.json();
      if (englishResult.success) {
        setEnglishEmailHtml(englishResult.html);
      }

      if (!chineseResult.success || !englishResult.success) {
        alert('生成邮件失败');
      }
    } catch (error) {
      console.error('Error generating emails:', error);
      alert('生成邮件时出错');
    } finally {
      setIsLoading(false);
    }
  };

  const sendTestEmail = async (language) => {
    const emailHtmlToSend = language === 'chinese' ? emailHtml : englishEmailHtml;
    const subject = language === 'chinese' ? '测试邮件格式 - RedaHomes' : 'Test Email Format - RedaHomes';
    
    if (!emailHtmlToSend) {
      alert('请先生成邮件内容');
      return;
    }

    const email = prompt(`请输入测试邮箱地址 (${language === 'chinese' ? '中文' : 'English'}):`);
    if (!email) return;

    try {
      const response = await fetch('/api/send-test-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          html: emailHtmlToSend,
          subject: subject
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert(`测试邮件已发送到: ${email}`);
      } else {
        alert('发送失败: ' + result.error);
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      alert('发送测试邮件时出错');
    }
  };

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <h2>邮件格式测试页面</h2>
          <p className="text-muted">测试邮件提醒的格式和内容 - 中英文版本</p>
          
          <div className="mb-4">
            <button 
              className="btn btn-primary me-2"
              onClick={generateTestEmails}
              disabled={isLoading}
            >
              {isLoading ? '生成中...' : '生成中英文测试邮件'}
            </button>
          </div>

          {(emailHtml || englishEmailHtml) && (
            <div className="row">
              {/* 中文版本 */}
              {emailHtml && (
                <div className="col-md-6 mb-4">
                  <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                      <h5>中文版本</h5>
                      <button 
                        className="btn btn-sm btn-success"
                        onClick={() => sendTestEmail('chinese')}
                      >
                        发送中文测试邮件
                      </button>
                    </div>
                    <div className="card-body">
                      <div 
                        dangerouslySetInnerHTML={{ __html: emailHtml }}
                        style={{ 
                          maxWidth: '100%', 
                          border: '1px solid #ddd',
                          borderRadius: '8px',
                          padding: '20px',
                          fontSize: '12px'
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 英文版本 */}
              {englishEmailHtml && (
                <div className="col-md-6 mb-4">
                  <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                      <h5>English Version</h5>
                      <button 
                        className="btn btn-sm btn-success"
                        onClick={() => sendTestEmail('english')}
                      >
                        Send English Test Email
                      </button>
                    </div>
                    <div className="card-body">
                      <div 
                        dangerouslySetInnerHTML={{ __html: englishEmailHtml }}
                        style={{ 
                          maxWidth: '100%', 
                          border: '1px solid #ddd',
                          borderRadius: '8px',
                          padding: '20px',
                          fontSize: '12px'
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 说明信息 */}
          <div className="row mt-4">
            <div className="col-12">
              <div className="alert alert-info">
                <h6>使用说明:</h6>
                <ul className="mb-0">
                  <li>点击"生成中英文测试邮件"按钮生成两种语言的邮件格式</li>
                  <li>左侧显示中文版本，右侧显示英文版本</li>
                  <li>可以分别发送中文或英文测试邮件到指定邮箱</li>
                  <li>修改邮件格式请编辑 <code>src/scripts/send-search-alerts-user-db.js</code> 文件</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestEmailFormat; 
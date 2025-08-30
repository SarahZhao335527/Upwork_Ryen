'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@clerk/nextjs';

const SaveSearchModal = ({ 
  isOpen, 
  onClose, 
  searchData, 
  onSave 
}) => {
  const t = useTranslations('common');
  const mapT = useTranslations('map');
  const { isSignedIn } = useAuth();
  const [searchName, setSearchName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showMaxSearchesModal, setShowMaxSearchesModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSave = async () => {
    if (!searchName.trim()) {
      setErrorMessage(mapT('Please enter a search name'));
      setShowErrorModal(true);
      return;
    }

    if (!isSignedIn) {
      alert(t('LoginRequired'));
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/user-searches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: searchName.trim(),
          searchData: searchData,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setShowSuccessModal(true);
        setSearchName('');
        onSave && onSave();
        onClose();
      } else {
        if (result.error === 'MAX_SEARCHES_REACHED') {
          setShowMaxSearchesModal(true);
        } else if (result.error === 'DUPLICATE_NAME') {
          setErrorMessage(mapT('Search name already exists'));
          setShowErrorModal(true);
        } else {
          setErrorMessage(mapT('Failed to save search'));
          setShowErrorModal(true);
        }
      }
    } catch (error) {
      console.error('Error saving search:', error);
      setErrorMessage(mapT('Failed to save search'));
      setShowErrorModal(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setSearchName('');
    onClose();
  };

  if (!isOpen && !showMaxSearchesModal && !showSuccessModal && !showErrorModal) return null;

  return (
    <>
      {/* 最大检索数自定义模态框 */}
      {showMaxSearchesModal && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999
          }}
        >
          <div style={{
            background: 'white',
            borderRadius: 8,
            padding: 32,
            minWidth: 320,
            textAlign: 'center',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{marginBottom: 16, fontSize: 18, fontWeight: 500}}>{mapT('Maximum 5 searches allowed')}</div>
            <button
              onClick={() => setShowMaxSearchesModal(false)}
              style={{
                marginTop: 12,
                padding: '8px 24px',
                background: '#AABFCB',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                fontSize: 15,
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              {mapT('Close') || '关闭'}
            </button>
          </div>
        </div>
      )}

      {/* 成功保存自定义模态框 */}
      {showSuccessModal && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999
          }}
        >
          <div style={{
            background: 'white',
            borderRadius: 8,
            padding: 32,
            minWidth: 320,
            textAlign: 'center',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{marginBottom: 16, fontSize: 18, fontWeight: 500, color: '#10b981'}}>✓</div>
            <div style={{marginBottom: 16, fontSize: 18, fontWeight: 500}}>{mapT('Search saved successfully')}</div>
            <button
              onClick={() => setShowSuccessModal(false)}
              style={{
                marginTop: 12,
                padding: '8px 24px',
                background: '#BFAE9B',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                fontSize: 15,
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              {mapT('Close') || '关闭'}
            </button>
          </div>
        </div>
      )}

      {/* 错误信息自定义模态框 */}
      {showErrorModal && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999
          }}
        >
          <div style={{
            background: 'white',
            borderRadius: 8,
            padding: 32,
            minWidth: 320,
            textAlign: 'center',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{marginBottom: 16, fontSize: 18, fontWeight: 500, color: '#ef4444'}}>⚠</div>
            <div style={{marginBottom: 16, fontSize: 18, fontWeight: 500}}>{errorMessage}</div>
            <button
              onClick={() => setShowErrorModal(false)}
              style={{
                marginTop: 12,
                padding: '8px 24px',
                background: '#D8CFC4',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                fontSize: 15,
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              {mapT('Close') || '关闭'}
            </button>
          </div>
        </div>
      )}

      {/* 只有未显示其他弹窗时才显示主模态框 */}
      {isOpen && !showMaxSearchesModal && !showSuccessModal && !showErrorModal && (
        <div 
          tabIndex="-1" 
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999,
            pointerEvents: 'auto'
          }}
        >
          <div style={{ 
            margin: 0, 
            maxWidth: '500px', 
            width: '90%',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            <div className="modal-content" style={{ border: 'none', boxShadow: 'none' }}>
              <div style={{ 
                padding: '16px 20px',
                borderBottom: '1px solid #dee2e6',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h5 style={{ 
                  margin: 0, 
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#333'
                }}>{mapT('Save Research Area')}</h5>
                <button 
                  type="button" 
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '24px',
                    color: '#999',
                    cursor: 'pointer',
                    padding: '0',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={handleClose}
                  disabled={isSaving}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = '#f5f5f5';
                    e.target.style.color = '#666';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = '#999';
                  }}
                >
                  ×
                </button>
              </div>
              <div style={{ padding: '20px' }}>
                <div style={{ marginBottom: '16px' }}>
                  <label htmlFor="searchName" style={{ fontWeight: 500 }}>{mapT('Search Name')}</label>
                  <input
                    id="searchName"
                    type="text"
                    className="form-control"
                    value={searchName}
                    onChange={e => setSearchName(e.target.value)}
                    placeholder={mapT('Please enter a search name')}
                    disabled={isSaving}
                    style={{ marginTop: 8, marginBottom: 8 }}
                  />
                </div>
                <div style={{ color: '#888', fontSize: 13, marginBottom: 20 }}>{mapT('Search area will save current map area and filter conditions')}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                  <button
                    type="button"
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#D8CFC4',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                    onClick={handleClose}
                    disabled={isSaving}
                  >
                    {mapT('Cancel')}
                  </button>
                  <button
                    type="button"
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#BFAE9B',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    {isSaving ? mapT('Saving') : mapT('Save Search')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SaveSearchModal;
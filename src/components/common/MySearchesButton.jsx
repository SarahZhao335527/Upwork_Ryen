'use client';

import { SignedIn, SignedOut } from '@clerk/nextjs';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

const MySearchesButton = ({ className = "" }) => {
  const t = useTranslations('common');

  return (
    <>
      <SignedIn>
        <Link 
          href="/my-searches" 
          className={`btn btn-outline-primary d-flex align-items-center ${className}`}
          style={{
            fontSize: '14px',
            padding: '8px 16px',
            borderRadius: '8px',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            fontWeight: '500',
            transition: 'all 0.3s ease',
            border: '1.5px solid var(--primary-color, #0061DF)',
            backgroundColor: 'transparent',
            color: 'var(--primary-color, #0061DF)',
            boxShadow: '0 2px 4px rgba(0, 97, 223, 0.1)',
            height: '38px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary-color, #0061DF)';
            e.currentTarget.style.color = 'white';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 97, 223, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--primary-color, #0061DF)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 97, 223, 0.1)';
          }}
        >
          <i className="fas fa-search me-2" style={{ 
            fontSize: '13px',
            transition: 'transform 0.3s ease'
          }}></i>
          <span style={{ 
            marginTop: '1px',
            letterSpacing: '0.2px'
          }}>{t('My Searches')}</span>
        </Link>
      </SignedIn>
      <SignedOut>
        {/* 未登录时不显示 */}
      </SignedOut>
    </>
  );
};

export default MySearchesButton;
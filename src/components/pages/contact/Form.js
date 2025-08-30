"use client"

import React,{useState} from "react";
import {GoogleReCaptchaProvider} from 'react-google-recaptcha-v3';
import Recaptcha from '@/components/common/Recaptcha';
import { useTranslations } from 'next-intl';

const Form = () => {
  const t = useTranslations('common');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [token, setToken] = useState('');

  const sendEmail = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if(!e.target.form.checkValidity()) {
      e.target.form.reportValidity()
      return
    }

    setIsSendingEmail(true)
    const response = await fetch('/api/send-contactus-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          name: e.target.form.name.value,
          email: e.target.form.email.value,
          phone: e.target.form.phone.value,
          support: e.target.form.support.value,
          comment: e.target.form.comment.value
        }),
      });
    if(response.ok) {
      setEmailSent(true);
      setTimeout(() => {
        setEmailSent(false);
      }, 3000);
    } else {
      alert(t('Send Email failure, Please retry later'));
    }
    setIsSendingEmail(false)
  }

  return (
    <>
    <form className="form-style1">
            <GoogleReCaptchaProvider reCaptchaKey={process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY}>
              <Recaptcha setToken={setToken}/>
            </GoogleReCaptchaProvider>

            <div className="row">
              <div className="col-lg-12">
                <div className="mb20">
                  <input id="name" type="text" className="form-control" placeholder={t('Your Name')} required/>
                </div>
              </div>

              <div className="col-md-12">
                <div className="mb20">
                  <input id="email" type="email" className="form-control" placeholder={t('Your Email')} required/>
                </div>
              </div>

              <div className="col-lg-12">
                <div className="mb20">
                  <input id="phone" type="text" className="form-control" placeholder={t('Phone')} required/>
                </div>
              </div>

              <div className="col-lg-12">
                <div className="mb20">
                  <select id="support" className="form-select" required>
                    <option value="">{t('Support')}</option>
                    <option>{t('Buy')}</option>
                    <option>{t('Sell')}</option>
                    <option>{t('Rent Out')}</option>
                    <option>{t('Rent')}</option>
                    <option>{t('Other')}</option>
                  </select>
                </div>
              </div>

              <div className="col-md-12">
                <div className="mb10">
                  <textarea id="comment" cols={30} rows={4} placeholder={t('Your comment here')} defaultValue={""}/>
                </div>
              </div>

              <div className="col-md-12">
                <div className="d-grid">
                  <button type="submit" className="btn btn-success btn-lg" style={{color:'white',margin:'auto'}} onClick={sendEmail} disabled={isSendingEmail}>
                    {isSendingEmail ? t('Sending...') : t('Send Message')}
                  </button>
                </div>
              </div>
            </div>
          </form>
    {emailSent && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2000
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              width: '400px',
              maxWidth: '90%'
            }}
          >
            <h4 style={{ marginTop: 0 }}>{t('Contact Us')}</h4>
            <div style={{ color: '#4CAF50', marginBottom: '15px' }}>
              {t('Thank you! We will contact you later!')}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Form;

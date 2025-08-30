"use client";

import React,{useState, useEffect} from "react";
import {GoogleReCaptchaProvider} from 'react-google-recaptcha-v3';
import Recaptcha from '@/components/common/Recaptcha';
import { useTranslations } from 'next-intl';

const ContactUs = () => {
  const t = useTranslations('common');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [smallScreen, setSmallScreen] = useState(false);
  const [token, setToken] = useState('');

  const fixContactUs = () => {
    if(window.scrollY > 907) {
      let w = document.getElementsByClassName('container')[1].offsetWidth
      document.getElementById('contact-us').style.top = '116px'
      document.getElementById('contact-us').style.position = 'fixed'
      document.getElementById('contact-us').style.maxWidth = (w * 0.33 - 20) + 'px'
    } else {
      resetContactUs()
    }
  }

  const resetContactUs = () => {
    if(document.getElementById('contact-us')) {
      document.getElementById('contact-us').style.top = ''
      document.getElementById('contact-us').style.position = ''
      document.getElementById('contact-us').style.maxWidth = ''
    }
  }

  useEffect(() => {
    if(!smallScreen) {
      window.addEventListener("scroll", fixContactUs);
    } else {
      resetContactUs()
      window.removeEventListener("scroll", fixContactUs);
    }
    return () => {
      resetContactUs()
      window.removeEventListener("scroll", fixContactUs);
    }
  }, [smallScreen]);

  useEffect(() => {
    const checkScreenSize = () => {
      setSmallScreen(window.innerWidth <= 992);
    }
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => {
      window.removeEventListener('resize', checkScreenSize)
    };
  }, [])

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
    <p style={{color: "#57b49c", fontWeight: "700", fontSize: "20px", lineHeight: "1.4", marginBottom: "20px"}}>{t('Looking to buy or sell a home?')}</p>
    <div style={{color: "#57b49c", fontWeight: "600", fontSize: "16px", lineHeight: "1.8", marginBottom: "20px", whiteSpace: "pre-line"}}>
      {t('Get personalized property alerts')}
    </div>
    <div id="contact-us" className="default-box-shadow1 bdrs12 bdr1 p10 mb30 overflow-hidden contact-form">
              <p style={{color: "#2C3E50", fontWeight: "600", fontSize: "16px", lineHeight: "1.6", marginBottom: "20px"}} className="text">{t('YouCanContactUsUsingTheContactFormBelow')}</p>
      <div className="ps-navtab">
        <div className="tab-content" id="pills-tabContent">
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
        </div>
      </div>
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
    </div>
    </>
  );
};

export default ContactUs;

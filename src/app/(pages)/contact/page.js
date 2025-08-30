import CallToActions from "@/components/common/CallToActions";
import DefaultHeader from "@/components/common/DefaultHeader";
import MobileMenu from "@/components/common/mobile-menu";
import Form from "@/components/pages/contact/Form";
import { useTranslations } from 'next-intl';

export const metadata = {
  title: "Contact Us - Ottawa Real Estate Expert | RedaHomes",
  description: "Get in touch with RedaHomes for personalized Ottawa real estate services. Expert guidance for school district property searches, market insights, and professional real estate support.",
  keywords: "contact RedaHomes, Ottawa real estate agent, school district property search, Ottawa property consultation, real estate expert Ottawa",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "Contact Us - Ottawa Real Estate Expert | RedaHomes",
    description: "Get in touch with RedaHomes for personalized Ottawa real estate services. Expert guidance for school district property searches.",
    url: 'https://redahomes.ca/contact',
    siteName: 'RedaHomes',
    images: [
      {
        url: '/images/reda-homes-logo.png',
        width: 800,
        height: 600,
        alt: 'Contact RedaHomes Ottawa Real Estate',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Contact Us - Ottawa Real Estate Expert | RedaHomes",
    description: "Get in touch with RedaHomes for personalized Ottawa real estate services.",
    images: ['/images/reda-homes-logo.png'],
  },
  alternates: {
    canonical: 'https://redahomes.ca/contact',
  },
};

const Contact = () => {
  const t = useTranslations('common');
  
  return (
    <>
      {/* Main Header Nav */}
      <DefaultHeader />
      {/* End Main Header Nav */}

      {/* Mobile Nav  */}
      <MobileMenu />
      {/* End Mobile Nav  */}

      {/* Our Contact With Map */}
      <section className="p-0">
        <iframe
          className="home8-map contact-page"
          loading="lazy"
          src="https://maps.google.com/maps?q=Ottawa%2C%20ON%2C%20Canada&t=m&z=12&output=embed&iwloc=near"
          title={t('Ottawa, ON, Canada')}
          aria-label={t('Ottawa, ON, Canada')}
        />
      </section>
      {/* End Our Contact With Map */}

      {/* Start Our Contact Form */}
      <section>
        <div className="container">
          <div className="row d-flex align-items-start">
            <div className="col-lg-5">
              <div className="home8-contact-form default-box-shadow1 bdrs12 bdr1 p30 mb30-md bgc-white">
                <h2 className="form-title mb25">{t('Contact Us Now!')}</h2>
                <Form />
              </div>
            </div>
            {/* End .col */}

            <div className="col-lg-1"></div>

            <div className="col-lg-6">
              <div className="about-agent mb30 default-box-shadow1 bdrs12 bdr1 p30 bgc-white">
                <div className="agent-description" style={{fontSize: "18px", lineHeight: "1.4"}}>
                  <p className="mb10">
                    {t('sarah_intro')}
                  </p>
                  
                  <p className="mb10">
                    {t('platform_purpose')}
                  </p>
                  
                  <p className="mb10 fw-bold">
                    {t('school_focus')}
                  </p>
                  
                  <p className="mb10">
                    {t('strategic_approach')}
                  </p>
                  
                  <p className="text-thm2 fw-bold">
                    {t('always_ready')}
                  </p>
                </div>

                <div className="agent-details mt20" style={{fontSize: "18px", lineHeight: "1.4"}}>
                  <div className="mb20">
                    <p className="mb10">{t('Find homes in the right school districts')}</p>
                    <p className="mb10">{t('Send tailored property alerts')}</p>
                    <p className="mb10">{t('Provide pricing insights and market trends')}</p>
                    <p className="mb10">{t('Guide every step of the process with confidence')}</p>
                  </div>
                  <p className="mb0">
                    {t('coming_soon_insights')}
                  </p>
                </div>
              </div>
            </div>
            {/* End .col */}
          </div>
        </div>
      </section>
      {/* End Our Contact Form */}
    </>
  );
};

export default Contact;


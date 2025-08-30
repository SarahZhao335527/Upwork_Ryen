import { useEffect } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

const Recaptcha = ({setToken}) => {
  const { executeRecaptcha } = useGoogleReCaptcha();

  useEffect(() => {
    const verifyCallback = async () => {
      if (executeRecaptcha) {
        const token = await executeRecaptcha();
        setToken(token)
      }
    };
    verifyCallback();
  }, [executeRecaptcha]);

   return null;
};

export default Recaptcha;
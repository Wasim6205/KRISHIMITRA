import React, { createContext, useContext, useMemo, useState } from 'react';

const DICTIONARY = {
  en: {
    brandName: 'KrishiMitra',
    brandTagline: 'Smart Farming. Better Decisions.',
    switchLang: 'हिन्दी',
    heroTitle: 'Your Trusted Digital Krishi Companion',
    heroSubtitle:
      'Crop problem guidance, transparent mandi prices, verified farming knowledge, crop bidding, and agriculture mentor support — all in one simple place.',
    getStarted: 'Create Account',
    signIn: 'Sign In',
    openWorkspace: 'Open Home',
    registerTitle: 'Create KrishiMitra Account',
    registerSubtitle: 'Quick setup using your mobile number or email',
    loginTitle: 'Sign In to KrishiMitra',
    loginSubtitle: 'Use your registered mobile number or email',
    fullName: 'Full Name',
    identifierLabel: 'Mobile Number or Email',
    identifierPlaceholder: '9876543210 or name@example.com',
    passwordLabel: 'Password',
    languagePrefLabel: 'Preferred Language',
    logout: 'Sign Out',
    navHome: 'Home',
    navMandi: 'Mandi',
    navQuestions: 'Questions',
    navBidding: 'Crop Lots',
    navAdmin: 'Manage',
    navProfile: 'Farm',
    navServices: 'More',
    navAccount: 'Account',
    greetingPrefix: 'Namaste',
    setupProfileCta: 'Select Crop & District',
    editProfileCta: 'Edit Crop & District',
    setupProfilePrompt: 'Add your district and crops so advice and prices match your farm.',
    savedFarmTitle: 'Your Farm',
    moreServicesTitle: 'All Services',
    upcomingLabel: 'Coming soon',
    accountMenuTitle: 'Account',
    backHome: 'Back to Home',
    saveProfileBtn: 'Save Crop & District',
    sessionUnavailableTitle: 'Unable to verify your session',
    sessionUnavailableMessage:
      'Your saved sign-in is still here. Check your connection and try again.',
    retrySession: 'Try again'
  },
  hi: {
    brandName: 'KrishiMitra',
    brandTagline: 'स्मार्ट खेती • सही निर्णय',
    switchLang: 'English',
    heroTitle: 'आपका भरोसेमंद डिजिटल कृषि साथी',
    heroSubtitle:
      'फसल रोग की पहचान, पारदर्शी मंडी भाव, उपयोगी खेती जानकारी, फसल बोली और कृषि विशेषज्ञ (मेंटर) की सलाह — सब एक आसान जगह पर।',
    getStarted: 'नया खाता बनाएं',
    signIn: 'लॉग इन करें',
    openWorkspace: 'होम खोलें',
    registerTitle: 'नया कृषिमित्र खाता बनाएं',
    registerSubtitle: 'मोबाइल नंबर या ईमेल से आसान पंजीकरण',
    loginTitle: 'कृषिमित्र में लॉग इन करें',
    loginSubtitle: 'अपना मोबाइल नंबर या ईमेल दर्ज करें',
    fullName: 'पूरा नाम',
    identifierLabel: 'मोबाइल नंबर या ईमेल',
    identifierPlaceholder: '9876543210 या name@example.com',
    passwordLabel: 'पासवर्ड',
    languagePrefLabel: 'पसंदीदा भाषा',
    logout: 'साइन आउट',
    navHome: 'होम',
    navMandi: 'मंडी',
    navQuestions: 'मेरे सवाल',
    navBidding: 'फसल बोली',
    navAdmin: 'प्रबंधन',
    navProfile: 'मेरी फसल',
    navServices: 'और',
    navAccount: 'खाता',
    greetingPrefix: 'नमस्ते',
    setupProfileCta: 'फसल और ज़िला चुनें',
    editProfileCta: 'फसल और ज़िला बदलें',
    setupProfilePrompt: 'सही सलाह और मंडी भाव के लिए अपना ज़िला और फसल चुनें।',
    savedFarmTitle: 'आपकी खेती',
    moreServicesTitle: 'सभी सेवाएँ',
    upcomingLabel: 'जल्द उपलब्ध',
    accountMenuTitle: 'मेरा खाता',
    backHome: 'होम पर वापस जाएं',
    saveProfileBtn: 'फसल और ज़िला सहेजें',
    sessionUnavailableTitle: 'आपका सत्र सत्यापित नहीं हो सका',
    sessionUnavailableMessage:
      'आपका सहेजा हुआ लॉगिन सुरक्षित है। इंटरनेट कनेक्शन जाँचकर फिर कोशिश करें।',
    retrySession: 'फिर कोशिश करें'
  }
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('krishimitra_lang') === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const toggleLanguage = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'hi' : 'en';
      try {
        localStorage.setItem('krishimitra_lang', next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLanguage,
      t: DICTIONARY[lang]
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

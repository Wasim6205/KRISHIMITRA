import React, { createContext, useContext, useMemo, useState } from 'react';

const DICTIONARY = {
  en: {
    brandTagline: 'Smart Farming. Better Decisions. Stronger Farmers.',
    heroBadge: 'Built for Indian Farmers • MVP Active',
    heroTitle: 'Your Trusted Digital Krishi Companion',
    heroSubtitle:
      'Crop problem guidance, transparent mandi prices, verified farming knowledge, and agriculture mentor support — all in one simple place.',
    getStarted: 'Create Farmer Account',
    signIn: 'Sign In',
    explorePreview: 'Try Interactive Preview',
    registerTitle: 'Create Farmer Account',
    registerSubtitle: 'Quick setup using your mobile number or email',
    loginTitle: 'Welcome Back to KrishiMitra',
    loginSubtitle: 'Sign in with your mobile number or email',
    fullName: 'Full Name',
    identifierLabel: 'Mobile Number or Email',
    identifierPlaceholder: 'e.g. 9876543210 or name@example.com',
    passwordLabel: 'Password',
    languagePrefLabel: 'Preferred Language',
    logout: 'Sign Out',
    dashboard: 'Workspace',
    switchLang: 'हिंदी-friendly'
  },
  hi: {
    brandTagline: 'स्मार्ट खेती • सही निर्णय • सशक्त किसान',
    heroBadge: 'भारतीय किसानों के लिए • MVP सक्रिय',
    heroTitle: 'आपका भरोसेमंद डिजिटल कृषि साथी',
    heroSubtitle:
      'फसल रोग की पहचान, पारदर्शी मंडी भाव, उपयोगी खेती जानकारी और कृषि विशेषज्ञ (मेंटर) की सलाह — सब एक आसान जगह पर।',
    getStarted: 'नया किसान खाता बनाएं',
    signIn: 'लॉग इन करें',
    explorePreview: 'इंटरैक्टिव डेमो देखें',
    registerTitle: 'नया किसान खाता बनाएं',
    registerSubtitle: 'अपने मोबाइल नंबर या ईमेल से आसान पंजीकरण',
    loginTitle: 'कृषिमित्र में फिर से स्वागत है',
    loginSubtitle: 'अपने मोबाइल नंबर या ईमेल से लॉग इन करें',
    fullName: 'पूरा नाम (Full Name)',
    identifierLabel: 'मोबाइल नंबर या ईमेल',
    identifierPlaceholder: 'जैसे 9876543210 या name@example.com',
    passwordLabel: 'पासवर्ड',
    languagePrefLabel: 'पसंदीदा भाषा',
    logout: 'लॉग आउट',
    dashboard: 'मेरा कार्यक्षेत्र',
    switchLang: 'English'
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

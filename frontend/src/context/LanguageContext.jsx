import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    appName: 'AgroFert',
    tagline: 'Practical Fertilizer Recommendation System',
    heroTitle: 'Agricultural Fertilizer Recommendation System',
    heroSubtitle: 'Input soil test data, select your crop, and calculate fertilizer requirements based on agronomic standards.',
    getStarted: 'Start Recommendation',
    exploreFeatures: 'View System Guide',
    quickRecommendation: 'New Recommendation',
    dashboard: 'Dashboard',
    recommendations: 'New Recommendation',
    crops: 'My Crops',
    history: 'History & Records',
    fertilizers: 'Fertilizer Guide',
    weather: 'Weather Advisory',
    adminPanel: 'Admin Panel',
    profile: 'Profile & Settings',
    logout: 'Log Out',
    login: 'Log In',
    register: 'Create Account',
    soilHealth: 'Soil Health Index',
    totalRecommendations: 'Total Recommendations',
    registeredCrops: 'Active Crops',
    activeAlerts: 'Field Advisories',
    nitrogen: 'Nitrogen (N)',
    phosphorus: 'Phosphorus (P)',
    potassium: 'Potassium (K)',
    soilPh: 'Soil pH',
    soilType: 'Soil Type',
    cropName: 'Crop Name',
    landArea: 'Land Area',
    growthStage: 'Growth Stage',
    irrigationType: 'Irrigation Method',
    temperature: 'Temperature',
    humidity: 'Humidity',
    rainfall: 'Rainfall',
    predictButton: 'Calculate Fertilizer Requirements',
    downloadPdf: 'Download PDF Report',
    optimal: 'Optimal',
    deficient: 'Low (Deficient)',
    excessive: 'High (Excess)',
    recentRecommendations: 'Recent Recommendations',
    nutrientAnalytics: 'Soil Nutrient Summary',
    farmingTips: 'Agronomic Practices',
    loading: 'Calculating recommendations...',
    switchLanguage: 'हिन्दी',
  },
  hi: {
    appName: 'एग्रोफर्ट',
    tagline: 'सटीक उर्वरक सिफारिश प्रणाली',
    heroTitle: 'मृदा एवं फसल उर्वरक सिफारिश प्रणाली',
    heroSubtitle: 'मिट्टी परीक्षण विवरण दर्ज करें, फसल चुनें और कृषि वैज्ञानिक मानकों के आधार पर उर्वरक खुराक प्राप्त करें।',
    getStarted: 'सिफारिश शुरू करें',
    exploreFeatures: 'प्रणाली मार्गदर्शिका',
    quickRecommendation: 'नई सिफारिश',
    dashboard: 'डैशबोर्ड',
    recommendations: 'नई सिफारिश',
    crops: 'मेरी फसलें',
    history: 'इतिहास और रिकॉर्ड',
    fertilizers: 'उर्वरक विवरण',
    weather: 'मौसम सलाह',
    adminPanel: 'प्रशासक कक्ष',
    profile: 'प्रोफ़ाइल सेटिंग्स',
    logout: 'लॉग आउट',
    login: 'लॉग इन',
    register: 'नया खाता बनाएं',
    soilHealth: 'मृदा स्वास्थ्य सूचकांक',
    totalRecommendations: 'कुल सिफारिशें',
    registeredCrops: 'सक्रिय फसलें',
    activeAlerts: 'खेत सलाह',
    nitrogen: 'नाइट्रोजन (N)',
    phosphorus: 'फास्फोरस (P)',
    potassium: 'पोटेशियम (K)',
    soilPh: 'मृदा pH',
    soilType: 'मिट्टी का प्रकार',
    cropName: 'फसल का नाम',
    landArea: 'भूमि क्षेत्र',
    growthStage: 'विकास की अवस्था',
    irrigationType: 'सिंचाई का प्रकार',
    temperature: 'तापमान',
    humidity: 'आर्द्रता',
    rainfall: 'वर्षा (मिमी)',
    predictButton: 'उर्वरक आवश्यकता की गणना करें',
    downloadPdf: 'पीडीएफ रिपोर्ट डाउनलोड करें',
    optimal: 'संतुलित (आदर्श)',
    deficient: 'कम (कमी)',
    excessive: 'अधिक (ज्यादा)',
    recentRecommendations: 'हाल की सिफारिशें',
    nutrientAnalytics: 'मृदा पोषक तत्व स्थिति',
    farmingTips: 'कृषि वैज्ञानिक सुझाव',
    loading: 'गणना जारी है...',
    switchLanguage: 'English',
  },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('agrofert_lang') || 'en';
  });

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'hi' : 'en';
    setLang(newLang);
    localStorage.setItem('agrofert_lang', newLang);
  };

  const t = (key) => {
    return translations[lang]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

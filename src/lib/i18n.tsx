import React, { createContext, useContext, useState, useEffect } from 'react';
import { id } from '../locales/id';
import { en } from '../locales/en';

type Locale = 'id' | 'en';

interface I18nContextType {
  locale: Locale;
  setLocale: (lang: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  formatNumber: (num: number) => string;
  formatDate: (dateStr: string) => string;
}

const translations: Record<Locale, Record<string, string>> = { id, en };

const I18nContext = createContext<I18nContextType | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode; initialLocale?: Locale }> = ({
  children,
  initialLocale = 'id',
}) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    // Detect system browser language if available
    if (typeof window !== 'undefined') {
      const navLang = navigator.language.toLowerCase();
      if (navLang.startsWith('id')) return 'id';
      if (navLang.startsWith('en')) return 'en';
    }
    return initialLocale;
  });

  const setLocale = (lang: Locale) => {
    setLocaleState(lang);
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const currentDict = translations[locale] || translations.id;
    let text = currentDict[key] || translations.id[key] || key;
    if (params) {
      Object.keys(params).forEach((paramKey) => {
        text = text.replace(new RegExp(`{\\s*${paramKey}\\s*}`, 'g'), String(params[paramKey]));
      });
    }
    return text;
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US').format(num);
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, formatNumber, formatDate }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};

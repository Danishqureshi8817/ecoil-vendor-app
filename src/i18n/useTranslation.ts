import {useCallback} from 'react';
import {useLanguageStore} from '@/states/languageStore';
import {
  translations,
  type AppLanguage,
  type TranslationKey,
} from '@/i18n/translations';

export type TranslateParams = Record<string, string | number>;

export function translate(
  language: AppLanguage,
  key: TranslationKey | string,
  params?: TranslateParams,
): string {
  let text = translations[language][key] ?? translations.en[key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replace(new RegExp(`{{\\s*${name}\\s*}}`, 'g'), String(value));
    }
  }
  return text;
}

export function useTranslation() {
  const language = useLanguageStore(s => s.language);
  const setLanguage = useLanguageStore(s => s.setLanguage);
  const toggleLanguage = useLanguageStore(s => s.toggleLanguage);

  const t = useCallback(
    (key: TranslationKey | string, params?: TranslateParams) =>
      translate(language, key, params),
    [language],
  );

  return {t, language, setLanguage, toggleLanguage, isHindi: language === 'hi'};
}

export function getGreetingKey(): TranslationKey {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'greeting.morning';
  }
  if (hour < 17) {
    return 'greeting.afternoon';
  }
  return 'greeting.evening';
}

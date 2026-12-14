import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {AppLanguage} from '@/i18n/translations';
import {mmkvStorage} from './storage';

type LanguageStore = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  toggleLanguage: () => void;
};

export const useLanguageStore = create<LanguageStore>()(
  persist(
    set => ({
      language: 'en',
      setLanguage: language => set({language}),
      toggleLanguage: () =>
        set(state => ({language: state.language === 'en' ? 'hi' : 'en'})),
    }),
    {
      name: 'vendor-language-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);

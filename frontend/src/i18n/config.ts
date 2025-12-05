import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  resources: {
    en: {
      translation: {
        common: {
          welcome: 'Welcome',
          loading: 'Loading...',
          error: 'An error occurred',
        },
      },
    },
  },
})

export default i18n


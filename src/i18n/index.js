import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import es from './es.json'

const language = navigator.language?.startsWith('es') ? 'es' : 'en'

i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        es: { translation: es },
    },
    lng: language,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
})

document.documentElement.lang = language

export default i18n

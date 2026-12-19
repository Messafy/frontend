import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import es from './es.json'

const STORAGE_KEY = 'messafy-locale'
const supported = ['en', 'es']

const readStored = () => {
    try {
        return localStorage.getItem(STORAGE_KEY)
    } catch {
        return null
    }
}

const saveLanguage = lng => {
    try {
        localStorage.setItem(STORAGE_KEY, lng)
        return true
    } catch {
        return false
    }
}

const resolveLanguage = () => {
    const params = new URLSearchParams(window.location.search)
    const fromUrl = params.get('lang')

    if (supported.includes(fromUrl)) {
        saveLanguage(fromUrl)
        params.delete('lang')
        const query = params.toString()
        window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
        )
        return fromUrl
    }

    const stored = readStored()
    if (supported.includes(stored)) return stored

    return navigator.language?.startsWith('es') ? 'es' : 'en'
}

const language = resolveLanguage()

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

i18n.on('languageChanged', lng => {
    document.documentElement.lang = lng
    saveLanguage(lng)
})

export default i18n

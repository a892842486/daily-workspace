
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import zhTW from './locales/zh-TW'
import nanTW from './locales/nan-TW'
import en from './locales/en'
import ja from './locales/ja'
import ko from './locales/ko'
import es from './locales/es'
import fr from './locales/fr'
import de from './locales/de'
import ptBR from './locales/pt-BR'
import ptPT from './locales/pt-PT'

export const resources = {
    'zh-TW': { translation: zhTW },
    'nan-TW': { translation: nanTW },
    en: { translation: en },
    ja: { translation: ja },
    ko: { translation: ko },
    es: { translation: es },
    fr: { translation: fr },
    de: { translation: de },
    'pt-BR': { translation: ptBR },
    'pt-PT': { translation: ptPT },
} as const

export type Language = keyof typeof resources

export const LANGUAGE_STORAGE_KEY = 'workspaceLanguage'

const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)

const initialLanguage: Language =
    savedLanguage && Object.prototype.hasOwnProperty.call(resources, savedLanguage)
        ? savedLanguage as Language
        : 'zh-TW'

declare module 'i18next' {
    interface CustomTypeOptions {
        defaultNS: 'translation'
        resources: typeof resources['zh-TW']
    }
}

void i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: initialLanguage,
        fallbackLng: 'zh-TW',
        supportedLngs: Object.keys(resources),
        interpolation: {
            escapeValue: false,
        },
    })

export default i18n


import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import zhTW from './locales/zh-TW'
import en from './locales/en'
import ja from './locales/ja'

export const resources = {
    'zh-TW': { translation: zhTW },
    en: { translation: en },
    ja: { translation: ja },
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

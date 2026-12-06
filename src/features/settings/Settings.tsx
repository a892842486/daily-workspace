
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18n, { LANGUAGE_STORAGE_KEY, type Language } from '../../i18n'
import type zhTW from '../../i18n/locales/zh-TW'
import DateTimeSettings from './DateTimeSettings'
import type { DateTimePreferences } from './dateTimePreferences'

export const RESET_HOUR_KEY = 'dailyChecklistResetHour'
export const HIDE_STOPWATCH_KEY = 'hideStopwatch'
export const HIDE_COUNTDOWN_KEY = 'hideCountdown'

type ThemeNameKey = keyof typeof zhTW.settings.themes
type FontNameKey = keyof typeof zhTW.settings.fontNames

type Theme =
  | 'shao-xiancao'
  | 'black-sesame'
  | 'blueberry'
  | 'mung-bean'
  | 'mulberry'
  | 'milk'
  | 'hojicha'
  | 'milk-tea'
  | 'matcha'
  | 'taro'
  | 'taiwan'
  | 'japan'
  | 'tainan'
  | 'bubble-tea'
  | 'capybara'

type Font =
  | 'system'
  | 'noto-sans'
  | 'noto-serif'
  | 'open-huninn'
  | 'iansui'
  | 'gensen-rounded'
  | 'jason-handwriting-1'
  | 'jason-handwriting-6'
  | 'jason-handwriting-7'
  | 'chenyu-luoyan'

type Props = {
  dateTimeSettings: DateTimePreferences
  onDateTimeSettingsChange: (settings: DateTimePreferences) => void
  hideStopwatch: boolean
  hideCountdown: boolean
  onHideStopwatchChange: (hidden: boolean) => void
  onHideCountdownChange: (hidden: boolean) => void
  theme: Theme
  onThemeChange: (theme: Theme) => void
  font: Font
  onFontChange: (font: Font) => void
}

const themes: { id: Theme; color: string; nameKey: ThemeNameKey; image?: string }[] = [
  // 暗色主題
  { id: 'shao-xiancao', color: '#0D0D0F', nameKey: 'shaoXiancao' },
  { id: 'black-sesame', color: '#30343A', nameKey: 'blackSesame' },
  { id: 'blueberry', color: '#263750', nameKey: 'blueberry' },
  { id: 'mung-bean', color: '#293729', nameKey: 'mungBean' },
  { id: 'mulberry', color: '#3D293F', nameKey: 'mulberry' },

  // 亮色主題
  { id: 'milk', color: '#F5F2E9', nameKey: 'milk' },
  { id: 'hojicha', color: '#F3EADF', nameKey: 'hojicha' },
  { id: 'milk-tea', color: '#EFE1D0', nameKey: 'milkTea' },
  { id: 'matcha', color: '#E7EDDA', nameKey: 'matcha' },
  { id: 'taro', color: '#E9E0F0', nameKey: 'taro' },

  // 動畫主題
  { id: 'taiwan', color: '#F5EEE2', nameKey: 'taiwan', image: `${import.meta.env.BASE_URL}images/taiwan-avatar.webp` },
  { id: 'japan', color: '#F8F0E7', nameKey: 'japan', image: `${import.meta.env.BASE_URL}images/japan-avatar.webp` },
  { id: 'tainan', color: '#FFF2E3', nameKey: 'tainan', image: `${import.meta.env.BASE_URL}images/tainan-avatar.webp` },
  { id: 'bubble-tea', color: '#F5EEE4', nameKey: 'bubbleTea', image: `${import.meta.env.BASE_URL}images/bubble-tea-avatar.webp` },
  { id: 'capybara', color: '#F5EEE3', nameKey: 'capybara', image: `${import.meta.env.BASE_URL}images/capybara-avatar.webp` },
]

const fonts: { id: Font; nameKey: FontNameKey; family: string }[] = [
  {
    id: 'system',
    nameKey: 'system',
    family: 'inherit',
  },
  {
    id: 'noto-sans',
    nameKey: 'notoSans',
    family: '"Noto Sans TC", sans-serif',
  },
  {
    id: 'noto-serif',
    nameKey: 'notoSerif',
    family: '"Noto Serif TC", serif',
  },
  {
    id: 'open-huninn',
    nameKey: 'openHuninn',
    family: '"Open Huninn", sans-serif',
  },
  {
    id: 'gensen-rounded',
    nameKey: 'gensenRounded',
    family: '"GenSenRounded", sans-serif',
  },
  {
    id: 'iansui',
    nameKey: 'iansui',
    family: '"Iansui", sans-serif',
  },
  {
    id: 'jason-handwriting-1',
    nameKey: 'jasonHandwriting1',
    family: '"JasonHandwriting1", sans-serif',
  },
  {
    id: 'jason-handwriting-6',
    nameKey: 'jasonHandwriting6',
    family: '"JasonHandwriting6", sans-serif',
  },
  {
    id: 'jason-handwriting-7',
    nameKey: 'jasonHandwriting7',
    family: '"JasonHandwriting7", sans-serif',
  },
  {
    id: 'chenyu-luoyan',
    nameKey: 'chenyuLuoyan',
    family: '"ChenYuLuoyan", sans-serif',
  },
]

export default function Settings({
  dateTimeSettings,
  onDateTimeSettingsChange,
  hideStopwatch,
  hideCountdown,
  onHideStopwatchChange,
  onHideCountdownChange,
  theme,
  onThemeChange,
  font,
  onFontChange,
}: Props) {
  const { t } = useTranslation()

  const [resetHour, setResetHour] = useState(() => {
    return Number(localStorage.getItem(RESET_HOUR_KEY) ?? 4)
  })

  const updateResetHour = (hour: number) => {
    localStorage.setItem(RESET_HOUR_KEY, String(hour))
    setResetHour(hour)
  }

  return (
    <section>
      <div className="mx-auto flex max-w-2xl flex-col gap-2">
        {/* 語言設定 */}
        <div className="rounded border border-border bg-surface px-3 py-2 text-text-primary">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="workspace-language"
              className="font-medium"
            >
              {t('settings.language')}
            </label>

            <select
              id="workspace-language"
              value={i18n.resolvedLanguage ?? 'zh-TW'}
              onChange={e => {
                const language = e.target.value as Language

                localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
                void i18n.changeLanguage(language)
              }}
              className="h-11 rounded border border-border bg-surface-secondary px-3 text-text-primary"
            >
              <option value="zh-TW">繁體中文</option>
              <option value="nan-TW">台語</option>
              <option value="en">English</option>
              <option value="ja">日本語</option>
              <option value="ko">한국어</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="pt-BR">Português (Brasil)</option>
              <option value="pt-PT">Português (Portugal)</option>
            </select>
          </div>
        </div>

        {/* 計時器顯示設定 */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <h2 className="mb-3 font-medium">	{t('settings.timer.title')}</h2>

          <div className="flex flex-col gap-3">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={hideStopwatch}
                onChange={e => onHideStopwatchChange(e.target.checked)}
              />
              {t('settings.timer.hideStopwatch')}
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={hideCountdown}
                onChange={e => onHideCountdownChange(e.target.checked)}
              />
              {t('settings.timer.hideCountdown')}
            </label>
          </div>

          <p className="mt-3 text-sm text-text-secondary">
            {t('settings.timer.hiddenDescription')}
          </p>
        </div>

        {/* 外觀設定 */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">{t('settings.appearance.title')}</h2>

            <span className="rounded-md border border-border bg-primary px-3 py-1.5 text-sm font-medium text-background shadow-sm">
              {t(`settings.themes.${themes.find(item => item.id === theme)?.nameKey ?? 'taiwan'}`)}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {themes.map(({ id, color, nameKey, image }) => (
              <button
                key={id}
                type="button"
                title={t(`settings.themes.${nameKey}`)}
                aria-label={t(`settings.themes.${nameKey}`)}
                aria-pressed={theme === id}
                onClick={() => onThemeChange(id)}
                className={`relative aspect-square overflow-hidden rounded-lg border-2 transition-all ${theme === id
                  ? 'border-accent ring-2 ring-accent ring-offset-2 ring-offset-background'
                  : 'border-border hover:border-accent'
                  }`}
                style={{ backgroundColor: color }}
              >
                {image && (
                  <img
                    src={image}
                    alt={t(`settings.themes.${nameKey}`)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}

                {theme === id && (
                  <span
                    className={`absolute right-1 top-1 text-lg font-bold drop-shadow ${['shao-xiancao', 'black-sesame', 'blueberry', 'mung-bean', 'mulberry'].includes(id)
                      ? 'text-white'
                      : 'text-black'
                      }`}
                  >
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* 字體設定 */}
          <div className="mt-5 border-t border-border pt-4">
            <h3 className="mb-3 font-medium">{t('settings.appearance.fonts')}</h3>

            <div className="grid grid-cols-2 gap-2">
              {fonts.map(({ id, nameKey, family }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={font === id}
                  onClick={() => onFontChange(id)}
                  className={`rounded-lg border p-3 text-left transition-all ${font === id
                    ? 'border-accent ring-2 ring-accent'
                    : 'border-border hover:border-accent'
                    }`}
                >
                  <span
                    className="block text-lg"
                    style={{ fontFamily: family }}
                  >
                    {t('settings.appearance.fontPreview')}
                  </span>

                  <span className="mt-1 block text-sm text-text-secondary">
                    {t(`settings.fontNames.${nameKey}`)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 每日打卡重置時間 */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <label
            htmlFor="reset-hour"
            className="mb-2 block font-medium"
          >
            {t('settings.dailyReset.title')}
          </label>

          <select
            id="reset-hour"
            value={resetHour}
            onChange={e => updateResetHour(Number(e.target.value))}
            className="rounded border border-border bg-surface-secondary px-3 py-2 text-text-primary"
          >
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={hour}>
                {String(hour).padStart(2, '0')}:00
              </option>
            ))}
          </select>

          <p className="mt-3 text-sm text-text-secondary">
            {t('settings.dailyReset.description', {
              hour: String(resetHour).padStart(2, '0'),
            })}
          </p>
        </div>

        {/* 日期與時間設定 */}
        <div className="rounded-lg border border-border bg-surface p-4">
          <DateTimeSettings
            settings={dateTimeSettings}
            onChange={onDateTimeSettingsChange}
          />
        </div>
      </div>
    </section>
  )
}

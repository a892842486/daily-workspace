
import { useTranslation } from 'react-i18next'
import {
    ArrowLeft,
    LayoutDashboard,
    Timer,
    CalendarDays,
    Settings as SettingsIcon,
    X,
} from 'lucide-react'
import {
    defaultDateTimeSettings,
    type DateTimePreferences,
    type DateFormat,
    type WeekFormat,
    type TimeFormat,
} from './dateTimePreferences'
import { formatDateTime, formatTime } from '../../utils/formatTime'

// 日期與時間格式預覽用的固定時間。
const previewTime = new Date(2026, 10, 24, 8, 46).getTime()

type Props = {
    settings: DateTimePreferences
    onChange: (settings: DateTimePreferences) => void
}

// 日期與時間設定介面。
export default function DateTimeSettings({
    settings,
    onChange,
}: Props) {
    const { t } = useTranslation()

    // 更新單一設定項目。
    function update<K extends keyof DateTimePreferences>(
        key: K,
        value: DateTimePreferences[K]
    ) {
        onChange({ ...settings, [key]: value })
    }

    const displayItems = [
        { key: 'showYear', label: 'settings.dateTime.displayItems.year' },
        { key: 'showDate', label: 'settings.dateTime.displayItems.monthDay' },
        { key: 'showWeek', label: 'settings.dateTime.displayItems.week' },
        { key: 'showTime', label: 'settings.dateTime.displayItems.time' },
    ] as const

const selectClass =
    'h-11 w-48 rounded-lg border border-border bg-surface-secondary px-3 text-sm leading-normal text-text-primary outline-none cursor-pointer'

    return (
        <section className="flex w-full flex-col gap-5">
            <h2 className="text-lg font-semibold">
                {t('settings.dateTime.title')}
            </h2>

            {/* 導覽列預覽 */}
            <div className="flex min-h-14 flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-secondary p-3">
                <ArrowLeft size={16} className="text-text-secondary" />
                <LayoutDashboard size={20} />
                <Timer size={20} />
                <CalendarDays size={20} />
                <SettingsIcon size={20} />

                {settings.visible && (
                    <span className="ml-auto text-sm text-text-secondary tabular-nums">
                        {formatDateTime(previewTime, settings)}
                    </span>
                )}
            </div>

            {/* 右上角顯示開關 */}
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                    {t('settings.dateTime.showDateTime')}
                </span>

                <button
                    type="button"
                    role="switch"
                    aria-label={t('settings.dateTime.showDateTime')}
                    aria-checked={settings.visible}
                    onClick={() => update('visible', !settings.visible)}
                    className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${settings.visible
                        ? 'bg-primary'
                        : 'bg-surface-secondary'
                        }`}
                >
                    <span
                        className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform ${settings.visible ? 'translate-x-5' : ''
                            }`}
                    />
                </button>
            </div>

            {/* 顯示項目 */}
            <div className="flex flex-col gap-3">
                <span className="text-sm text-text-secondary">
                    {t('settings.dateTime.displayItems.title')}
                </span>

                <div className="flex flex-wrap gap-5">
                    {displayItems.map(item => (
                        <label
                            key={item.key}
                            className="flex cursor-pointer items-center gap-2 text-sm"
                        >
                            <input
                                type="checkbox"
                                checked={settings[item.key]}
                                onChange={event =>
                                    update(item.key, event.target.checked)
                                }
                                className="h-4 w-4 cursor-pointer accent-primary"
                            />
                            {t(item.label)}
                        </label>
                    ))}
                </div>
            </div>

            {/* 日期格式 */}
            <label className="flex items-center justify-between gap-3 text-sm">
                {t('settings.dateTime.dateFormat')}

                <select
                    value={settings.dateFormat}
                    onChange={event =>
                        update('dateFormat', event.target.value as DateFormat)
                    }
                    className={selectClass}
                >
                    <option value="slash">{t('settings.dateTime.dateFormats.slash')}</option>
                    <option value="chinese">{t('settings.dateTime.dateFormats.chinese')}</option>
                    <option value="reverse">{t('settings.dateTime.dateFormats.reverse')}</option>
                </select>
            </label>

            {/* 星期格式 */}
            <label className="flex items-center justify-between gap-3 text-sm">
                {t('settings.dateTime.weekFormat')}

                <select
                    value={settings.weekFormat}
                    onChange={event =>
                        update('weekFormat', event.target.value as WeekFormat)
                    }
                    className={selectClass}
                >
                    <option value="short">{t('settings.dateTime.weekFormats.short')}</option>
                    <option value="week">{t('settings.dateTime.weekFormats.week')}</option>
                    <option value="full">{t('settings.dateTime.weekFormats.full')}</option>
                    <option value="english">{t('settings.dateTime.weekFormats.english')}</option>
                    <option value="japanese">
                        {t('settings.dateTime.weekFormats.japanese')}
                    </option>
                </select>
            </label>

            {/* 時間格式 */}
            <label className="flex items-center justify-between gap-3 text-sm">
                {t('settings.dateTime.timeFormat')}

                <select
                    value={settings.timeFormat}
                    onChange={event =>
                        update('timeFormat', event.target.value as TimeFormat)
                    }
                    className={selectClass}
                >
                    <option value="casual">{t('settings.dateTime.timeFormats.casual')}</option>
                    <option value="chinese">{t('settings.dateTime.timeFormats.chinese')}</option>
                    <option value="english">{t('settings.dateTime.timeFormats.english')}</option>
                    <option value="24">{t('settings.dateTime.timeFormats.format24')}</option>
                </select>
            </label>

            {/* 小時補零 */}
            {settings.timeFormat !== '24' && (
                <label className="flex cursor-pointer items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <span className="text-sm">{t('settings.dateTime.padHour')}</span>
                        <span className="text-xs text-text-secondary">
                            8:46 → 08:46
                        </span>
                    </div>

                    <input
                        type="checkbox"
                        checked={settings.padHour}
                        onChange={event =>
                            update('padHour', event.target.checked)
                        }
                        className="h-4 w-4 cursor-pointer accent-primary"
                    />
                </label>
            )}

            {/* 專注紀錄預覽 */}
            <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3">
                <span className="w-24 shrink-0 text-sm text-text-secondary tabular-nums">
                    {formatTime(previewTime, settings)}
                </span>

                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-center gap-3 text-sm">
                        <span>{t('settings.dateTime.focusPreview.duration')}</span>
                        <span className="ml-auto">🍅 2</span>
                        <X size={14} className="text-text-secondary" />
                    </div>

                    <span className="text-sm text-text-secondary">
                        {t('settings.dateTime.focusPreview.task')}
                    </span>
                </div>
            </div>

            {/* 恢復預設值 */}
            <button
                type="button"
                onClick={() => onChange({ ...defaultDateTimeSettings })}
                className="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
            >
                {t('settings.dateTime.restoreDefaults')}
            </button>
        </section>
    )
}

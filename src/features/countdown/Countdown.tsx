
import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Settings, Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
    initializeTimerAudio,
    playTimerSound,
    playTimerAlert,
    timerSounds,
} from '../pomodoro-timer/playTimerSound'

import type { TimerSound, TimerAlertMode } from '../pomodoro-timer/playTimerSound'

const STORAGE_KEY = 'countdownPresets'

type Props = {
    onDisplayTimeChange: (displayTime: string | null) => void
}

function Countdown({ onDisplayTimeChange }: Props) {
    const { t } = useTranslation()

    const [presets, setPresets] = useState<number[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY)
        return saved ? JSON.parse(saved) : [30, 60, 180]
    })

    const [selectedSeconds, setSelectedSeconds] = useState(300)
    const [remainingSeconds, setRemainingSeconds] = useState(300)
    const [endTime, setEndTime] = useState<number | null>(null)
    const [now, setNow] = useState(0)
    const [overtimeStartTime, setOvertimeStartTime] = useState<number | null>(null)
    const [isEditing, setIsEditing] = useState(false)

    // 拖曳排序狀態。
    const [draggedPresetIndex, setDraggedPresetIndex] = useState<number | null>(null)
    const [dragOverPresetIndex, setDragOverPresetIndex] = useState<number | null>(null)

    // 提示音設定。
    const [soundEnabled, setSoundEnabled] = useState(() => {
        return localStorage.getItem('countdownSoundEnabled') !== 'false'
    })

    const [timerSound, setTimerSound] = useState<TimerSound>(() => {
        return (localStorage.getItem('countdownTimerSound') as TimerSound) ?? 'soft'
    })

    const [soundVolume, setSoundVolume] = useState(() => {
        return Number(localStorage.getItem('countdownSoundVolume') ?? 50)
    })

    const [alertMode, setAlertMode] = useState<TimerAlertMode>(() => {
        return (localStorage.getItem('countdownAlertMode') as TimerAlertMode) ?? '3'
    })

    // 提醒音播放狀態。
    const alertStopRef = useRef<(() => void) | null>(null)
    const [isAlertPlaying, setIsAlertPlaying] = useState(false)
    const [isAdding, setIsAdding] = useState(false)
    const [showHours, setShowHours] = useState(false)
    const [isTimeEditing, setIsTimeEditing] = useState(false)
    const [editHours, setEditHours] = useState('0')
    const [editMinutes, setEditMinutes] = useState('5')
    const [editSeconds, setEditSeconds] = useState('0')

    const [hours, setHours] = useState('0')
    const [minutes, setMinutes] = useState('0')
    const [seconds, setSeconds] = useState('0')

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
    }, [presets])

    // 自動儲存提示音設定。
    useEffect(() => {
        localStorage.setItem('countdownSoundEnabled', String(soundEnabled))
        localStorage.setItem('countdownTimerSound', timerSound)
        localStorage.setItem('countdownSoundVolume', String(soundVolume))
        localStorage.setItem('countdownAlertMode', alertMode)
    }, [soundEnabled, timerSound, soundVolume, alertMode])

    // 運行中時，以時間戳記更新倒數。
    useEffect(() => {
        if (endTime === null && overtimeStartTime === null) return

        const timer = window.setInterval(() => {
            const currentTime = Date.now()
            setNow(currentTime)

            // 倒數結束。
            if (endTime !== null && currentTime >= endTime) {
                setRemainingSeconds(0)
                setEndTime(null)
                setOvertimeStartTime(endTime)

                if (soundEnabled) {
                    setIsAlertPlaying(true)

                    alertStopRef.current = playTimerAlert(
                        timerSound,
                        soundVolume,
                        alertMode,
                        () => {
                            alertStopRef.current = null
                            setIsAlertPlaying(false)
                        }
                    )
                }
            }
        }, 250)

        return () => window.clearInterval(timer)
    }, [
        endTime,
        overtimeStartTime,
        soundEnabled,
        timerSound,
        soundVolume,
        alertMode,
    ])

    const currentSeconds = endTime !== null
        ? Math.max(0, Math.ceil((endTime - now) / 1000))
        : remainingSeconds

    const overtimeSeconds = overtimeStartTime !== null
        ? Math.max(0, Math.floor((now - overtimeStartTime) / 1000))
        : 0

    const overtimeDisplay = `+${String(Math.floor(overtimeSeconds / 60)).padStart(2, '0')}:${String(overtimeSeconds % 60).padStart(2, '0')}`

    const displayHours = Math.floor(currentSeconds / 3600)
    const displayMinutes = Math.floor((currentSeconds % 3600) / 60)
    const displaySeconds = currentSeconds % 60

    const displayTime = showHours
        ? `${String(displayHours).padStart(2, '0')}:${String(displayMinutes).padStart(2, '0')}:${String(displaySeconds).padStart(2, '0')}`
        : `${String(displayMinutes).padStart(2, '0')}:${String(displaySeconds).padStart(2, '0')}`

    // 回報倒數時間給 App，供導覽列顯示。
    useEffect(() => {
        if (endTime === null && overtimeStartTime === null) {
            onDisplayTimeChange(null)
            return
        }

        onDisplayTimeChange(
            overtimeStartTime !== null
                ? overtimeDisplay
                : displayTime
        )
    }, [
        endTime,
        overtimeStartTime,
        displayTime,
        overtimeDisplay,
        onDisplayTimeChange,
    ])

    // 停止目前的提醒音。
    const stopAlert = useCallback(() => {
        alertStopRef.current?.()
        alertStopRef.current = null
        setIsAlertPlaying(false)
    }, [])

    const handleStartPause = async () => {
        stopAlert()

        if (isEditing || isAdding) return

        if (isTimeEditing) {
            const duration =
                (showHours ? Number(editHours) * 3600 : 0) +
                Number(editMinutes) * 60 +
                Number(editSeconds)

            if (duration <= 0) return

            setSelectedSeconds(duration)
            setRemainingSeconds(duration)
            setIsTimeEditing(false)
            setOvertimeStartTime(null)

            await initializeTimerAudio()
            setNow(Date.now())
            setEndTime(Date.now() + duration * 1000)
            return
        }

        if (currentSeconds <= 0) return

        if (endTime !== null) {
            setRemainingSeconds(currentSeconds)
            setEndTime(null)
        } else {
            await initializeTimerAudio()
            setNow(Date.now())
            setEndTime(Date.now() + currentSeconds * 1000)
        }
    }
    const handleReset = () => {
        stopAlert()

        setEndTime(null)
        setOvertimeStartTime(null)
        setRemainingSeconds(selectedSeconds)
        setNow(Date.now())
    }

    const handleEditTime = () => {
        if (endTime !== null) return

        setEditHours(String(Math.floor(remainingSeconds / 3600)))
        setEditMinutes(String(Math.floor((remainingSeconds % 3600) / 60)))
        setEditSeconds(String(remainingSeconds % 60))
        setIsTimeEditing(true)
    }

    const handleSelectPreset = (duration: number) => {
        stopAlert()

        setEndTime(null)
        setOvertimeStartTime(null)
        setSelectedSeconds(duration)
        setRemainingSeconds(duration)
    }

    // 拖曳排序：將來源項目移動到目標項目的位置。
    const movePreset = (fromIndex: number, targetIndex: number) => {
        if (fromIndex === targetIndex) return

        setPresets(prev => {
            const newPresets = [...prev]

            if (
                fromIndex < 0 ||
                targetIndex < 0 ||
                fromIndex >= newPresets.length ||
                targetIndex >= newPresets.length
            ) {
                return prev
            }

            const [movedPreset] = newPresets.splice(fromIndex, 1)
            newPresets.splice(targetIndex, 0, movedPreset)

            return newPresets
        })
    }

    const handleAddPreset = () => {
        const duration =
            Number(hours) * 3600 +
            Number(minutes) * 60 +
            Number(seconds)

        if (duration <= 0) return

        setPresets([...presets, duration])
        handleSelectPreset(duration)

        setHours('0')
        setMinutes('0')
        setSeconds('0')
        setIsAdding(false)
    }

    const handleDeletePreset = (duration: number) => {
        const updatedPresets = presets.filter((preset) => preset !== duration)
        setPresets(updatedPresets)

        if (selectedSeconds === duration) {
            setEndTime(null)

            if (updatedPresets.length > 0) {
                setSelectedSeconds(updatedPresets[0])
                setRemainingSeconds(updatedPresets[0])
            } else {
                setSelectedSeconds(0)
                setRemainingSeconds(0)
            }
        }
    }

    const formatPreset = (duration: number) => {
        const h = Math.floor(duration / 3600)
        const m = Math.floor((duration % 3600) / 60)
        const s = duration % 60

        if (h > 0) {
            return `${t('countdown.duration.hours', { count: h })}${m > 0 ? ` ${t('countdown.duration.minutes', { count: m })}` : ''}${s > 0 ? ` ${t('countdown.duration.seconds', { count: s })}` : ''}`
        }

        if (m > 0) {
            return `${t('countdown.duration.minutesOnly', { count: m })}${s > 0 ? ` ${t('countdown.duration.seconds', { count: s })}` : ''}`
        }

        return t('countdown.duration.seconds', { count: s })
    }

    return (
        <div className="mx-auto max-w-md">
            {/* 時間 */}
            <div className="relative mb-8 flex h-28 items-center justify-center w-fit mx-auto">
                <div className="relative text-7xl font-bold leading-none tabular-nums tracking-tight">

                    {overtimeStartTime !== null && (
                        <span className="absolute right-full mr-1 text-success">
                            +
                        </span>
                    )}

                    {isTimeEditing ? (
                        <div className="flex items-center gap-1">
                            {showHours && (
                                <>
                                    <input
                                        type="number"
                                        min="0"
                                        value={editHours}
                                        onChange={(e) => setEditHours(e.target.value)}
                                        className="w-20 rounded-lg border border-border bg-surface-secondary text-text-primary p-2 text-center text-5xl font-bold tabular-nums"
                                    />
                                    <span className="text-4xl font-bold">:</span>
                                </>
                            )}

                            <input
                                type="number"
                                min="0"
                                max="59"
                                value={editMinutes}
                                onChange={(e) => setEditMinutes(e.target.value)}
                                className="w-20 rounded-lg border border-border bg-surface-secondary text-text-primary p-2 text-center text-5xl font-bold tabular-nums"
                            />
                            <span className="text-4xl font-bold">:</span>
                            <input
                                type="number"
                                min="0"
                                max="59"
                                value={editSeconds}
                                onChange={(e) => setEditSeconds(e.target.value)}
                                className="w-20 rounded-lg border border-border bg-surface-secondary text-text-primary p-2 text-center text-5xl font-bold tabular-nums"
                            />
                        </div>
                    ) : overtimeStartTime !== null ? (
                        <div className="text-success">
                            {overtimeDisplay.replace(/^\+/, '')}
                        </div>
                    ) : (
                        <button
                            onClick={handleEditTime}
                            title={t('countdown.editTime')}
                            className="cursor-pointer text-text-primary hover:text-text-secondary transition-colors"
                        >
                            {displayTime}
                        </button>
                    )}
                </div>

                <button
                    onClick={() => setIsEditing(!isEditing)}
                    title={isEditing
                        ? t('countdown.finishEditingPresets')
                        : t('countdown.editPresets')}
                    className="absolute left-full ml-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
                >
                    {isEditing ? <Check size={22} /> : <Settings size={22} />}
                </button>
            </div>

            {/* 操作按鈕 */}
            <div className="mb-8 flex items-center justify-center gap-4">
                <button
                    onClick={handleReset}
                    aria-label={t('countdown.reset')}
                    title={t('countdown.reset')}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
                >
                    <RotateCcw size={22} />
                </button>

                <button
                    onClick={handleStartPause}
                    disabled={isEditing || isAdding || (!isTimeEditing && currentSeconds <= 0)}
                    className="h-11 w-28 cursor-pointer rounded-lg bg-primary text-background hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {endTime !== null
                        ? t('countdown.pause')
                        : remainingSeconds < selectedSeconds && remainingSeconds > 0
                            ? t('countdown.resume')
                            : t('countdown.start')}
                </button>

                {isAlertPlaying ? (
                    <button
                        type="button"
                        onClick={stopAlert}
                        className="cursor-pointer rounded-lg bg-danger text-background px-3 py-2 text-sm transition-colors hover:opacity-80"
                    >
                        {t('countdown.stopAlert')}
                    </button>
                ) : (
                    <div className="h-11 w-11" />
                )}
            </div>

            {/* 預設時間 */}
            <div className="flex flex-wrap items-center justify-center gap-2">
                {presets.map((duration, index) => (
                    <div
                        key={`${duration}-${index}`}
                        draggable={isEditing}
                        onDragStart={e => {
                            setDraggedPresetIndex(index)
                            e.dataTransfer.setData('text/plain', String(index))
                            e.dataTransfer.effectAllowed = 'move'
                        }}
                        onDragEnd={() => {
                            setDraggedPresetIndex(null)
                            setDragOverPresetIndex(null)
                        }}
                        onDragOver={e => {
                            e.preventDefault()

                            if (draggedPresetIndex !== null && draggedPresetIndex !== index) {
                                setDragOverPresetIndex(index)
                            }
                        }}
                        onDragLeave={() => {
                            setDragOverPresetIndex(null)
                        }}
                        onDrop={e => {
                            e.preventDefault()

                            const fromIndex = Number(e.dataTransfer.getData('text/plain'))

                            movePreset(fromIndex, index)
                            setDraggedPresetIndex(null)
                            setDragOverPresetIndex(null)
                        }}
                        className={`flex items-center gap-1 rounded-lg border px-3 py-2 transition-colors ${draggedPresetIndex === index ? 'opacity-50' : ''
                            } ${dragOverPresetIndex === index
                                ? 'border-accent bg-surface-secondary'
                                : selectedSeconds === duration
                                    ? 'border-accent bg-primary text-background'
                                    : 'border-border text-text-secondary hover:bg-surface-secondary'
                            }`}
                    >
                        <button
                            onClick={() => !isEditing && handleSelectPreset(duration)}
                            disabled={isEditing}
                            className="cursor-pointer disabled:cursor-default"
                        >
                            {formatPreset(duration)}
                        </button>

                        {isEditing && (

                            <button
                                onClick={() => handleDeletePreset(duration)}
                                title={t('countdown.deletePreset')}
                                className="cursor-pointer text-danger hover:opacity-70"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>
                ))}

            </div>

            {/* 提示音設定 */}
            {isEditing && (
                <div className="mt-6 rounded-xl border border-border bg-surface p-4">

                    {/* 顯示小時 */}
                    <div className="mb-4">
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
                            <input
                                type="checkbox"
                                checked={showHours}
                                onChange={(e) => setShowHours(e.target.checked)}
                                className="accent-primary"
                            />
                            {t('countdown.showHours')}
                        </label>
                    </div>

                    <div className="mb-4 flex items-center justify-between">
                        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                            <input
                                type="checkbox"
                                checked={soundEnabled}
                                onChange={e => {
                                    const enabled = e.target.checked
                                    setSoundEnabled(enabled)

                                    if (!enabled) {
                                        stopAlert()
                                    }
                                }}
                                className="accent-primary"
                            />
                            {t('countdown.timerEndSound')}
                        </label>
                    </div>

                    {soundEnabled && (
                        <div className="flex flex-col gap-4">
                            {/* 音色 */}
                            <div className="flex items-center gap-3 text-sm">
                                <label htmlFor="countdown-sound" className="shrink-0">
                                    提示音
                                </label>

                                <select
                                    id="countdown-sound"
                                    value={timerSound}
                                    onChange={e => setTimerSound(e.target.value as TimerSound)}
                                    className="min-w-0 flex-1 cursor-pointer rounded-md border border-border bg-surface-secondary text-text-primary px-3 py-2 outline-none focus:border-accent"
                                >
                                    {timerSounds.map(sound => (
                                        <option key={sound.id} value={sound.id}>
                                            {t(`pomodoro.sound.sounds.${sound.id}`)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* 音量 */}
                            <div className="flex items-center gap-3 text-sm">
                                <label htmlFor="countdown-volume" className="shrink-0">
                                    音量
                                </label>

                                <input
                                    id="countdown-volume"
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={soundVolume}
                                    onChange={e => setSoundVolume(Number(e.target.value))}
                                    className="min-w-0 flex-1 cursor-pointer accent-primary"
                                />

                                <span className="w-10 text-right tabular-nums accent-primary">
                                    {soundVolume}%
                                </span>
                            </div>

                            {/* 提醒方式 */}
                            <div className="flex items-center gap-3 text-sm">
                                <label htmlFor="countdown-alert-mode" className="shrink-0">
                                    提醒方式
                                </label>

                                <select
                                    id="countdown-alert-mode"
                                    value={alertMode}
                                    onChange={e => setAlertMode(e.target.value as TimerAlertMode)}
                                    className="min-w-0 flex-1 cursor-pointer rounded-md border border-border bg-surface-secondary text-text-primary px-3 py-2 outline-none focus:border-accent"
                                >
                                    <option value="1">{t('countdown.ringCount', { count: 1 })}</option>
                                    <option value="2">{t('countdown.ringCount', { count: 2 })}</option>
                                    <option value="3">{t('countdown.ringCount', { count: 3 })}</option>
                                    <option value="4">{t('countdown.ringCount', { count: 4 })}</option>
                                    <option value="5">{t('countdown.ringCount', { count: 5 })}</option>
                                    <option value="10s">{t('countdown.ring10Seconds')}</option>
                                    <option value="30s">{t('countdown.ring30Seconds')}</option>
                                </select>
                            </div>

                            {/* 試聽 */}
                            <div className="flex justify-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        void initializeTimerAudio()
                                            .then(() => playTimerSound(timerSound, soundVolume, 1))
                                            .catch(console.warn)
                                    }}
                                    className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
                                >
                                    ▷ {t('countdown.preview')}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* 新增倒數 */}
            <div className="mt-4">
                {!isAdding ? (
                    <button
                        onClick={() => setIsAdding(true)}
                        disabled={isEditing}
                        className="w-full cursor-pointer rounded-lg border border-dashed border-border py-3 text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + {t('countdown.addCountdown')}
                    </button>
                ) : (
                    <div className="rounded-lg border border-border bg-surface p-4">
                        <div className="mb-4 flex items-center justify-center gap-3">
                            {showHours && (
                                <div className="flex flex-col items-center gap-1">
                                    <input
                                        type="number"
                                        min="0"
                                        value={hours}
                                        onChange={(value) => setHours(value.target.value)}
                                        className="w-16 rounded-lg border border-border bg-surface-secondary text-text-primary p-2 text-center"
                                    />
                                    <span className="text-sm text-text-secondary">
                                        {t('countdown.units.hours')}
                                    </span>
                                </div>
                            )}

                            <div className="flex flex-col items-center gap-1">
                                <input
                                    type="number"
                                    min="0"
                                    value={minutes}
                                    onChange={(value) => setMinutes(value.target.value)}
                                    className="w-16 rounded-lg border border-border bg-surface-secondary text-text-primary p-2 text-center"
                                />
                                <span className="text-sm text-text-secondary">
                                    {t('countdown.units.minutes')}
                                </span>
                            </div>

                            <div className="flex flex-col items-center gap-1">
                                <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={seconds}
                                    onChange={(value) => setSeconds(value.target.value)}
                                    className="w-16 rounded-lg border border-border bg-surface-secondary text-text-primary p-2 text-center"
                                />
                                <span className="text-sm text-text-secondary">
                                    {t('countdown.units.seconds')}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-center gap-2">
                            <button
                                onClick={handleAddPreset}
                                className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-background hover:opacity-80"
                            >
                                {t('countdown.add')}
                            </button>

                            <button
                                onClick={() => setIsAdding(false)}
                                className="cursor-pointer rounded-lg px-4 py-2 text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                            >
                                {t('countdown.cancel')}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Countdown

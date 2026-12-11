
export const BACKUP_SCHEMA_VERSION = 1

export const BACKUP_KEYS = {
  records: [
    'pomodoroFocusRecords',
    'dailyChecklistItems',
    'dailyChecklistDate',
    'dailyChecklistHistory',
    'tasks',
    'notes',
    'eventRecords',
    'dailyTitles',
  ],
  preferences: [
    'workspaceTheme',
    'workspaceFont',
    'workspaceLanguage',
    'dateTimeSettings',
    'dailyChecklistResetHour',
    'page',
    'workspaceTab',
    'hideStopwatch',
    'hideCountdown',
    'idleFace',
    'idleFaceCustom',
    'navigationOrder',
  ],
  timers: [
    'pomodoroDurations',
    'pomodoroTimerState',
    'pomodoroFocusNote',
    'pomodoroSoundEnabled',
    'pomodoroTimerSound',
    'pomodoroSoundVolume',
    'pomodoroAlertMode',
    'countdownPresets',
    'countdownSoundEnabled',
    'countdownTimerSound',
    'countdownSoundVolume',
    'countdownAlertMode',
  ],
} as const

export type BackupCategory = keyof typeof BACKUP_KEYS

export type BackupKey =
  (typeof BACKUP_KEYS)[BackupCategory][number]

export type BackupData = Partial<Record<BackupKey, string | null>>

export type BackupFile = {
  app: 'daily-workspace'
  schemaVersion: number
  exportedAt: string
  data: BackupData
}

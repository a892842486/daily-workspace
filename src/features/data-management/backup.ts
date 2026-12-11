
import {
    BACKUP_KEYS,
    BACKUP_SCHEMA_VERSION,
    type BackupData,
    type BackupFile,
    type BackupKey,
} from './backupSchema'

const ALL_BACKUP_KEYS = Object.values(BACKUP_KEYS).flat() as BackupKey[]
const BACKUP_KEY_SET = new Set<string>(ALL_BACKUP_KEYS)

const RECORD_ARRAY_KEYS = [
    'pomodoroFocusRecords',
    'tasks',
    'notes',
    'eventRecords',
] as const

const NAVIGATION_ITEMS = [
    'pomodoro',
    'workspace',
    'calendar',
    'stopwatch',
    'countdown',
    'settings',
] as const

type ImportMode = 'merge' | 'replace'

export type BackupValidationResult = {
    valid: boolean
    data: BackupData
    importedKeys: BackupKey[]
    skippedKeys: string[]
    unknownKeys: string[]
    errors: string[]
}

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}


function isChecklistItem(value: unknown): boolean {
    return (
        isObject(value) &&
        typeof value.id === 'string' &&
        typeof value.title === 'string' &&
        typeof value.checked === 'boolean'
    )
}

function isChecklistArray(value: unknown): boolean {
    return Array.isArray(value) && value.every(isChecklistItem)
}

function isFocusRecord(value: unknown): boolean {
    return (
        isObject(value) &&
        typeof value.id === 'string' &&
        typeof value.elapsedSeconds === 'number' &&
        typeof value.tomatoes === 'number' &&
        typeof value.completedAt === 'number' &&
        (value.note === undefined || typeof value.note === 'string')
    )
}

function isTask(value: unknown): boolean {
    return (
        isObject(value) &&
        typeof value.id === 'string' &&
        typeof value.title === 'string' &&
        ['待辦', '進行中', '完成'].includes(value.status as string) &&
        (value.completedAt === undefined ||
            typeof value.completedAt === 'number')
    )
}

function isEventRecord(value: unknown): boolean {
    return (
        isObject(value) &&
        typeof value.id === 'string' &&
        typeof value.title === 'string' &&
        typeof value.occurredAt === 'number'
    )
}

function isNote(value: unknown): boolean {
    return (
        isObject(value) &&
        typeof value.id === 'string' &&
        typeof value.content === 'string' &&
        ['small', 'medium', 'large'].includes(value.size as string)
    )
}

function isValidJsonData(key: BackupKey, value: unknown): boolean {
    switch (key) {
        case 'pomodoroFocusRecords':
            return Array.isArray(value) && value.every(isFocusRecord)

        case 'tasks':
            return Array.isArray(value) && value.every(isTask)

        case 'eventRecords':
            return Array.isArray(value) && value.every(isEventRecord)

        case 'notes':
            return Array.isArray(value) && value.every(isNote)

        case 'dailyChecklistItems':
            return isChecklistArray(value)

        case 'dailyChecklistDate':
            return (
                typeof value === 'string' &&
                /^\d{4}-\d{2}-\d{2}$/.test(value)
            )

        case 'dailyChecklistHistory':
            return (
                isObject(value) &&
                Object.values(value).every(isChecklistArray)
            )

        case 'dailyTitles':
            return (
                isObject(value) &&
                Object.values(value).every(item => typeof item === 'string')
            )

        case 'dateTimeSettings':
        case 'pomodoroDurations':
        case 'pomodoroTimerState':
            return isObject(value)

        case 'navigationOrder':
            return (
                Array.isArray(value) &&
                value.length === NAVIGATION_ITEMS.length &&
                value.every(
                    item =>
                        typeof item === 'string' &&
                        NAVIGATION_ITEMS.includes(item as typeof NAVIGATION_ITEMS[number])
                ) &&
                new Set(value).size === NAVIGATION_ITEMS.length
            )

        case 'countdownPresets':
            return (
                Array.isArray(value) &&
                value.every(item => typeof item === 'number')
            )

        default:
            return true
    }
}


function parseJson(value: string): unknown {
    return JSON.parse(value) as unknown
}


export function clearAllData(): void {
    for (const key of ALL_BACKUP_KEYS) {
        localStorage.removeItem(key)
    }
}


export function exportBackup(): BackupFile {
    const data = {} as Record<BackupKey, string | null>

    for (const key of ALL_BACKUP_KEYS) {
        data[key] = localStorage.getItem(key)
    }

    return {
        app: 'daily-workspace',
        schemaVersion: BACKUP_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        data,
    }
}

export function validateBackup(
    input: unknown,
): BackupValidationResult {
    const result: BackupValidationResult = {
        valid: false,
        data: {},
        importedKeys: [],
        skippedKeys: [],
        unknownKeys: [],
        errors: [],
    }

    if (!isObject(input)) {
        result.errors.push('JSON 根目錄格式錯誤。')
        return result
    }

    if (input.app !== 'daily-workspace') {
        result.errors.push('這不是日常手帖的備份檔。')
        return result
    }

    if (input.schemaVersion !== BACKUP_SCHEMA_VERSION) {
        result.errors.push(
            `不支援的備份版本：${String(input.schemaVersion)}`,
        )
        return result
    }

    if (!isObject(input.data)) {
        result.errors.push('備份資料格式錯誤。')
        return result
    }

    for (const [key, value] of Object.entries(input.data)) {
        if (!BACKUP_KEY_SET.has(key)) {
            result.unknownKeys.push(key)
            continue
        }

        const backupKey = key as BackupKey

        if (value === null) {
            result.data[backupKey] = null
            result.importedKeys.push(backupKey)
            continue
        }

        if (typeof value !== 'string') {
            result.skippedKeys.push(key)
            continue
        }

        try {
            const jsonKeys: BackupKey[] = [
                ...RECORD_ARRAY_KEYS,
                'dailyChecklistItems',
                'dailyChecklistHistory',
                'dailyTitles',
                'dateTimeSettings',
                'pomodoroDurations',
                'pomodoroTimerState',
                'countdownPresets',
                'navigationOrder',
            ]

            if (jsonKeys.includes(backupKey)) {
                const parsed = parseJson(value)

                if (!isValidJsonData(backupKey, parsed)) {
                    result.skippedKeys.push(key)
                    continue
                }
            }

            result.data[backupKey] = value
            result.importedKeys.push(backupKey)
        } catch {
            result.skippedKeys.push(key)
        }
    }

    result.valid = true
    return result
}

function mergeById<T extends { id: string }>(
    local: T[],
    incoming: T[],
): T[] {
    const result = [...local]

    for (const incomingItem of incoming) {
        const index = result.findIndex(
            item => item.id === incomingItem.id,
        )

        if (index === -1) {
            result.push(incomingItem)
        } else {
            result[index] = incomingItem
        }
    }

    return result
}

function mergeChecklistHistory(
    local: Record<string, { id: string; title: string; checked: boolean }[]>,
    incoming: Record<string, { id: string; title: string; checked: boolean }[]>,
) {
    const result = { ...local }

    for (const [date, items] of Object.entries(incoming)) {
        result[date] = mergeById(result[date] ?? [], items)
    }

    return result
}


function mergeDailyChecklist(data: BackupData): BackupData {
    const result: BackupData = {}

    const localItemsRaw = localStorage.getItem('dailyChecklistItems')
    const localDate = localStorage.getItem('dailyChecklistDate')
    const localHistoryRaw = localStorage.getItem('dailyChecklistHistory')

    const incomingItemsRaw = data.dailyChecklistItems
    const incomingDate = data.dailyChecklistDate
    const incomingHistoryRaw = data.dailyChecklistHistory

    const localItems = localItemsRaw
        ? parseJson(localItemsRaw) as { id: string; title: string; checked: boolean }[]
        : []

    const incomingItems = incomingItemsRaw
        ? parseJson(incomingItemsRaw) as { id: string; title: string; checked: boolean }[]
        : null

    const localHistory = localHistoryRaw
        ? parseJson(localHistoryRaw) as Record<string, { id: string; title: string; checked: boolean }[]>
        : {}

    const incomingHistory = incomingHistoryRaw
        ? parseJson(incomingHistoryRaw) as Record<string, { id: string; title: string; checked: boolean }[]>
        : {}

    const history = mergeChecklistHistory(localHistory, incomingHistory)

    if (incomingItems && incomingDate) {
        if (!localDate) {
            result.dailyChecklistItems = JSON.stringify(
                mergeById(history[incomingDate] ?? [], incomingItems),
            )
            result.dailyChecklistDate = incomingDate
        } else if (localDate === incomingDate) {
            result.dailyChecklistItems = JSON.stringify(
                mergeById(localItems, incomingItems),
            )
            result.dailyChecklistDate = localDate
        } else if (incomingDate > localDate) {
            // 匯入日期較新：保存本機目前清單，再切換至匯入日期。
            history[localDate] = mergeById(
                history[localDate] ?? [],
                localItems,
            )

            result.dailyChecklistItems = JSON.stringify(
                mergeById(history[incomingDate] ?? [], incomingItems),
            )
            result.dailyChecklistDate = incomingDate
        } else {
            // 匯入日期較舊：保留本機目前清單，將匯入資料放入歷史。
            history[incomingDate] = mergeById(
                history[incomingDate] ?? [],
                incomingItems,
            )
        }
    }

    if (
        incomingHistoryRaw !== undefined ||
        (incomingItems && incomingDate && localDate !== incomingDate)
    ) {
        result.dailyChecklistHistory = JSON.stringify(history)
    }

    return result
}


export function importBackup(
    data: BackupData,
    mode: ImportMode = 'merge',
): BackupKey[] {
    const previousData = new Map<BackupKey, string | null>()

    for (const key of ALL_BACKUP_KEYS) {
        previousData.set(key, localStorage.getItem(key))
    }

    const nextData: BackupData = {}

    if (mode === 'replace') {
        Object.assign(nextData, data)
    } else {
        const dailyData = mergeDailyChecklist(data)
        Object.assign(nextData, dailyData)

        for (const key of RECORD_ARRAY_KEYS) {
            const incoming = data[key]

            if (incoming === undefined || incoming === null) continue

            const local = localStorage.getItem(key)

            nextData[key] = local
                ? JSON.stringify(
                    mergeById(
                        parseJson(local) as { id: string }[],
                        parseJson(incoming) as { id: string }[],
                    ),
                )
                : incoming
        }

        if (data.dailyTitles) {
            const local = localStorage.getItem('dailyTitles')

            nextData.dailyTitles = local
                ? JSON.stringify({
                    ...parseJson(local) as Record<string, string>,
                    ...parseJson(data.dailyTitles) as Record<string, string>,
                })
                : data.dailyTitles
        }

        const handledKeys = new Set<BackupKey>([
            ...RECORD_ARRAY_KEYS,
            'dailyChecklistItems',
            'dailyChecklistDate',
            'dailyChecklistHistory',
            'dailyTitles',
        ])

        for (const key of ALL_BACKUP_KEYS) {
            if (handledKeys.has(key)) continue

            const value = data[key]

            if (value !== undefined && value !== null) {
                nextData[key] = value
            }
        }
    }

    const keysToWrite = mode === 'replace'
        ? ALL_BACKUP_KEYS
        : Object.keys(nextData) as BackupKey[]

    try {
        if (mode === 'replace') {
            for (const key of ALL_BACKUP_KEYS) {
                localStorage.removeItem(key)
            }
        }

        for (const key of keysToWrite) {
            const value = nextData[key]

            if (value === null || value === undefined) {
                if (mode === 'replace') {
                    localStorage.removeItem(key)
                }
                continue
            }

            localStorage.setItem(key, value)
        }
    } catch (error) {
        for (const [key, value] of previousData) {
            if (value === null) {
                localStorage.removeItem(key)
            } else {
                localStorage.setItem(key, value)
            }
        }

        throw error
    }

    return keysToWrite.filter(key => nextData[key] !== undefined && nextData[key] !== null)
}

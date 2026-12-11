
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    exportBackup,
    importBackup,
    validateBackup,
} from './backup'

describe('backup', () => {
    let storage: Map<string, string>

    beforeEach(() => {
        storage = new Map()

        vi.stubGlobal('localStorage', {
            getItem: (key: string) => storage.get(key) ?? null,
            setItem: (key: string, value: string) => {
                storage.set(key, String(value))
            },
            removeItem: (key: string) => {
                storage.delete(key)
            },
        })
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    describe('exportBackup', () => {
        it('應匯出完整備份格式', () => {
            storage.set('tasks', '[]')

            const backup = exportBackup()

            expect(backup.app).toBe('daily-workspace')
            expect(backup.schemaVersion).toBe(1)
            expect(backup.data.tasks).toBe('[]')
            expect(backup.data.notes).toBeNull()
        })

        it('應匯出導覽列排序', () => {
            const navigationOrder = [
                'workspace',
                'pomodoro',
                'calendar',
                'settings',
                'stopwatch',
                'countdown',
            ]

            storage.set('navigationOrder', JSON.stringify(navigationOrder))

            const backup = exportBackup()

            expect(backup.data.navigationOrder).toBe(
                JSON.stringify(navigationOrder)
            )
        })
    })

    describe('validateBackup', () => {
        it('應接受有效的部分備份', () => {
            const result = validateBackup({
                app: 'daily-workspace',
                schemaVersion: 1,
                exportedAt: new Date().toISOString(),
                data: {
                    tasks: JSON.stringify([
                        {
                            id: 'task-1',
                            title: '測試任務',
                            status: '待辦',
                        },
                    ]),
                },
            })

            expect(result.valid).toBe(true)
            expect(result.importedKeys).toContain('tasks')
        })

        it('應跳過無效資料，但保留其他有效資料', () => {
            const result = validateBackup({
                app: 'daily-workspace',
                schemaVersion: 1,
                exportedAt: new Date().toISOString(),
                data: {
                    tasks: JSON.stringify([
                        {
                            id: 'task-1',
                            title: '錯誤任務',
                            status: 'INVALID',
                        },
                    ]),
                    workspaceTheme: 'dark',
                },
            })

            expect(result.valid).toBe(true)
            expect(result.skippedKeys).toContain('tasks')
            expect(result.data.workspaceTheme).toBe('dark')
        })

        it('應拒絕不屬於本 App 的備份', () => {
            const result = validateBackup({
                app: 'other-app',
                schemaVersion: 1,
                data: {},
            })

            expect(result.valid).toBe(false)
        })

        it('應接受有效的導覽列排序', () => {
            const result = validateBackup({
                app: 'daily-workspace',
                schemaVersion: 1,
                exportedAt: new Date().toISOString(),
                data: {
                    navigationOrder: JSON.stringify([
                        'workspace',
                        'pomodoro',
                        'calendar',
                        'settings',
                        'stopwatch',
                        'countdown',
                    ]),
                },
            })

            expect(result.valid).toBe(true)
            expect(result.importedKeys).toContain('navigationOrder')
        })

        it('應跳過包含重複項目的導覽列排序', () => {
            const result = validateBackup({
                app: 'daily-workspace',
                schemaVersion: 1,
                exportedAt: new Date().toISOString(),
                data: {
                    navigationOrder: JSON.stringify([
                        'workspace',
                        'pomodoro',
                        'calendar',
                        'settings',
                        'stopwatch',
                        'workspace',
                    ]),
                },
            })

            expect(result.valid).toBe(true)
            expect(result.skippedKeys).toContain('navigationOrder')
        })
    })

    describe('importBackup - merge', () => {
        it('部分備份匯入時，未提供的本機資料應完整保留', () => {
            storage.set('tasks', JSON.stringify([
                { id: 'local-1', title: '電腦任務', status: '待辦' },
            ]))
            storage.set('notes', JSON.stringify([
                { id: 'note-1', content: '電腦筆記', size: 'medium' },
            ]))
            storage.set('workspaceTheme', 'dark')

            importBackup({
                tasks: JSON.stringify([
                    { id: 'phone-1', title: '手機任務', status: '進行中' },
                ]),
            })

            const tasks = JSON.parse(storage.get('tasks')!)
            const notes = JSON.parse(storage.get('notes')!)

            expect(tasks).toHaveLength(2)
            expect(notes).toHaveLength(1)
            expect(notes[0].content).toBe('電腦筆記')
            expect(storage.get('workspaceTheme')).toBe('dark')
        })

        it('匯入日期比本機舊時，應保留目前清單並更新歷史紀錄', () => {
            storage.set('dailyChecklistDate', '2026-12-10')
            storage.set('dailyChecklistItems', JSON.stringify([
                { id: 'local-1', title: '電腦目前項目', checked: true },
            ]))

            importBackup({
                dailyChecklistDate: '2026-12-09',
                dailyChecklistItems: JSON.stringify([
                    { id: 'phone-1', title: '手機舊日期項目', checked: true },
                ]),
            })

            const currentItems = JSON.parse(storage.get('dailyChecklistItems')!)
            const history = JSON.parse(storage.get('dailyChecklistHistory')!)

            expect(storage.get('dailyChecklistDate')).toBe('2026-12-10')
            expect(currentItems[0].id).toBe('local-1')
            expect(history['2026-12-09'][0].id).toBe('phone-1')
        })

        it('應合併紀錄，並以匯入版本覆蓋相同 ID', () => {
            storage.set('tasks', JSON.stringify([
                { id: '1', title: '本機舊任務', status: '待辦' },
                { id: '2', title: '本機任務', status: '待辦' },
            ]))

            importBackup({
                tasks: JSON.stringify([
                    { id: '1', title: '匯入新任務', status: '完成' },
                    { id: '3', title: '新任務', status: '進行中' },
                ]),
            })

            const tasks = JSON.parse(storage.get('tasks')!)

            expect(tasks).toHaveLength(3)
            expect(tasks.find((task: { id: string }) => task.id === '1').title)
                .toBe('匯入新任務')
        })

        it('重複匯入不應產生重複紀錄', () => {
            const backup = {
                eventRecords: JSON.stringify([
                    { id: 'event-1', title: '測試事件', occurredAt: 1000 },
                ]),
            }

            importBackup(backup)
            importBackup(backup)

            const records = JSON.parse(storage.get('eventRecords')!)

            expect(records).toHaveLength(1)
        })

        it('null 不應刪除本機資料', () => {
            storage.set('workspaceTheme', 'dark')

            importBackup({
                workspaceTheme: null,
            })

            expect(storage.get('workspaceTheme')).toBe('dark')
        })

        it('設定應以匯入資料覆蓋本機設定', () => {
            storage.set('workspaceTheme', 'dark')

            importBackup({
                workspaceTheme: 'light',
            })

            expect(storage.get('workspaceTheme')).toBe('light')
        })

        it('不同日期的打卡紀錄應分別保留', () => {
            storage.set('dailyChecklistDate', '2026-12-10')
            storage.set('dailyChecklistItems', JSON.stringify([
                { id: 'local-1', title: '電腦紀錄', checked: true },
            ]))

            importBackup({
                dailyChecklistDate: '2026-12-09',
                dailyChecklistItems: JSON.stringify([
                    { id: 'phone-1', title: '手機紀錄', checked: true },
                ]),
            })

            const currentItems = JSON.parse(storage.get('dailyChecklistItems')!)
            const history = JSON.parse(storage.get('dailyChecklistHistory')!)

            expect(currentItems).toHaveLength(1)
            expect(history['2026-12-09']).toHaveLength(1)
            expect(history['2026-12-09'][0].id).toBe('phone-1')
        })

        it('歷史打卡紀錄應依日期及 ID 合併', () => {
            storage.set('dailyChecklistHistory', JSON.stringify({
                '2026-12-09': [
                    { id: 'same-1', title: '本機舊名稱', checked: false },
                    { id: 'local-1', title: '電腦項目', checked: true },
                ],
            }))

            importBackup({
                dailyChecklistHistory: JSON.stringify({
                    '2026-12-09': [
                        { id: 'same-1', title: '手機新名稱', checked: true },
                        { id: 'phone-1', title: '手機項目', checked: false },
                    ],
                    '2026-12-08': [
                        { id: 'old-1', title: '更早的紀錄', checked: true },
                    ],
                }),
            })

            const history = JSON.parse(storage.get('dailyChecklistHistory')!)

            const items = history['2026-12-09']

            expect(items).toHaveLength(3)

            expect(items.find((item: { id: string }) => item.id === 'same-1').title)
                .toBe('手機新名稱')

            expect(items.find((item: { id: string }) => item.id === 'local-1'))
                .toBeDefined()

            expect(items.find((item: { id: string }) => item.id === 'phone-1'))
                .toBeDefined()

            expect(history['2026-12-08']).toHaveLength(1)
        })

        it('匯入日期比本機新時，應更新目前清單並保存舊日期', () => {
            storage.set('dailyChecklistDate', '2026-12-09')
            storage.set('dailyChecklistItems', JSON.stringify([
                { id: 'local-1', title: '電腦紀錄', checked: true },
            ]))

            importBackup({
                dailyChecklistDate: '2026-12-10',
                dailyChecklistItems: JSON.stringify([
                    { id: 'phone-1', title: '手機紀錄', checked: true },
                ]),
            })

            const currentItems = JSON.parse(storage.get('dailyChecklistItems')!)
            const history = JSON.parse(storage.get('dailyChecklistHistory')!)

            expect(storage.get('dailyChecklistDate')).toBe('2026-12-10')
            expect(currentItems[0].id).toBe('phone-1')
            expect(history['2026-12-09'][0].id).toBe('local-1')
        })

        it('同一天的打卡項目應依 ID 合併', () => {
            storage.set('dailyChecklistDate', '2026-12-10')
            storage.set('dailyChecklistItems', JSON.stringify([
                { id: 'same-1', title: '本機舊名稱', checked: false },
                { id: 'local-1', title: '電腦項目', checked: true },
            ]))

            importBackup({
                dailyChecklistDate: '2026-12-10',
                dailyChecklistItems: JSON.stringify([
                    { id: 'same-1', title: '手機新名稱', checked: true },
                    { id: 'phone-1', title: '手機項目', checked: false },
                ]),
            })

            const items = JSON.parse(storage.get('dailyChecklistItems')!)

            expect(items).toHaveLength(3)
            expect(items.find((item: { id: string }) => item.id === 'same-1').title)
                .toBe('手機新名稱')
            expect(items.find((item: { id: string }) => item.id === 'phone-1'))
                .toBeDefined()
            expect(items.find((item: { id: string }) => item.id === 'local-1'))
                .toBeDefined()
        })

        it('同一天重複匯入不應產生重複打卡項目', () => {
            storage.set('dailyChecklistDate', '2026-12-10')
            storage.set('dailyChecklistItems', JSON.stringify([
                { id: 'local-1', title: '電腦項目', checked: true },
            ]))

            const backup = {
                dailyChecklistDate: '2026-12-10',
                dailyChecklistItems: JSON.stringify([
                    { id: 'phone-1', title: '手機項目', checked: true },
                ]),
            }

            importBackup(backup)
            importBackup(backup)

            const items = JSON.parse(storage.get('dailyChecklistItems')!)

            expect(items).toHaveLength(2)
        })

    })

    describe('importBackup - replace', () => {
        it('Replace 應完整還原備份資料，並清除其他本機資料', () => {
            storage.set('tasks', JSON.stringify([
                { id: 'local-1', title: '本機任務', status: '待辦' },
            ]))
            storage.set('notes', '[]')
            storage.set('workspaceTheme', 'dark')
            storage.set('workspaceLanguage', 'zh-TW')

            importBackup({
                tasks: JSON.stringify([
                    { id: 'backup-1', title: '備份任務', status: '完成' },
                ]),
                workspaceTheme: 'light',
            }, 'replace')

            const tasks = JSON.parse(storage.get('tasks')!)

            expect(tasks).toHaveLength(1)
            expect(tasks[0].id).toBe('backup-1')
            expect(storage.get('workspaceTheme')).toBe('light')
            expect(storage.has('notes')).toBe(false)
            expect(storage.has('workspaceLanguage')).toBe(false)
        })

        it('應清除未出現在備份中的本機資料', () => {
            storage.set('tasks', '[]')
            storage.set('notes', '[]')
            storage.set('workspaceTheme', 'dark')

            importBackup({
                tasks: '[]',
            }, 'replace')

            expect(storage.get('tasks')).toBe('[]')
            expect(storage.has('notes')).toBe(false)
            expect(storage.has('workspaceTheme')).toBe(false)
        })

        it('應完整還原導覽列排序', () => {
            const navigationOrder = [
                'workspace',
                'pomodoro',
                'calendar',
                'settings',
                'stopwatch',
                'countdown',
            ]

            importBackup({
                navigationOrder: JSON.stringify(navigationOrder),
            }, 'replace')

            expect(
                JSON.parse(storage.get('navigationOrder')!)
            ).toEqual(navigationOrder)
        })
    })
})

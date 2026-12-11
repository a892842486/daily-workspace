
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import WorkHistory from '../work-history/WorkHistory'
import { getWorkspaceDate } from '../../utils/getWorkspaceDate'

import type { FocusRecord } from '../pomodoro-timer/FocusRecord'
import type { DateTimePreferences } from '../settings/dateTimePreferences'
import type { Task } from '../kanban/TaskCard'
import type { EventRecord } from '../event-records/EventRecord'
import AddButton from '../../components/AddButton'

import type {
    ChecklistItem,
    ChecklistHistory,
} from '../daily-checklist/useDailyChecklist'

const weekdays = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
] as const

type Props = {
    focusRecords: FocusRecord[]
    tasks: Task[]
    eventRecords: EventRecord[]
    addEventRecord: (occurredAt: number, title: string) => void
    updateEventRecord: (id: string, occurredAt: number, title: string) => void
    deleteEventRecord: (id: string) => void
    updateTask: (id: string, title: string, completedAt?: number) => void
    deleteTask: (id: string) => void
    dailyTitles: Record<string, string>
    dailyChecklistItems: ChecklistItem[]
    dailyChecklistDate: string
    dailyChecklistHistory: ChecklistHistory

    addChecklistItemForDate: (date: string) => void
    updateChecklistItemForDate: (date: string, id: string, title: string) => void
    toggleChecklistItemForDate: (date: string, id: string) => void
    deleteChecklistItemForDate: (date: string, id: string) => void
    moveChecklistItemForDate: (
        date: string,
        draggedId: string,
        targetId: string
    ) => void
    dateTimeSettings: DateTimePreferences

    addFocusRecord: (
        completedAt: number,
        elapsedSeconds: number,
        note?: string
    ) => void
    updateFocusNote: (id: string, note: string) => void
    deleteFocusRecord: (id: string) => void
    updateDailyTitle: (date: string, title: string) => void
}

// 將日期轉換成 YYYY-MM-DD。
function getDateKey(date: Date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

export default function Calendar({
    focusRecords,
    tasks,
    eventRecords,
    addEventRecord,
    updateEventRecord,
    deleteEventRecord,
    updateTask,
    deleteTask,
    dailyTitles,
    dailyChecklistItems,
    dailyChecklistDate,
    dailyChecklistHistory,
    addChecklistItemForDate,
    updateChecklistItemForDate,
    toggleChecklistItemForDate,
    deleteChecklistItemForDate,
    moveChecklistItemForDate,
    dateTimeSettings,
    addFocusRecord,
    updateFocusNote,
    deleteFocusRecord,
    updateDailyTitle,
}: Props) {
    const { t } = useTranslation()

    // 每日打卡拖曳狀態。
    const [draggedChecklistItemId, setDraggedChecklistItemId] = useState<string | null>(null)
    const [dragOverChecklistItemId, setDragOverChecklistItemId] = useState<string | null>(null)

    // 每日打卡區塊的展開狀態。
    const [isChecklistOpen, setIsChecklistOpen] = useState(true)

    // 使用工作區日期作為今天。
    const today = getWorkspaceDate()

    // 記錄目前顯示的月份。
    const [currentMonth, setCurrentMonth] = useState(
        () => new Date(`${today}T00:00:00`)
    )

    // 記錄目前選取的日期。
    const [selectedDate, setSelectedDate] = useState(today)

    // 月曆日期計算。
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    // 以星期一為每週起點，計算當月第一天的偏移量。
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7

    // 取得當月總天數。
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    // 計算月曆需要顯示的格數。
    const totalCells = Math.ceil(
        (firstWeekday + daysInMonth) / 7
    ) * 7

    // 建立月曆日期，包含前後月份的補齊日期。
    const calendarDays = Array.from(
        { length: totalCells },
        (_, index) => new Date(
            year,
            month,
            index - firstWeekday + 1
        )
    )

    // 取得選取日期的專注紀錄。
    const selectedRecords = focusRecords.filter(record =>
        getWorkspaceDate(record.completedAt) === selectedDate
    )

    // 取得選取日期的每日打卡資料，沒有歷史紀錄時沿用今日清單並取消勾選。
    const selectedChecklistItems =
        selectedDate === dailyChecklistDate
            ? dailyChecklistItems
            : dailyChecklistHistory[selectedDate] ??
            dailyChecklistItems.map(item => ({
                ...item,
                checked: false,
            }))

    // 切換月份。
    const changeMonth = (offset: number) => {
        setCurrentMonth(new Date(year, month + offset, 1))
    }

    // 回到今天。
    const goToToday = () => {
        const date = getWorkspaceDate()

        setCurrentMonth(new Date(`${date}T00:00:00`))
        setSelectedDate(date)
    }

    // 選取指定日期。
    const selectDate = (date: Date) => {
        setSelectedDate(getDateKey(date))

        if (
            date.getMonth() !== month ||
            date.getFullYear() !== year
        ) {
            setCurrentMonth(
                new Date(date.getFullYear(), date.getMonth(), 1)
            )
        }
    }

    return (
        <section className="mx-auto w-full max-w-5xl space-y-6">

            {/* 月份切換 */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label={t('calendar.previousMonth')}
                    title={t('calendar.previousMonth')}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:bg-surface-secondary"
                >
                    <ChevronLeft size={20} />
                </button>

                <h2 className="text-lg font-semibold tabular-nums">
                    {t('calendar.monthTitle', {
                        year,
                        month: month + 1,
                    })}
                </h2>

                <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label={t('calendar.nextMonth')}
                    title={t('calendar.nextMonth')}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:bg-surface-secondary"
                >
                    <ChevronRight size={20} />
                </button>

                <button
                    type="button"
                    onClick={goToToday}
                    className="ml-auto cursor-pointer rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface-secondary"
                >
                    {t('calendar.today')}
                </button>
            </div>

            {/* 月曆 */}
            <div className="overflow-hidden rounded-lg">
                {/* 星期標題 */}
                <div className="grid grid-cols-7">
                    {weekdays.map((day, index) => (
                        <div
                            key={day}
                            className={`py-3 text-center text-sm text-text-secondary ${index === 5
                                ? 'rounded-tl-lg bg-surface-secondary/60'
                                : index === 6
                                    ? 'rounded-tr-lg bg-surface-secondary/60'
                                    : ''
                                }`}
                        >
                            {t(`calendar.weekdays.${day}`)}
                        </div>
                    ))}
                </div>

                {/* 日期格子 */}
                <div className="grid grid-cols-7 overflow-hidden rounded-b-lg border border-border">
                    {calendarDays.map((date, index) => {
                        const dateKey = getDateKey(date)
                        const isToday = dateKey === today
                        const isSelected = dateKey === selectedDate
                        const isCurrentMonth = date.getMonth() === month
                        const isWeekend = date.getDay() === 0 || date.getDay() === 6

                        // 取得該日期的專注紀錄。
                        const dayRecords = focusRecords.filter(record =>
                            getWorkspaceDate(record.completedAt) === dateKey
                        )

                        // 計算每日番茄數量。
                        const dayTomatoes = dayRecords.reduce(
                            (total, record) => total + record.tomatoes,
                            0
                        )

                        // 取得該日期的每日打卡資料。
                        const dayChecklistItems =
                            dateKey === dailyChecklistDate
                                ? dailyChecklistItems
                                : dailyChecklistHistory[dateKey]

                        const dayChecklistCompleted = dayChecklistItems
                            ? dayChecklistItems.filter(item => item.checked).length
                            : 0

                        // 計算每日專注總時間。
                        const dayFocusSeconds = dayRecords.reduce(
                            (total, record) => total + record.elapsedSeconds,
                            0
                        )

                        const dayFocusHours = Math.floor(dayFocusSeconds / 3600)
                        const dayFocusMinutes = Math.floor((dayFocusSeconds % 3600) / 60)

                        return (
                            <button
                                key={dateKey}
                                type="button"
                                onClick={() => selectDate(date)}
                                aria-pressed={isSelected}
                                aria-label={dateKey}
                                data-page-swipe
                                className={`flex min-h-20 min-w-0 flex-col items-start border-border ${(index + 1) % 7 !== 0 ? 'border-r' : ''
                                    } ${index < totalCells - 7 ? 'border-b' : ''
                                    } p-1.5 text-left transition-colors sm:min-h-28 ${isSelected
                                        ? 'bg-surface-secondary/60 ring-1 ring-inset ring-accent'
                                        : isWeekend
                                            ? 'bg-surface-secondary/60 hover:bg-surface-secondary/80'
                                            : 'hover:bg-surface-secondary/60'
                                    }`}
                            >
                                {/* 日期 */}
                                <span
                                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm tabular-nums ${isToday
                                        ? 'bg-primary text-background'
                                        : isCurrentMonth
                                            ? 'text-text-primary'
                                            : 'text-text-secondary opacity-50'
                                        }`}
                                >
                                    {date.getDate()}
                                </span>

                                {/* 番茄膠囊 */}
                                {dayRecords.length > 0 && (
                                    <div className="mt-1 w-full">
                                        <div className="flex h-5 w-full items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#E9A16F]/20 px-1 text-[9px] font-medium leading-none tabular-nums text-[#C9783D] sm:gap-1.5 sm:px-1.5 sm:text-xs">
                                            <span>🍅 {dayTomatoes}</span>
                                            <span className="hidden sm:inline">
                                                | {dayFocusHours}h {dayFocusMinutes}m
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* 每日打卡膠囊 */}
                                {dayChecklistCompleted > 0 && (
                                    <div className="mt-1 w-full">
                                        <div className="flex h-5 w-full items-center justify-center whitespace-nowrap rounded-full bg-primary/15 px-1 text-[9px] font-medium leading-none tabular-nums text-accent sm:px-1.5 sm:text-xs">
                                            ✓ {dayChecklistCompleted}/{dayChecklistItems.length}
                                        </div>
                                    </div>
                                )}

                                {/* 每日標題：僅桌面顯示 */}
                                {dailyTitles[dateKey] && (
                                    <div className="mt-1 hidden w-full line-clamp-2 break-words text-xs font-medium text-text-primary sm:block">
                                        {dailyTitles[dateKey]}
                                    </div>
                                )}

                            </button>
                        )
                    })}
                </div>
            </div>

            {/* 選取日期的每日打卡 */}
            <section className="rounded-lg border border-border">
                <button
                    type="button"
                    onClick={() => setIsChecklistOpen(prev => !prev)}
                    aria-expanded={isChecklistOpen}
                    className="flex w-full cursor-pointer items-center justify-between p-4 text-left"
                >
                    <span className="font-medium">
                        {t('dailyChecklist.title')}{' '}
                        {selectedChecklistItems.filter(item => item.checked).length}
                        {' / '}
                        {selectedChecklistItems.length}
                    </span>

                    <span>{isChecklistOpen ? '⌃' : '⌄'}</span>
                </button>

                {isChecklistOpen && (
                    <div className="border-t border-border p-4">
                        <AddButton
                            onClick={() => addChecklistItemForDate(selectedDate)}
                        >
                            + {t('dailyChecklist.add')}
                        </AddButton>

                        <div className="space-y-3">
                            {selectedChecklistItems.map(item => (
                                <div
                                    key={item.id}
                                    draggable
                                    onDragStart={e => {
                                        setDraggedChecklistItemId(item.id)
                                        e.dataTransfer.setData('text/plain', item.id)
                                        e.dataTransfer.effectAllowed = 'move'
                                    }}
                                    onDragEnd={() => {
                                        setDraggedChecklistItemId(null)
                                        setDragOverChecklistItemId(null)
                                    }}
                                    onDragOver={e => {
                                        e.preventDefault()

                                        if (
                                            draggedChecklistItemId &&
                                            draggedChecklistItemId !== item.id
                                        ) {
                                            setDragOverChecklistItemId(item.id)
                                        }
                                    }}
                                    onDragLeave={e => {
                                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                                            setDragOverChecklistItemId(null)
                                        }
                                    }}
                                    onDrop={e => {
                                        e.preventDefault()

                                        const draggedId = e.dataTransfer.getData('text/plain')

                                        moveChecklistItemForDate(
                                            selectedDate,
                                            draggedId,
                                            item.id
                                        )

                                        setDraggedChecklistItemId(null)
                                        setDragOverChecklistItemId(null)
                                    }}
                                    className={`flex items-center gap-3 rounded ${draggedChecklistItemId === item.id
                                        ? 'opacity-50'
                                        : ''
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={item.checked}
                                        onChange={() =>
                                            toggleChecklistItemForDate(
                                                selectedDate,
                                                item.id
                                            )
                                        }
                                        className="h-4 w-4 cursor-pointer accent-primary"
                                    />

                                    <div
                                        className={`flex min-w-0 flex-1 items-center gap-3 rounded border px-3 transition-colors ${dragOverChecklistItemId === item.id
                                            ? 'border-accent bg-surface-secondary'
                                            : 'border-border bg-surface focus-within:border-accent'
                                            }`}
                                    >
                                        <input
                                            type="text"
                                            value={item.title}
                                            onChange={e =>
                                                updateChecklistItemForDate(
                                                    selectedDate,
                                                    item.id,
                                                    e.target.value
                                                )
                                            }
                                            placeholder=""
                                            className={`min-w-0 flex-1 bg-transparent py-2 outline-none ${item.checked
                                                ? 'text-text-secondary line-through'
                                                : ''
                                                }`}
                                        />

                                        <span
                                            className="cursor-grab select-none text-text-secondary active:cursor-grabbing"
                                            title={t('dailyChecklist.dragSort')}
                                        >
                                            ⠿
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (
                                                    !window.confirm(
                                                        t('dailyChecklist.deleteConfirm')
                                                    )
                                                ) return

                                                deleteChecklistItemForDate(
                                                    selectedDate,
                                                    item.id
                                                )
                                            }}
                                            className="cursor-pointer text-text-secondary hover:text-danger"
                                            aria-label={t('dailyChecklist.deleteItem')}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            {/* 選取日期的專注紀錄 */}
            <WorkHistory
                key={selectedDate}
                records={selectedRecords}
                tasks={tasks}
                eventRecords={eventRecords}
                onAddEvent={addEventRecord}
                onUpdateEvent={updateEventRecord}
                onDeleteEvent={deleteEventRecord}
                onUpdateTask={updateTask}
                onDeleteTask={deleteTask}
                dateTimeSettings={dateTimeSettings}
                workspaceDate={selectedDate}
                defaultOpen={true}
                dailyTitle={dailyTitles[selectedDate] ?? ''}
                showDate={true}
                onUpdateDailyTitle={title =>
                    updateDailyTitle(selectedDate, title)
                }
                onAdd={addFocusRecord}
                onUpdateNote={updateFocusNote}
                onDelete={deleteFocusRecord}
            />
        </section>
    )
}

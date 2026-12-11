
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import DailyChecklist from './features/daily-checklist/DailyChecklist'
import KanbanBoard from './features/kanban/KanbanBoard'
import FreeNotes from './features/free-notes/FreeNotes'
import PomodoroTimer from './features/pomodoro-timer/PomodoroTimer'
import Stopwatch from './features/stopwatch/Stopwatch'
import Countdown from './features/countdown/Countdown'
import type { TimerDisplayInfo } from './features/pomodoro-timer/PomodoroTimer'
import Calendar from './features/calendar/Calendar'
import Settings, {
  HIDE_STOPWATCH_KEY,
  HIDE_COUNTDOWN_KEY,
  IDLE_FACE_KEY,
  DEFAULT_IDLE_FACES,
} from './features/settings/Settings'
import GlobalTimer from './components/GlobalTimer'
import {
  LayoutDashboard,
  CalendarDays,
  Settings as SettingsIcon,
  Timer,
  Clock as StopwatchIcon,
} from 'lucide-react'

import { useFocusRecords } from './features/pomodoro-timer/useFocusRecords'
import { useDailyChecklist } from './features/daily-checklist/useDailyChecklist'
import { useDailyTitles } from './features/calendar/useDailyTitles'
import { useTasks } from './features/kanban/useTasks'
import { useEventRecords } from './features/event-records/useEventRecords'

import {
  DATE_TIME_SETTINGS_KEY,
  getDateTimeSettings,
} from './features/settings/dateTimePreferences'
import { formatDateTime } from './utils/formatTime'
import { getWorkspaceDate } from './utils/getWorkspaceDate'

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

const THEME_KEY = 'workspaceTheme'

// 字體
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

const FONT_KEY = 'workspaceFont'

// 頁面識別值。
type Page =
  | 'workspace'
  | 'calendar'
  | 'settings'
  | 'stopwatch'
  | 'countdown'
  | 'pomodoro'

// 舊版頁面名稱對照，確保既有 localStorage 資料相容。
const PAGE_MIGRATION: Record<string, Page> = {
  '工作區': 'workspace',
  '日曆': 'calendar',
  '設定': 'settings',
  '碼表': 'stopwatch',
  '倒數計時': 'countdown',
  '寬鬆番茄鐘': 'pomodoro',
  workspace: 'workspace',
  calendar: 'calendar',
  settings: 'settings',
  stopwatch: 'stopwatch',
  countdown: 'countdown',
  pomodoro: 'pomodoro',
}

// 導覽列項目識別值。
const DEFAULT_NAVIGATION_ORDER = [
  'pomodoro',
  'workspace',
  'calendar',
  'stopwatch',
  'countdown',
  'settings',
] as const

type NavigationItem = typeof DEFAULT_NAVIGATION_ORDER[number]

const NAVIGATION_ORDER_KEY = 'navigationOrder'

// 讀取導覽列順序，並補齊未記錄的項目。
function getNavigationOrder(): NavigationItem[] {
  const saved = localStorage.getItem(NAVIGATION_ORDER_KEY)

  if (!saved) return [...DEFAULT_NAVIGATION_ORDER]

  try {
    const parsed: unknown = JSON.parse(saved)

    if (!Array.isArray(parsed)) return [...DEFAULT_NAVIGATION_ORDER]

    const validItems = parsed.filter(
      (item): item is NavigationItem =>
        DEFAULT_NAVIGATION_ORDER.includes(item as NavigationItem)
    )

    return [
      ...validItems,
      ...DEFAULT_NAVIGATION_ORDER.filter(item => !validItems.includes(item)),
    ]
  } catch {
    return [...DEFAULT_NAVIGATION_ORDER]
  }
}

// 工作區頁籤識別值。
type WorkspaceTab = 'tasks' | 'notes'

// 舊版工作區頁籤名稱對照。
const WORKSPACE_TAB_MIGRATION: Record<string, WorkspaceTab> = {
  '工作代辦': 'tasks',
  '自由便籤': 'notes',
  tasks: 'tasks',
  notes: 'notes',
}

const fontFamilies: Record<Font, string> = {
  system: 'inherit',
  'noto-sans': '"Noto Sans TC", sans-serif',
  'noto-serif': '"Noto Serif TC", serif',
  'open-huninn': '"Open Huninn", sans-serif',
  iansui: '"Iansui", sans-serif',
  'gensen-rounded': '"GenSenRounded", sans-serif',
  'jason-handwriting-1': '"JasonHandwriting1", sans-serif',
  'jason-handwriting-6': '"JasonHandwriting6", sans-serif',
  'jason-handwriting-7': '"JasonHandwriting7", sans-serif',
  'chenyu-luoyan': '"ChenYuLuoyan", sans-serif',
}

function App() {
  // 在 App 元件內取得 t
  const { t } = useTranslation()

  // useState：管理 React 狀態，狀態改變時會重新渲染畫面。
  // [狀態, 更新函式] = useState(初始值)

  // 讀取上次停留的頁面；若沒有紀錄，預設進入工作區。
  // 使用 () => ... 延遲初始化，避免每次渲染都重新讀取 localStorage。
  const [page, setPage] = useState<Page>(() => {
    const savedPage = localStorage.getItem('page')
    return PAGE_MIGRATION[savedPage ?? ''] ?? 'workspace'
  })

  // 導覽列項目順序。
  const [navigationOrder, setNavigationOrder] =
    useState<NavigationItem[]>(getNavigationOrder)

  // 記錄目前正在拖曳的導覽項目。
  const [draggedItemId, setDraggedItemId] =
    useState<NavigationItem | null>(null)

  // 記錄目前拖曳經過的目標項目。
  const [dragOverItemId, setDragOverItemId] =
    useState<NavigationItem | null>(null)

  // 工作區內部頁籤：工作代辦／自由便籤。
  // 讀取上次選擇的工作區頁籤；沒有紀錄時預設工作代辦。
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>(() => {
    const savedTab = localStorage.getItem('workspaceTab')
    return WORKSPACE_TAB_MIGRATION[savedTab ?? ''] ?? 'tasks'
  })

  // new Date()：取得目前日期時間。
  const [now, setNow] = useState(() => new Date())

  // 接收番茄鐘回報的全域計時顯示資訊。
  const [timerDisplayInfo, setTimerDisplayInfo] =
    useState<TimerDisplayInfo | null>(null)

  // 接收碼表回報的時間。
  const [stopwatchDisplayTime, setStopwatchDisplayTime] =
    useState<string | null>(null)

  // 接收倒數計時回報的時間。
  const [countdownDisplayTime, setCountdownDisplayTime] =
    useState<string | null>(null)

  // 計時器隱藏設定。
  const [hideStopwatch, setHideStopwatch] = useState(() => {
    return localStorage.getItem(HIDE_STOPWATCH_KEY) === 'true'
  })

  const [hideCountdown, setHideCountdown] = useState(() => {
    return localStorage.getItem(HIDE_COUNTDOWN_KEY) === 'true'
  })

  // 待機顏文字設定。
  const [idleFace, setIdleFace] = useState(() => {
    return localStorage.getItem(IDLE_FACE_KEY) ?? DEFAULT_IDLE_FACES[0]
  })

  // 根據目前時間與換日設定，取得當前工作區日期。
  const workspaceDate = getWorkspaceDate(now.getTime())

  // 讀取已儲存的日期與時間設定。
  const [dateTimeSettings, setDateTimeSettings] = useState(
    getDateTimeSettings
  )

  // 共用專注紀錄。
  const {
    focusRecords,
    addFocusRecord,
    updateFocusNote,
    deleteFocusRecord,
  } = useFocusRecords()

  // 共用每日打卡。
  const {
    items: dailyChecklistItems,
    date: dailyChecklistDate,
    history: dailyChecklistHistory,
    addItem: addChecklistItem,
    updateItem: updateChecklistItem,
    toggleItem: toggleChecklistItem,
    deleteItem: deleteChecklistItem,
    moveItem: moveChecklistItem,
    addItemForDate,
    updateItemForDate,
    toggleItemForDate,
    deleteItemForDate,
    moveItemForDate,
  } = useDailyChecklist()

  // 共用每日標題。
  const {
    dailyTitles,
    updateDailyTitle,
  } = useDailyTitles()

  // 共用工作任務。
  const {
    tasks,
    addTask,
    updateTask,
    updateTaskStatus,
    moveTask,
    deleteTask,
  } = useTasks()

  // 共用生活紀錄。
  const {
    eventRecords,
    addEventRecord,
    updateEventRecord,
    deleteEventRecord,
  } = useEventRecords()

  // Theme State
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_KEY)

    if (
      saved === 'shao-xiancao' ||
      saved === 'black-sesame' ||
      saved === 'blueberry' ||
      saved === 'mung-bean' ||
      saved === 'mulberry' ||
      saved === 'milk' ||
      saved === 'hojicha' ||
      saved === 'milk-tea' ||
      saved === 'matcha' ||
      saved === 'taro' ||
      saved === 'taiwan' ||
      saved === 'japan' ||
      saved === 'tainan' ||
      saved === 'bubble-tea' ||
      saved === 'capybara'
    ) {
      return saved
    }

    return 'taiwan'
  })

  // Font State
  const [font, setFont] = useState<Font>(() => {
    const saved = localStorage.getItem(FONT_KEY)

    if (
      saved === 'noto-sans' ||
      saved === 'noto-serif' ||
      saved === 'open-huninn' ||
      saved === 'iansui' ||
      saved === 'gensen-rounded' ||
      saved === 'jason-handwriting-1' ||
      saved === 'jason-handwriting-6' ||
      saved === 'jason-handwriting-7' ||
      saved === 'chenyu-luoyan'
    ) {
      return saved
    }

    return 'system'
  })

  // 移動導覽列項目。
  const moveNavigationItem = (
    draggedId: NavigationItem,
    targetId: NavigationItem
  ) => {
    setNavigationOrder(current => {
      const next = [...current]

      const draggedIndex = next.indexOf(draggedId)
      const targetIndex = next.indexOf(targetId)

      if (draggedIndex === -1 || targetIndex === -1) return current

      next.splice(draggedIndex, 1)
      next.splice(targetIndex, 0, draggedId)

      return next
    })
  }

  // 自動儲存主題
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  // 自動儲存字體
  useEffect(() => {
    localStorage.setItem(FONT_KEY, font)
  }, [font])

  // 自動儲存待機顏文字。
  useEffect(() => {
    localStorage.setItem(IDLE_FACE_KEY, idleFace)
  }, [idleFace])

  // 自動儲存導覽列順序。
  useEffect(() => {
    localStorage.setItem(
      NAVIGATION_ORDER_KEY,
      JSON.stringify(navigationOrder)
    )
  }, [navigationOrder])

  // useEffect：處理 React 渲染後需要執行的副作用。
  // [page]：當 page 改變時，將最新頁面儲存到 localStorage。
  useEffect(() => {
    localStorage.setItem('page', page)
  }, [page])

  // 當工作區頁籤改變時，儲存到 localStorage。
  useEffect(() => {
    localStorage.setItem('workspaceTab', workspaceTab)
  }, [workspaceTab])

  // setInterval：每秒更新目前時間。
  // []：不依賴任何狀態，元件掛載後建立計時器。
  // return：清除計時器，避免元件卸載後仍持續執行。
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  // 自動儲存日期與時間設定。
  useEffect(() => {
    localStorage.setItem(
      DATE_TIME_SETTINGS_KEY,
      JSON.stringify(dateTimeSettings)
    )
  }, [dateTimeSettings])

  // 儲存計時器隱藏設定。
  useEffect(() => {
    localStorage.setItem(HIDE_STOPWATCH_KEY, String(hideStopwatch))
  }, [hideStopwatch])

  useEffect(() => {
    localStorage.setItem(HIDE_COUNTDOWN_KEY, String(hideCountdown))
  }, [hideCountdown])

  // 將三種計時器組合成瀏覽器分頁標題。
  useEffect(() => {
    const timerParts: string[] = []

    if (timerDisplayInfo) {
      timerParts.push(timerDisplayInfo.displayTime)
    }

    if (stopwatchDisplayTime) {
      timerParts.push(stopwatchDisplayTime)
    }

    if (countdownDisplayTime) {
      timerParts.push(countdownDisplayTime)
    }

    document.title = timerParts.length > 0
      ? timerParts.join(' | ')
      : idleFace
  }, [timerDisplayInfo, stopwatchDisplayTime, countdownDisplayTime, idleFace])

  return (
    <div
      data-theme={theme}
      style={{ fontFamily: fontFamilies[font] }}
      className="min-h-screen bg-background text-text-primary"
    >
      <div className="pt-[var(--safe-area-top,0px)]">

        {/* 頂部導覽列 */}
        <nav className="flex items-center gap-4 border-b border-border px-4 py-2">
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap">
            {navigationOrder.map(item => {
              // 隱藏計時器時不顯示按鈕，但保留排序位置。
              if (item === 'stopwatch' && hideStopwatch) return null
              if (item === 'countdown' && hideCountdown) return null

              return (
                <div
                  key={item}
                  draggable
                  onDragStart={e => {
                    setDraggedItemId(item)
                    e.dataTransfer.setData('text/plain', item)
                    e.dataTransfer.effectAllowed = 'move'
                  }}
                  onDragEnd={() => {
                    setDraggedItemId(null)
                    setDragOverItemId(null)
                  }}
                  onDragOver={e => {
                    e.preventDefault()

                    if (draggedItemId && draggedItemId !== item) {
                      setDragOverItemId(item)
                    }
                  }}
                  onDragLeave={e => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setDragOverItemId(null)
                    }
                  }}
                  onDrop={e => {
                    e.preventDefault()

                    const draggedId = e.dataTransfer.getData('text/plain') as NavigationItem

                    moveNavigationItem(draggedId, item)
                    setDraggedItemId(null)
                    setDragOverItemId(null)
                  }}
                  className={`rounded-lg transition-colors ${draggedItemId === item ? 'opacity-50' : ''
                    } ${dragOverItemId === item
                      ? 'bg-surface-secondary ring-2 ring-accent'
                      : ''
                    }`}
                >
                  {item === 'pomodoro' && (
                    <GlobalTimer
                      label="🍅"
                      displayTime={timerDisplayInfo?.displayTime ?? idleFace}
                      isRunning={timerDisplayInfo?.isRunning ?? false}
                      onClick={() => setPage('pomodoro')}
                    />
                  )}

                  {item === 'workspace' && (
                    <button
                      onClick={() => setPage('workspace')}
                      title={t('navigation.workspace')}
                      className="flex items-center justify-center rounded-lg p-2 hover:bg-surface-secondary transition-colors"
                    >
                      <LayoutDashboard size={20} />
                    </button>
                  )}

                  {item === 'calendar' && (
                    <button
                      onClick={() => setPage('calendar')}
                      title={t('navigation.calendar')}
                      className="flex items-center justify-center rounded-lg p-2 transition-colors hover:bg-surface-secondary"
                    >
                      <CalendarDays size={20} />
                    </button>
                  )}

                  {item === 'stopwatch' && (
                    <button
                      onClick={() => setPage('stopwatch')}
                      title={t('navigation.stopwatch')}
                      className="flex items-center justify-center gap-1 rounded-lg px-2 py-2 transition-colors hover:bg-surface-secondary"
                    >
                      <StopwatchIcon size={20} />
                      {stopwatchDisplayTime && (
                        <span className="text-sm font-medium tabular-nums">
                          {stopwatchDisplayTime}
                        </span>
                      )}
                    </button>
                  )}

                  {item === 'countdown' && (
                    <button
                      onClick={() => setPage('countdown')}
                      title={t('navigation.countdown')}
                      className="flex items-center justify-center gap-1 rounded-lg px-2 py-2 transition-colors hover:bg-surface-secondary"
                    >
                      <Timer size={20} />
                      {countdownDisplayTime && (
                        <span
                          className={`text-sm font-medium tabular-nums ${countdownDisplayTime.startsWith('+')
                              ? 'text-success'
                              : ''
                            }`}
                        >
                          {countdownDisplayTime}
                        </span>
                      )}
                    </button>
                  )}

                  {item === 'settings' && (
                    <button
                      onClick={() => setPage('settings')}
                      title={t('navigation.settings')}
                      className="flex items-center justify-center rounded-lg p-2 transition-colors hover:bg-surface-secondary"
                    >
                      <SettingsIcon size={20} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {/* 根據全域設定顯示右上角日期時間。 */}
          {dateTimeSettings.visible && (
            <span className="ml-auto shrink-0 text-sm text-text-secondary tabular-nums">
              {formatDateTime(now.getTime(), dateTimeSettings)}
            </span>
          )}
        </nav>

        {/* 主要內容 */}
        <main className="p-6">
          {/* 三元運算子：條件 ? 成立時顯示 : 不成立時顯示 */}
          {page === 'workspace' ? (
            <div>
              {/* 每日打卡 */}
              <DailyChecklist
                items={dailyChecklistItems}
                addItem={addChecklistItem}
                updateItem={updateChecklistItem}
                toggleItem={toggleChecklistItem}
                deleteItem={deleteChecklistItem}
                moveItem={moveChecklistItem}
              />

              {/* 工作區頁籤：依 workspaceTab 決定選取樣式。 */}
              <div className="mb-6 flex gap-4 border-b border-border">
                <button
                  onClick={() => setWorkspaceTab('tasks')}
                  className={`cursor-pointer pb-2 ${workspaceTab === 'tasks'
                    ? 'border-b-2 border-accent font-bold text-text-primary'
                    : 'text-text-secondary'
                    }`}
                >
                  {t('workspaceTabs.tasks')}
                </button>

                <button
                  onClick={() => setWorkspaceTab('notes')}
                  className={`cursor-pointer pb-2 ${workspaceTab === 'notes'
                    ? 'border-b-2 border-accent font-bold text-text-primary'
                    : 'text-text-secondary'
                    }`}
                >
                  {t('workspaceTabs.notes')}
                </button>
              </div>
              {/* 根據 workspaceTab 切換工作代辦／自由便籤。 */}
              {workspaceTab === 'notes' ? (
                <FreeNotes />
              ) : (
                <KanbanBoard
                  tasks={tasks}
                  workspaceDate={workspaceDate}
                  addTask={addTask}
                  updateTask={updateTask}
                  updateTaskStatus={updateTaskStatus}
                  moveTask={moveTask}
                  deleteTask={deleteTask}
                />
              )}
            </div>
          ) : page === 'calendar' ? (
            <Calendar
              focusRecords={focusRecords}
              dailyChecklistItems={dailyChecklistItems}
              dailyChecklistDate={dailyChecklistDate}
              dailyChecklistHistory={dailyChecklistHistory}
              addChecklistItemForDate={addItemForDate}
              updateChecklistItemForDate={updateItemForDate}
              toggleChecklistItemForDate={toggleItemForDate}
              deleteChecklistItemForDate={deleteItemForDate}
              moveChecklistItemForDate={moveItemForDate}
              tasks={tasks}
              eventRecords={eventRecords}
              addEventRecord={addEventRecord}
              updateEventRecord={updateEventRecord}
              deleteEventRecord={deleteEventRecord}
              updateTask={updateTask}
              deleteTask={deleteTask}
              dailyTitles={dailyTitles}
              dateTimeSettings={dateTimeSettings}
              addFocusRecord={addFocusRecord}
              updateFocusNote={updateFocusNote}
              deleteFocusRecord={deleteFocusRecord}
              updateDailyTitle={updateDailyTitle}
            />
          ) : page === 'settings' ? (
            <Settings
              dateTimeSettings={dateTimeSettings}
              onDateTimeSettingsChange={setDateTimeSettings}
              hideStopwatch={hideStopwatch}
              hideCountdown={hideCountdown}
              // 隱藏計時器時，清除導航列時間。
              onHideStopwatchChange={hidden => {
                setHideStopwatch(hidden)

                if (hidden) {
                  setStopwatchDisplayTime(null)
                }
              }}
              onHideCountdownChange={hidden => {
                setHideCountdown(hidden)

                if (hidden) {
                  setCountdownDisplayTime(null)
                }
              }}
              theme={theme}
              onThemeChange={setTheme}
              font={font}
              onFontChange={setFont}
              idleFace={idleFace}
              onIdleFaceChange={setIdleFace}
            />
          ) : page === 'stopwatch' ? (
            null
          ) : page === 'countdown' ? (
            null
          ) : page === 'pomodoro' ? (
            null
          ) : (
            <h1 className="text-2xl font-bold">{page}</h1>
          )}

          {/* 碼表持續掛載，切換頁面時僅隱藏畫面。 */}
          {!hideStopwatch && (
            <div className={page === 'stopwatch' ? '' : 'hidden'}>
              <Stopwatch
                onDisplayTimeChange={setStopwatchDisplayTime}
              />
            </div>
          )}

          {/* 倒數計時持續掛載，切換頁面時僅隱藏畫面。 */}
          {!hideCountdown && (
            <div className={page === 'countdown' ? '' : 'hidden'}>
              <Countdown
                onDisplayTimeChange={setCountdownDisplayTime}
              />
            </div>
          )}

          {/* 番茄鐘持續掛載，切換頁面時僅隱藏畫面。 */}
          <div className={page === 'pomodoro' ? '' : 'hidden'}>
            <PomodoroTimer
              onTimerDisplayInfoChange={setTimerDisplayInfo}
              focusRecords={focusRecords}
              tasks={tasks}
              eventRecords={eventRecords}
              addEventRecord={addEventRecord}
              updateEventRecord={updateEventRecord}
              deleteEventRecord={deleteEventRecord}
              updateTask={updateTask}
              deleteTask={deleteTask}
              dailyTitles={dailyTitles}
              dateTimeSettings={dateTimeSettings}
              addFocusRecord={addFocusRecord}
              updateFocusNote={updateFocusNote}
              deleteFocusRecord={deleteFocusRecord}
              updateDailyTitle={updateDailyTitle}
            />
          </div>
        </main>
      </div>
    </div>
  )
}

// export default：讓 main.tsx 可以匯入並使用 App 元件。
export default App

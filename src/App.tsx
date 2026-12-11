
import { useEffect, useRef, useState } from 'react'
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

  const [isPageTransitionEnabled, setIsPageTransitionEnabled] = useState(false)

  const navigateToPage = (targetPage: Page) => {
    if (targetPage === page) return

    setIsPageTransitionEnabled(true)
    setPage(targetPage)
  }

  // 開始辨識頁面滑動手勢。
  const handleSwipePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (isPageTransitionEnabled) return
    // 只接受主要指標：滑鼠左鍵或單指觸控。
    if (!event.isPrimary) return
    if (event.pointerType !== 'mouse' && event.pointerType !== 'touch') return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const target = event.target

    if (!(target instanceof Element)) return

    // 排除互動元件、可拖曳項目及明確禁止頁面滑動的區域。
    if (
      target.closest(
        'button:not([data-page-swipe]), input, textarea, select, a, [contenteditable="true"], [role="button"]'
      )
    ) {
      return
    }

    // 記錄手勢起點。
    swipeStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      direction: null,
    }
    setIsSwipeGestureActive(true)
  }

  // 記錄目前手勢造成的頁面水平位移。
  const [swipeOffsetX, setSwipeOffsetX] = useState(0)
  const [isSwipeGestureActive, setIsSwipeGestureActive] = useState(false)

  // 監測目前頁面的實際高度。
  const activePageRef = useRef<HTMLElement | null>(null)
  const [activePageHeight, setActivePageHeight] = useState<number | null>(null)

  // 頁面切換或內容高度改變時，更新滑動區域高度。
  useEffect(() => {
    const element = activePageRef.current

    if (!element) return

    const updateHeight = () => {
      setActivePageHeight(element.getBoundingClientRect().height)
    }

    updateHeight()

    const observer = new ResizeObserver(updateHeight)
    observer.observe(element)

    return () => observer.disconnect()
  }, [page])

  // 辨識移動方向，並讓頁面跟隨水平手勢移動。
  const handleSwipePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const start = swipeStartRef.current

    if (!start || start.pointerId !== event.pointerId) return

    const deltaX = event.clientX - start.startX
    const deltaY = Math.abs(event.clientY - start.startY)

    // 移動距離太短時，視為一般點擊或微小位移。
    if (Math.max(Math.abs(deltaX), deltaY) < 8) return

    // 垂直移動代表一般頁面捲動，取消手勢辨識。
    if (deltaY >= Math.abs(deltaX)) {
      swipeStartRef.current = null
      setIsSwipeGestureActive(false)
      return
    }
    // 記錄這是一個水平手勢。
    if (start.direction !== 'horizontal') {
      start.direction = 'horizontal'
    }

    // 水平拖曳時，阻止瀏覽器繼續選取文字。
    if (event.cancelable) {
      event.preventDefault()
    }

    // 到達最左側時，提供橡皮筋阻力。
    if (deltaX > 0 && currentPageIndex <= 0) {
      setSwipeOffsetX(Math.min(deltaX * 0.25, 60))
      return
    }

    // 到達最右側時，提供橡皮筋阻力。
    if (deltaX < 0 && currentPageIndex >= swipePages.length - 1) {
      setSwipeOffsetX(Math.max(deltaX * 0.25, -60))
      return
    }

    // 讓頁面依照手勢距離同步移動。
    setSwipeOffsetX(deltaX)
  }

  // 結束手勢，平滑回到目前頁面。
  // 結束手勢，依照拖曳距離決定是否切換頁面。
  const handleSwipePointerEnd = (event: React.PointerEvent<HTMLElement>) => {
    const start = swipeStartRef.current

    if (!start || start.pointerId !== event.pointerId) return

    swipeStartRef.current = null
    setIsSwipeGestureActive(false)

    // 沒有成功辨識成水平手勢，不執行切頁。
    if (start.direction !== 'horizontal') return

    // 拖曳距離超過 80px 才切換頁面。
    const swipeThreshold = 80

    if (swipeOffsetX <= -swipeThreshold) {
      // 往左滑：切換下一頁。
      const nextPage = swipePages[currentPageIndex + 1]

      if (nextPage) {
        window.scrollTo(0, 0)
        navigateToPage(nextPage)
        setSwipeOffsetX(0)
        return
      }
    }

    if (swipeOffsetX >= swipeThreshold) {
      // 往右滑：切換上一頁。
      const previousPage = swipePages[currentPageIndex - 1]

      if (previousPage) {
        window.scrollTo(0, 0)
        navigateToPage(previousPage)
        setSwipeOffsetX(0)
        return
      }
    }

    // 距離不足或已經到達邊界，回到原頁。
    if (swipeOffsetX !== 0) {
      setIsPageTransitionEnabled(true)
      setSwipeOffsetX(0)
    }
  }

  // 記錄目前頁面滑動手勢的起點與方向。
  const swipeStartRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    direction: 'horizontal' | null
  } | null>(null)

  // 導覽列項目順序。
  const [navigationOrder, setNavigationOrder] =
    useState<NavigationItem[]>(getNavigationOrder)

  // 記錄導覽列容器與各項目的實際位置。
  const navigationContainerRef = useRef<HTMLDivElement | null>(null)
  const navigationItemRefs = useRef<
    Partial<Record<NavigationItem, HTMLDivElement | null>>
  >({})

  // 儲存各導覽項目的位置與寬度。
  const [navigationItemBounds, setNavigationItemBounds] = useState<
    Partial<Record<NavigationItem, { left: number; width: number }>>
  >({})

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

  // 取得實際參與頁面滑動的導覽順序。
  // 隱藏的計時器不參與頁面切換。
  const swipePages = navigationOrder.filter(item => {
    if (item === 'stopwatch' && hideStopwatch) return false
    if (item === 'countdown' && hideCountdown) return false

    return true
  })

  // 取得目前頁面在滑動順序中的位置。
  const currentPageIndex = swipePages.indexOf(page)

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

  // 計算導覽列在頁面邊界的橡皮筋位移。
  const navigationRubberBandOffsetX =
    (currentPageIndex === 0 && swipeOffsetX > 0) ||
      (currentPageIndex === swipePages.length - 1 && swipeOffsetX < 0)
      ? swipeOffsetX
      : 0

  // 計算目前主題色膠囊的位置。
  const currentBounds = navigationItemBounds[page]

  let indicatorLeft = currentBounds?.left ?? 0
  let indicatorWidth = currentBounds?.width ?? 0

  // 水平滑動時，讓膠囊同步移向相鄰頁面。
  if (currentBounds && swipeOffsetX !== 0) {
    const direction = swipeOffsetX < 0 ? 1 : -1
    const targetPage = swipePages[currentPageIndex + direction]
    const targetBounds = targetPage
      ? navigationItemBounds[targetPage]
      : undefined

    if (targetBounds) {
      const progress = Math.min(
        Math.abs(swipeOffsetX) / window.innerWidth,
        1
      )

      indicatorLeft += (targetBounds.left - currentBounds.left) * progress

      indicatorWidth +=
        (targetBounds.width - currentBounds.width) * progress
    }
  }

  // 監測導覽項目的實際位置與寬度。
  useEffect(() => {
    const container = navigationContainerRef.current

    if (!container) return

    const updateBounds = () => {
      const containerRect = container.getBoundingClientRect()

      const bounds: Partial<
        Record<NavigationItem, { left: number; width: number }>
      > = {}

      navigationOrder.forEach(item => {
        const element = navigationItemRefs.current[item]

        if (!element) return

        const rect = element.getBoundingClientRect()

        bounds[item] = {
          left: rect.left - containerRect.left,
          width: rect.width,
        }
      })

      setNavigationItemBounds(bounds)
    }

    updateBounds()

    const observer = new ResizeObserver(updateBounds)

    observer.observe(container)

    Object.values(navigationItemRefs.current).forEach(element => {
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [navigationOrder, hideStopwatch, hideCountdown])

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


  // 根據指定頁面渲染一般頁面內容。
  // 計時器頁面仍由下方原本的單一實例負責渲染。
  const renderPageContent = (targetPage: Page) => {
    if (targetPage === 'workspace') {
      return (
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

          {/* 工作區頁籤 */}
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
      )
    }

    if (targetPage === 'calendar') {
      return (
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
      )
    }

    if (targetPage === 'settings') {
      return (
        <Settings
          dateTimeSettings={dateTimeSettings}
          onDateTimeSettingsChange={setDateTimeSettings}
          hideStopwatch={hideStopwatch}
          hideCountdown={hideCountdown}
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
      )
    }

    return null
  }


  // 渲染計時器頁面。
  // 每個計時器固定在自己的頁面位置，避免切換時重新掛載。
  const renderTimerPage = (targetPage: Page, isNear: boolean) => {
    if (targetPage === 'stopwatch' && !hideStopwatch) {
      return (
        <div className={isNear ? '' : 'hidden'}>
          <Stopwatch
            onDisplayTimeChange={setStopwatchDisplayTime}
          />
        </div>
      )
    }

    if (targetPage === 'countdown' && !hideCountdown) {
      return (
        <div className={isNear ? '' : 'hidden'}>
          <Countdown
            onDisplayTimeChange={setCountdownDisplayTime}
          />
        </div>
      )
    }

    if (targetPage === 'pomodoro') {
      return (
        <div className={isNear ? '' : 'hidden'}>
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
      )
    }

    return null
  }


  return (
    <div
      data-theme={theme}
      style={{ fontFamily: fontFamilies[font] }}
      className="min-h-screen bg-background text-text-primary"
    >
      <div className="pt-[var(--safe-area-top,0px)]">

        {/* 頂部導覽列 */}
        <nav className="flex items-center gap-4 border-b border-border px-4 py-2">
          <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div
              ref={navigationContainerRef}
              className={`relative flex w-max flex-nowrap items-center gap-2 ${isSwipeGestureActive
                ? ''
                : 'transition-transform duration-300 ease-out'
                }`}
              style={{
                transform: `translateX(${navigationRubberBandOffsetX}px)`,
              }}
            >
              {/* 主題色選取膠囊 */}
              {currentBounds && (
                <div
                  className={`pointer-events-none absolute inset-y-0 z-0 rounded-lg bg-accent/25 ${isSwipeGestureActive && !isPageTransitionEnabled
                    ? ''
                    : 'transition-all duration-300 ease-out'
                    }`}
                  style={{
                    left: indicatorLeft,
                    width: indicatorWidth,
                  }}
                />
              )}
              {navigationOrder.map(item => {
                // 隱藏計時器時不顯示按鈕，但保留排序位置。
                if (item === 'stopwatch' && hideStopwatch) return null
                if (item === 'countdown' && hideCountdown) return null

                return (
                  <div
                    key={item}
                    ref={element => {
                      navigationItemRefs.current[item] = element
                    }}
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
                    className={`relative z-10 rounded-lg transition-colors ${page === item ? '[&>button]:text-accent' : ''
                      } ${draggedItemId === item ? 'opacity-50' : ''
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
                        isActive={page === item}
                        onClick={() => navigateToPage('pomodoro')}
                      />
                    )}

                    {item === 'workspace' && (
                      <button
                        onClick={() => navigateToPage('workspace')}
                        title={t('navigation.workspace')}
                        className={`flex items-center justify-center rounded-lg p-2 transition-colors ${page === 'workspace'
                          ? 'text-accent'
                          : 'text-text-secondary hover:bg-surface-secondary'
                          }`}
                      >
                        <LayoutDashboard size={20} />
                      </button>
                    )}

                    {item === 'calendar' && (
                      <button
                        onClick={() => navigateToPage('calendar')}
                        title={t('navigation.calendar')}
                        className="flex items-center justify-center rounded-lg p-2 transition-colors hover:bg-surface-secondary"
                      >
                        <CalendarDays size={20} />
                      </button>
                    )}

                    {item === 'stopwatch' && (
                      <button
                        onClick={() => navigateToPage('stopwatch')}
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
                        onClick={() => navigateToPage('countdown')}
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
                        onClick={() => navigateToPage('settings')}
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
          </div>

          {/* 根據全域設定顯示右上角日期時間。 */}
          {dateTimeSettings.visible && (
            <span className="ml-auto shrink-0 text-sm text-text-secondary tabular-nums">
              {formatDateTime(now.getTime(), dateTimeSettings)}
            </span>
          )}
        </nav>

        {/* 主要內容 */}
        <main
          className={`min-h-[calc(100dvh-3rem-var(--safe-area-top,0px))] p-6 touch-pan-y ${isSwipeGestureActive ? 'select-none' : ''
            }`}
          onPointerDownCapture={handleSwipePointerDown}
          onPointerMoveCapture={handleSwipePointerMove}
          onPointerUpCapture={handleSwipePointerEnd}
          onPointerCancelCapture={() => {
            swipeStartRef.current = null
            setIsSwipeGestureActive(false)
            setIsPageTransitionEnabled(true)
            setSwipeOffsetX(0)
          }}
        >
          {/* 頁面滑動軌道 */}
          <div
            className="overflow-hidden transition-[height] duration-300 ease-out"
            style={{
              height: swipeOffsetX !== 0 || isPageTransitionEnabled
                ? undefined
                : activePageHeight !== null
                  ? `${activePageHeight}px`
                  : undefined,
            }}
          >
            <div
              className={`flex items-start ${isPageTransitionEnabled
                ? 'transition-transform duration-300 ease-out'
                : ''
                }`}
              onTransitionEnd={e => {
                if (
                  e.target === e.currentTarget &&
                  e.propertyName === 'transform'
                ) {
                  setIsPageTransitionEnabled(false)
                }
              }}
              style={{
                width: `${swipePages.length * 100}%`,
                transform: `translateX(calc(-${currentPageIndex * 100 / swipePages.length}% + ${swipeOffsetX}px))`,
              }}
            >
              {swipePages.map((targetPage, index) => {
                const isNear = Math.abs(index - currentPageIndex) <= 1

                return (
                  <section
                    key={targetPage}
                    ref={targetPage === page ? activePageRef : undefined}
                    className="shrink-0 self-start"
                    style={{ width: `${100 / swipePages.length}%` }}
                  >
                    {isNear && renderPageContent(targetPage)}

                    {renderTimerPage(targetPage, isNear)}
                  </section>
                )
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

// export default：讓 main.tsx 可以匯入並使用 App 元件。
export default App

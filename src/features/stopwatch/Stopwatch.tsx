
import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type Props = {
  onDisplayTimeChange: (displayTime: string | null) => void
}

function Stopwatch({ onDisplayTimeChange }: Props) {
  const { t } = useTranslation()

  const [elapsedMs, setElapsedMs] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [now, setNow] = useState(0)

  // 運行中時，定期更新畫面；時間以 timestamp 計算，避免累積誤差。
  useEffect(() => {
    if (startTime === null) return

    const timer = window.setInterval(() => {
      setNow(Date.now())
    }, 10)

    return () => window.clearInterval(timer)
  }, [startTime])

  const currentElapsed = startTime !== null
    ? elapsedMs + now - startTime
    : elapsedMs


  const totalCentiseconds = Math.floor(currentElapsed / 10)
  const hours = Math.floor(totalCentiseconds / 360000)
  const minutes = Math.floor(totalCentiseconds / 6000)
  const seconds = Math.floor((totalCentiseconds % 6000) / 100)
  const centiseconds = totalCentiseconds % 100

  const displayMainTime = hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  // 回報碼表時間給 App，供導覽列顯示。
  useEffect(() => {
    if (startTime === null) {
      onDisplayTimeChange(null)
      return
    }

    const displayMinutes = Math.floor(currentElapsed / 60000)
    const displaySeconds = Math.floor((currentElapsed % 60000) / 1000)

    const navDisplayTime = displayMinutes >= 60
      ? `${String(Math.floor(displayMinutes / 60)).padStart(2, '0')}:${String(displayMinutes % 60).padStart(2, '0')}:${String(displaySeconds).padStart(2, '0')}`
      : `${String(displayMinutes).padStart(2, '0')}:${String(displaySeconds).padStart(2, '0')}`

    onDisplayTimeChange(navDisplayTime)
  }, [startTime, currentElapsed, onDisplayTimeChange])

  const handleStartPause = () => {
    if (startTime !== null) {
      setElapsedMs(elapsedMs + Date.now() - startTime)
      setStartTime(null)
    } else {
      setNow(Date.now())
      setStartTime(Date.now())
    }
  }

  const handleReset = () => {
    setElapsedMs(0)
    setStartTime(null)
    setNow(Date.now())
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="relative mb-8 flex h-28 items-center justify-center">
        <div className="flex items-baseline justify-center tabular-nums tracking-tight text-text-primary">
          <span className="text-7xl font-bold">
            {displayMainTime}
          </span>
          <span className="ml-1 text-3xl font-semibold text-text-secondary">
            .{String(centiseconds).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* 操作按鈕 */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={handleReset}
          aria-label={t('stopwatch.reset')}
          title={t('stopwatch.reset')}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
        >
          <RotateCcw size={22} />
        </button>

        <button
          onClick={handleStartPause}
          className="h-11 w-28 cursor-pointer rounded-lg bg-primary text-background hover:opacity-80"
        >
          {startTime !== null
            ? t('stopwatch.pause')
            : elapsedMs > 0
              ? t('stopwatch.resume')
              : t('stopwatch.start')}
        </button>

        {/* 佔位 */}
        <div className="h-11 w-11" />
      </div>
    </div>
  )
}

export default Stopwatch

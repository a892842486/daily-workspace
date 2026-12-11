
type Props = {
    label: string
    displayTime: string
    isRunning: boolean
    isActive: boolean
    onClick: () => void
}

// 顯示全域計時器資訊。
export default function GlobalTimer({
    label,
    displayTime,
    isRunning,
    isActive,
    onClick,
}: Props) {
    return (
        <button
            type="button"
            onClick={onClick}
            title="番茄鐘"
            className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm tabular-nums hover:bg-surface-secondary"
        >
            <span>{label}</span>

            {/* 根據計時器狀態顯示文字顏色。 */}
            <span className={`min-w-[2ch] text-center font-medium ${isActive
                    ? 'text-accent'
                    : displayTime.startsWith('+') || isRunning
                        ? 'text-text-primary'
                        : 'text-text-secondary'
                }`}>
                {displayTime}
            </span>
        </button>

    )
}

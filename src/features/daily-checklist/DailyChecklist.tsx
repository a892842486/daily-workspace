
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import AddButton from '../../components/AddButton'
import type { ChecklistItem } from './useDailyChecklist'

type Props = {
    items: ChecklistItem[]
    addItem: () => void
    updateItem: (id: string, title: string) => void
    toggleItem: (id: string) => void
    deleteItem: (id: string) => void
    moveItem: (draggedId: string, targetId: string) => void
}

export default function DailyChecklist({
    items,
    addItem,
    updateItem,
    toggleItem,
    deleteItem,
    moveItem,
}: Props) {
    const { t } = useTranslation()
    const [isChecklistOpen, setIsChecklistOpen] = useState(false)

    // 記錄目前正在拖曳的項目。
    const [draggedItemId, setDraggedItemId] = useState<string | null>(null)

    // 記錄拖曳經過的目標項目，用於顯示藍色提示。
    const [dragOverItemId, setDragOverItemId] = useState<string | null>(null)

    const handleDeleteItem = (id: string) => {
        if (!window.confirm(t('dailyChecklist.deleteConfirm'))) return

        deleteItem(id)
    }

    const completedCount = items.filter(item => item.checked).length

    return (
        <section
            className="mb-6 rounded-lg border border-border"
        >
            <button
                onClick={() => setIsChecklistOpen(!isChecklistOpen)}
                aria-expanded={isChecklistOpen}
                className="flex w-full cursor-pointer items-center justify-between p-4 text-left"
            >
                <span className="font-medium">
                    {t('dailyChecklist.title')} {completedCount} / {items.length}
                </span>
                <span>{isChecklistOpen ? '⌃' : '⌄'}</span>
            </button>

            {isChecklistOpen && (
                <div className="border-t border-border p-4">
                    <AddButton onClick={addItem}>+ {t('dailyChecklist.add')}</AddButton>

                    <div className="space-y-3">
                        {items.map(item => (
                            <div
                                key={item.id}
                                draggable
                                onDragStart={e => {
                                    setDraggedItemId(item.id)
                                    e.dataTransfer.setData('text/plain', item.id)
                                    e.dataTransfer.effectAllowed = 'move'
                                }}
                                onDragEnd={() => {
                                    setDraggedItemId(null)
                                    setDragOverItemId(null)
                                }}
                                onDragOver={e => {
                                    e.preventDefault()

                                    if (draggedItemId && draggedItemId !== item.id) {
                                        setDragOverItemId(item.id)
                                    }
                                }}
                                onDragLeave={e => {
                                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                                        setDragOverItemId(null)
                                    }
                                }}
                                onDrop={e => {
                                    e.preventDefault()

                                    const draggedId = e.dataTransfer.getData('text/plain')
                                    moveItem(draggedId, item.id)
                                    setDraggedItemId(null)
                                    setDragOverItemId(null)
                                }}
                                className={`flex items-center gap-3 rounded ${draggedItemId === item.id ? 'opacity-50' : ''
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={item.checked}
                                    onChange={() => toggleItem(item.id)}
                                    className="h-4 w-4 cursor-pointer accent-primary"
                                />

                                <div
                                    className={`flex min-w-0 flex-1 items-center gap-3 rounded border px-3 transition-colors ${dragOverItemId === item.id
                                        ? 'border-accent bg-surface-secondary'
                                        : 'border-border bg-surface focus-within:border-accent'
                                        }`}
                                >
                                    <input
                                        type="text"
                                        value={item.title}
                                        onChange={e => updateItem(item.id, e.target.value)}
                                        placeholder=""
                                        className={`min-w-0 flex-1 bg-transparent py-2 outline-none ${item.checked ? 'text-text-secondary line-through' : ''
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
                                        onClick={() => handleDeleteItem(item.id)}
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
    )
}

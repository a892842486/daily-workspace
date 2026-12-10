
import { useEffect, useState } from 'react'
import { getWorkspaceDate } from '../../utils/getWorkspaceDate'

export type ChecklistItem = {
    id: string
    title: string
    checked: boolean
}

export type ChecklistHistory = Record<string, ChecklistItem[]>

type ChecklistData = {
    items: ChecklistItem[]
    date: string
    history: ChecklistHistory
}

export function useDailyChecklist() {
    // 讀取今日清單與歷史快照。
    const [data, setData] = useState<ChecklistData>(() => {
        const savedItems = localStorage.getItem('dailyChecklistItems')
        const savedDate = localStorage.getItem('dailyChecklistDate')
        const savedHistory = localStorage.getItem('dailyChecklistHistory')
        const today = getWorkspaceDate()

        const items: ChecklistItem[] = savedItems
            ? JSON.parse(savedItems)
            : []

        const history: ChecklistHistory = savedHistory
            ? JSON.parse(savedHistory)
            : {}

        // 如果上次儲存的日期不是今天，先保存舊日期快照。
        if (savedDate && savedDate !== today) {
            if (!history[savedDate]) {
                history[savedDate] = items.map(item => ({ ...item }))
            }

            return {
                items: items.map(item => ({
                    ...item,
                    checked: false,
                })),
                date: today,
                history,
            }
        }

        return {
            items,
            date: today,
            history,
        }
    })

    const { items, date, history } = data

    // 自動儲存今日清單、日期與歷史快照。
    useEffect(() => {
        localStorage.setItem(
            'dailyChecklistItems',
            JSON.stringify(items)
        )
        localStorage.setItem('dailyChecklistDate', date)
        localStorage.setItem(
            'dailyChecklistHistory',
            JSON.stringify(history)
        )
    }, [items, date, history])

    // 每次進入新的工作區日期，保存昨天快照並重置勾選。
    useEffect(() => {
        const checkReset = () => {
            const today = getWorkspaceDate()

            setData(prev => {
                if (prev.date === today) return prev

                const nextHistory = { ...prev.history }

                if (!nextHistory[prev.date]) {
                    nextHistory[prev.date] = prev.items.map(item => ({
                        ...item,
                    }))
                }

                return {
                    items: prev.items.map(item => ({
                        ...item,
                        checked: false,
                    })),
                    date: today,
                    history: nextHistory,
                }
            })
        }

        const timer = window.setInterval(checkReset, 1000)

        return () => window.clearInterval(timer)
    }, [])

    // 更新指定日期的清單。
    const updateItemsForDate = (
        targetDate: string,
        update: (prev: ChecklistItem[]) => ChecklistItem[]
    ) => {
        setData(prev => {
            if (targetDate === prev.date) {
                return {
                    ...prev,
                    items: update(prev.items),
                }
            }

            return {
                ...prev,
                history: {
                    ...prev.history,
                    [targetDate]: update(
                        prev.history[targetDate] ??
                        prev.items.map(item => ({
                            ...item,
                            checked: false,
                        }))
                    ),
                },
            }
        })
    }

    // 新增指定日期的項目。
    const addItemForDate = (targetDate: string) => {
        const newItem: ChecklistItem = {
            id: crypto.randomUUID(),
            title: '',
            checked: false,
        }

        updateItemsForDate(targetDate, prev => [...prev, newItem])
    }

    // 修改指定日期的項目名稱。
    const updateItemForDate = (
        targetDate: string,
        id: string,
        title: string
    ) => {
        updateItemsForDate(targetDate, prev =>
            prev.map(item =>
                item.id === id ? { ...item, title } : item
            )
        )
    }

    // 切換指定日期的勾選狀態。
    const toggleItemForDate = (targetDate: string, id: string) => {
        updateItemsForDate(targetDate, prev =>
            prev.map(item =>
                item.id === id
                    ? { ...item, checked: !item.checked }
                    : item
            )
        )
    }

    // 刪除指定日期的項目。
    const deleteItemForDate = (targetDate: string, id: string) => {
        updateItemsForDate(targetDate, prev =>
            prev.filter(item => item.id !== id)
        )
    }

    // 拖曳排序指定日期的項目。
    const moveItemForDate = (
        targetDate: string,
        draggedId: string,
        targetId: string
    ) => {
        if (draggedId === targetId) return

        updateItemsForDate(targetDate, prev => {
            const newItems = [...prev]

            const fromIndex = newItems.findIndex(
                item => item.id === draggedId
            )
            const targetIndex = newItems.findIndex(
                item => item.id === targetId
            )

            if (fromIndex === -1 || targetIndex === -1) return prev

            const [movedItem] = newItems.splice(fromIndex, 1)
            newItems.splice(targetIndex, 0, movedItem)

            return newItems
        })
    }

    // 以下是工作區今日清單使用的操作函式。
    const addItem = () => addItemForDate(date)

    const updateItem = (id: string, title: string) => {
        updateItemForDate(date, id, title)
    }

    const toggleItem = (id: string) => {
        toggleItemForDate(date, id)
    }

    const deleteItem = (id: string) => {
        deleteItemForDate(date, id)
    }

    const moveItem = (draggedId: string, targetId: string) => {
        moveItemForDate(date, draggedId, targetId)
    }

    return {
        items,
        date,
        history,

        // 工作區今日清單使用。
        addItem,
        updateItem,
        toggleItem,
        deleteItem,
        moveItem,

        // Calendar 指定日期使用。
        addItemForDate,
        updateItemForDate,
        toggleItemForDate,
        deleteItemForDate,
        moveItemForDate,
    }
}

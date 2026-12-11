
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
    Download,
    Upload,
    Trash2,
    CheckCircle2,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
    exportBackup,
    validateBackup,
    importBackup,
    clearAllData,
} from './backup'

type ImportMode = 'merge' | 'replace'

export default function DataManagement() {
    const { t } = useTranslation()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [validation, setValidation] = useState<
        ReturnType<typeof validateBackup> | null
    >(null)
    const [fileName, setFileName] = useState('')
    const [importMode, setImportMode] = useState<ImportMode>('merge')

    const [showClearDialog, setShowClearDialog] = useState(false)
    const [deleteConfirmation, setDeleteConfirmation] = useState('')
    const [clearSuccess, setClearSuccess] = useState(false)
    const [importSuccess, setImportSuccess] = useState(false)
    const [clearError, setClearError] = useState(false)

    const handleExport = () => {
        const backup = exportBackup()
        const json = JSON.stringify(backup, null, 2)
        const blob = new Blob([json], {
            type: 'application/json',
        })

        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        const date = new Date().toISOString().slice(0, 10)

        link.href = url
        link.download = `daily-workspace-backup-${date}.json`

        document.body.appendChild(link)
        link.click()
        link.remove()

        URL.revokeObjectURL(url)
    }

    const handleFileChange = async (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0]

        if (!file) return

        try {
            const content = await file.text()
            const input: unknown = JSON.parse(content)
            const result = validateBackup(input)

            if (!result.valid) {
                window.alert(
                    result.errors.length > 0
                        ? result.errors.join('\n')
                        : t('dataManagement.validationFailed'),
                )
                return
            }

            setFileName(file.name)
            setValidation(result)
            setImportMode('merge')
        } catch {
            window.alert(t('dataManagement.invalidFile'))
        } finally {
            event.target.value = ''
        }
    }

    const handleImport = () => {
        if (!validation) return

        try {
            importBackup(validation.data, importMode)

            setValidation(null)
            setImportSuccess(true)

            window.setTimeout(() => {
                window.location.reload()
            }, 1000)
        } catch {
            window.alert(t('dataManagement.importFailed'))
        }
    }

    const closeImportDialog = () => {
        setValidation(null)
        setFileName('')
    }

    const closeClearDialog = () => {
        setShowClearDialog(false)
        setDeleteConfirmation('')
        setClearError(false)
    }

    const handleClear = () => {
        if (deleteConfirmation !== 'DELETE') return

        try {
            clearAllData()
            setShowClearDialog(false)
            setClearSuccess(true)

            window.setTimeout(() => {
                window.location.reload()
            }, 1800)
        } catch {
            setClearError(true)
        }
    }

    return (
        <div className="rounded-lg border border-border bg-surface p-4">
            <h2 className="mb-3 font-medium">
                {t('dataManagement.title')}
            </h2>

            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={handleExport}
                    className="flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-3 font-medium text-background transition-opacity hover:opacity-80"
                >
                    <Download size={18} />
                    {t('dataManagement.export')}
                </button>

                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-3 font-medium text-background transition-opacity hover:opacity-80"
                >
                    <Upload size={18} />
                    {t('dataManagement.import')}
                </button>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
            />

            <p className="mt-2 text-sm text-text-secondary">
                {t('dataManagement.description')}
            </p>

            <div className="mt-4 border-t border-border pt-4">
                <button
                    type="button"
                    onClick={() => setShowClearDialog(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-3 font-medium text-red-500 transition-colors hover:bg-red-500/20"
                >
                    <Trash2 size={18} />
                    {t('dataManagement.clear')}
                </button>
            </div>

            {createPortal(
                <>
                    {validation && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="import-dialog-title"
                                className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-xl"
                            >
                                <h3
                                    id="import-dialog-title"
                                    className="mb-2 font-semibold"
                                >
                                    {t('dataManagement.importTitle')}
                                </h3>

                                <p className="mb-3 text-sm text-text-secondary">
                                    {t('dataManagement.importDescription')}
                                </p>

                                <p className="mb-4 break-all text-sm text-text-secondary">
                                    {fileName}
                                </p>

                                <div className="mb-4 space-y-2 text-sm">
                                    <p>
                                        {t('dataManagement.importedKeys')}：
                                        {validation.importedKeys.length}
                                    </p>
                                    <p>
                                        {t('dataManagement.skippedKeys')}：
                                        {validation.skippedKeys.length}
                                    </p>
                                    <p>
                                        {t('dataManagement.unknownKeys')}：
                                        {validation.unknownKeys.length}
                                    </p>
                                </div>

                                <div className="mb-4 space-y-2">
                                    <button
                                        type="button"
                                        aria-pressed={importMode === 'merge'}
                                        onClick={() => setImportMode('merge')}
                                        className={`w-full rounded-lg border p-3 text-left transition-colors ${importMode === 'merge'
                                            ? 'border-accent bg-surface-secondary'
                                            : 'border-border'
                                            }`}
                                    >
                                        <span className="block font-medium">
                                            {t('dataManagement.merge')}
                                        </span>
                                        <span className="mt-1 block text-sm text-text-secondary">
                                            {t('dataManagement.mergeDescription')}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        aria-pressed={importMode === 'replace'}
                                        onClick={() => setImportMode('replace')}
                                        className={`w-full rounded-lg border p-3 text-left transition-colors ${importMode === 'replace'
                                            ? 'border-accent bg-surface-secondary'
                                            : 'border-border'
                                            }`}
                                    >
                                        <span className="block font-medium">
                                            {t('dataManagement.replace')}
                                        </span>
                                        <span className="mt-1 block text-sm text-text-secondary">
                                            {t('dataManagement.replaceDescription')}
                                        </span>
                                    </button>
                                </div>

                                {importMode === 'replace' && (
                                    <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
                                        {t('dataManagement.replaceWarning')}
                                    </p>
                                )}

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={closeImportDialog}
                                        className="flex-1 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-surface-secondary"
                                    >
                                        {t('dataManagement.cancel')}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleImport}
                                        className="flex-1 rounded-lg bg-primary px-3 py-2 font-medium text-background transition-opacity hover:opacity-80"
                                    >
                                        {t('dataManagement.confirmImport')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {showClearDialog && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="clear-dialog-title"
                                className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-xl"
                            >
                                <div className="mb-3 flex items-center gap-2 text-red-500">
                                    <Trash2 size={22} />
                                    <h3
                                        id="clear-dialog-title"
                                        className="font-semibold"
                                    >
                                        {t('dataManagement.clearTitle')}
                                    </h3>
                                </div>

                                <p className="mb-5 text-sm leading-relaxed text-text-secondary">
                                    {t('dataManagement.clearDescription')}
                                </p>

                                <label className="mb-2 block text-sm font-medium">
                                    {t('dataManagement.clearInputLabel')}
                                </label>

                                <input
                                    type="text"
                                    value={deleteConfirmation}
                                    onChange={event => {
                                        setDeleteConfirmation(event.target.value)
                                        setClearError(false)
                                    }}
                                    placeholder="DELETE"
                                    autoComplete="off"
                                    spellCheck={false}
                                    className="mb-4 w-full rounded-lg border border-border bg-background px-3 py-2 text-text-primary outline-none focus:border-red-500"
                                />

                                {clearError && (
                                    <p className="mb-4 text-sm text-red-500">
                                        {t('dataManagement.clearFailed')}
                                    </p>
                                )}

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={closeClearDialog}
                                        className="flex-1 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-surface-secondary"
                                    >
                                        {t('dataManagement.cancel')}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={deleteConfirmation !== 'DELETE'}
                                        onClick={handleClear}
                                        className="flex-1 rounded-lg bg-red-500 px-3 py-2 font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-30"
                                    >
                                        {t('dataManagement.clearConfirm')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {importSuccess && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
                            <div
                                role="status"
                                aria-live="polite"
                                className="w-full max-w-sm rounded-2xl border border-border bg-surface p-7 text-center shadow-2xl animate-in fade-in zoom-in duration-300"
                            >
                                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-success/10">
                                    <CheckCircle2
                                        size={36}
                                        className="text-success"
                                    />
                                </div>

                                <h3 className="mb-2 text-lg font-semibold">
                                    {t('dataManagement.importSuccess')}
                                </h3>

                                <p className="text-sm leading-relaxed text-text-secondary">
                                    {t('dataManagement.importSuccessDescription')}
                                </p>
                            </div>
                        </div>
                    )}

                    {clearSuccess && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
                            <div
                                role="status"
                                aria-live="polite"
                                className="w-full max-w-sm rounded-2xl border border-border bg-surface p-7 text-center shadow-2xl animate-in fade-in zoom-in duration-300"
                            >
                                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-success/10">
                                    <CheckCircle2
                                        size={36}
                                        className="text-success"
                                    />
                                </div>

                                <h3 className="mb-2 text-lg font-semibold">
                                    {t('dataManagement.clearSuccessTitle')}
                                </h3>

                                <p className="text-sm leading-relaxed text-text-secondary">
                                    {t('dataManagement.clearSuccessDescription')}
                                </p>
                            </div>
                        </div>
                    )}
                </>,
                document.body
            )}
        </div>
    )
}

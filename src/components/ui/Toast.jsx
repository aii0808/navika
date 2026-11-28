import React, { createContext, useContext, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, AlertTriangle, AlertOctagon, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Ya, Lanjutkan',
    cancelText: 'Batal',
    onConfirm: () => {},
    variant: 'danger'
  })

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5)
    setToasts((prev) => [...prev, { id, type, title, message, duration }])

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
  }, [removeToast])

  const toast = {
    success: (message, title = 'Berhasil') => addToast({ type: 'success', title, message }),
    error: (message, title = 'Gagal / Perhatian') => addToast({ type: 'error', title, message, duration: 5000 }),
    warning: (message, title = 'Peringatan') => addToast({ type: 'warning', title, message }),
    info: (message, title = 'Informasi') => addToast({ type: 'info', title, message }),
  }

  const confirm = useCallback(({ 
    title = 'Konfirmasi Tindakan', 
    message = 'Apakah Anda yakin ingin melanjutkan tindakan ini?',
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal',
    variant = 'danger',
    onConfirm
  }) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      confirmText,
      cancelText,
      variant,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }))
        if (onConfirm) await onConfirm()
      }
    })
  }, [])

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Floating Toast Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => {
            const icons = {
              success: <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />,
              error: <AlertOctagon className="w-5 h-5 text-rose-500 flex-shrink-0" />,
              warning: <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />,
              info: <Info className="w-5 h-5 text-slate-400 flex-shrink-0" />,
            }

            const borderColors = {
              success: 'border-emerald-500/50 bg-emerald-950/40 dark:bg-emerald-950/70',
              error: 'border-rose-500/50 bg-rose-950/40 dark:bg-rose-950/70',
              warning: 'border-amber-500/50 bg-amber-950/40 dark:bg-amber-950/70',
              info: 'border-slate-500/50 bg-slate-900/60 dark:bg-slate-900/80',
            }

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.9 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={`
                  pointer-events-auto p-4 rounded-2xl border-2 backdrop-blur-xl shadow-2xl flex items-start gap-3 text-slate-100 ${borderColors[t.type] || borderColors.info}
                `}
              >
                {icons[t.type] || icons.info}
                <div className="flex-1 min-w-0">
                  {t.title && (
                    <h5 className="font-extrabold text-xs uppercase tracking-wider text-white">
                      {t.title}
                    </h5>
                  )}
                  <p className="text-xs font-medium text-slate-200 mt-0.5 leading-relaxed break-words">
                    {t.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeToast(t.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Modern Confirm Modal */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
              onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 max-w-md w-full p-6 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-2xl space-y-4 text-slate-900 dark:text-white"
            >
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${confirmModal.variant === 'danger' ? 'bg-rose-500/15 text-rose-600 border border-rose-500/30' : 'bg-amber-500/15 text-amber-600 border border-amber-500/30'}`}>
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">{confirmModal.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Konfirmasi Diperlukan</p>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {confirmModal.message}
              </p>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 border border-slate-300 dark:border-slate-700 transition-colors"
                >
                  {confirmModal.cancelText}
                </button>
                <button
                  type="button"
                  onClick={confirmModal.onConfirm}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md ${
                    confirmModal.variant === 'danger'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-burgundy-600 hover:bg-burgundy-700'
                  }`}
                >
                  {confirmModal.confirmText}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

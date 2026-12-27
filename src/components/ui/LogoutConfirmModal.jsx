import React from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LogOut, ShieldAlert, X } from 'lucide-react'
import { Button } from './Button'
import { sound } from '../../utils/sound'

// Modal konfirmasi keluar dengan latar belakang blur & alert elegan
export const LogoutConfirmModal = ({ isOpen, onCancel, onConfirm, user }) => {
  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          {/* Backdrop blur penuh */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCancel}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          {/* Kartu Konfirmasi Alert */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="relative z-10 w-full max-w-md rounded-3xl emboss-4d p-6 text-center space-y-5 shadow-2xl"
          >
            <button
              type="button"
              onClick={onCancel}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Ikon Peringatan Berdenyut */}
            <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-500/15 border-2 border-rose-500/30 flex items-center justify-center relative">
              <span className="absolute inset-0 rounded-2xl bg-rose-500/20 animate-ping opacity-40" />
              <ShieldAlert className="w-8 h-8 text-rose-600 dark:text-rose-400 relative z-10" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                Konfirmasi Sesi
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Apakah Anda Ingin Keluar?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Anda akan keluar dari akun{' '}
                <strong className="text-slate-900 dark:text-white">
                  {user?.full_name || 'Pengguna'}
                </strong>
                . Pastikan transaksi dan shift kasir Anda sudah tersimpan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  sound.playNavClick()
                  onCancel()
                }}
                className="w-full font-bold"
              >
                Tidak
              </Button>
              <Button
                type="button"
                variant="danger"
                size="md"
                icon={LogOut}
                onClick={() => {
                  sound.playNavClick()
                  onConfirm()
                }}
                className="w-full font-bold"
              >
                Ya, Keluar
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}

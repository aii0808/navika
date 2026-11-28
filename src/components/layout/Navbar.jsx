import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Sun, 
  Moon, 
  LogOut, 
  Palette, 
  Menu,
  Store
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { Badge } from '../ui/Badge'
import { Modal } from '../ui/Modal'
import { NavikaLogo } from '../ui/NavikaLogo'
import { sound } from '../../utils/sound'

export const Navbar = ({ onToggleSidebar, activePage, onNavigate, isSidebarCollapsed, isSidebarOpen }) => {
  const { currentUser, tenant, logout } = useAuth()
  const { themeColor, isDarkMode, toggleDarkMode, setThemeColor, themeOptions } = useTheme()
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false)
  const [isRgbActive, setIsRgbActive] = useState(false)

  const handleBurgerClick = () => {
    sound.playNavClick()
    setIsRgbActive(true)
    setTimeout(() => setIsRgbActive(false), 1400)
    if (onToggleSidebar) onToggleSidebar()
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:bg-[#18191c] border-b-2 border-slate-300 dark:border-slate-800 px-4 sm:px-6 py-3 text-slate-900 dark:text-slate-100 transition-colors shadow-sm">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Brand & Animated RGB Burger Menu */}
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={handleBurgerClick}
              className="relative p-1 rounded-2xl flex items-center justify-center transition-all focus:outline-none"
              title={isSidebarCollapsed ? 'Perluas Sidebar' : 'Kecilkan / Minimize Sidebar'}
            >
              {/* Compact Google RGB Border Sweep (Hanya aktif bergerak melingkari saat burger diklik) */}
              <AnimatePresence>
                {isRgbActive && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute -inset-[1.5px] rounded-[13px] google-rgb-gradient animate-spin-rgb pointer-events-none"
                  />
                )}
              </AnimatePresence>

              {/* Inner Button Surface */}
              <div className="relative z-10 w-9 h-9 rounded-xl bg-white dark:bg-[#18191c] flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-sm text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-all">
                <div className="w-4 h-3.5 flex flex-col justify-between items-center">
                  <span className={`h-0.5 w-full bg-current rounded-full transition-all duration-300 ${isSidebarOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
                  <span className={`h-0.5 w-3/4 bg-current rounded-full transition-all duration-200 ${isSidebarOpen ? 'opacity-0' : 'hover:w-full'}`} />
                  <span className={`h-0.5 w-full bg-current rounded-full transition-all duration-300 ${isSidebarOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
                </div>
              </div>
            </button>
          )}

          <div 
            onClick={() => onNavigate && onNavigate(currentUser?.role === 'owner' ? 'admin-dashboard' : 'pos-terminal')}
            className="cursor-pointer"
          >
            <NavikaLogo size="sm" />
          </div>
        </div>

        {/* Right Actions: Theme Picker, Dark Mode, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Status Toko Aktif */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="capitalize">{tenant?.name || 'Toko Niaga'}</span>
          </div>

          {/* Tombol Lihat Web Toko / Katalog Online */}
          <button
            onClick={() => onNavigate && onNavigate('public-catalog')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activePage === 'public-catalog'
                ? 'bg-brand-600 text-white border-brand-500 shadow-sm'
                : 'bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-brand-500/50 hover:text-brand-600 dark:hover:text-brand-400'
            }`}
            title="Buka Halaman Web Katalog & Peta Publik Pelanggan"
          >
            <Store className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Katalog Online</span>
          </button>

          {/* Theme Palette Button */}
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-300 glass-panel hover:bg-black/5 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/10"
            title="Ganti Tema Warna Modern"
          >
            <Palette className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-300 glass-panel hover:bg-black/5 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/10"
            title={isDarkMode ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* User Profile Pill */}
          {currentUser && (
            <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-slate-200 dark:border-white/10">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {currentUser.full_name}
                </span>
                <span className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold capitalize">
                  {currentUser.role === 'owner' ? 'Pemilik Usaha' : currentUser.role === 'kasir' ? 'Kasir Toko' : 'Staf Operasional'}
                </span>
              </div>
              <Badge 
                variant={currentUser.role === 'owner' ? 'brand' : 'info'}
                size="sm"
                className="hidden sm:inline-flex capitalize font-bold"
              >
                {currentUser.role}
              </Badge>
              <button
                onClick={logout}
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Keluar / Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Theme Picker Modal */}
      <Modal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        title="Pilih Nuansa Warna Modern"
        subtitle="Palet warna profesional untuk tampilan visual aplikasi NAVIKA Anda"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setThemeColor(opt.id)
                setIsThemeModalOpen(false)
              }}
              className={`
                flex items-center gap-3 p-3.5 rounded-2xl text-left transition-all border
                ${themeColor === opt.id 
                  ? 'border-brand-500 bg-brand-500/15 font-bold' 
                  : 'border-slate-200 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'}
              `}
            >
              <span 
                className="w-7 h-7 rounded-full shadow flex-shrink-0 border-2 border-white"
                style={{ backgroundColor: opt.hex }}
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{opt.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{opt.category}</p>
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </header>
  )
}

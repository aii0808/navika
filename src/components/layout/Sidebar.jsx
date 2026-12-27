import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Clock, 
  Settings, 
  Store,
  ChevronRight,
  LogOut,
  X,
  Navigation,
  FileSpreadsheet
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { sound } from '../../utils/sound'

export const Sidebar = ({ isOpen, onClose, activePage, onNavigate, isCollapsed = false, onRequestLogout }) => {
  const { currentUser, isOwner, tenant } = useAuth()

  const navItems = isOwner ? [
    { id: 'admin-dashboard', label: 'Dashboard Ringkasan', icon: LayoutDashboard },
    { id: 'pos-terminal', label: 'Kasir POS Penjualan', icon: ShoppingCart },
    { id: 'public-catalog', label: 'Katalog Online Toko', icon: Store },
    { id: 'admin-navigation', label: 'Navigasi Peta Logistik', icon: Navigation },
    { id: 'admin-financial', label: 'Laporan Keuangan & CSV', icon: FileSpreadsheet },
    { id: 'admin-products', label: 'Produk & Inventory', icon: Package },
    { id: 'admin-shifts', label: 'Audit Rekap Shift', icon: Clock },
    { id: 'admin-settings', label: 'Pengaturan Usaha', icon: Settings },
  ] : [
    { id: 'pos-terminal', label: 'Kasir POS Penjualan', icon: ShoppingCart },
    { id: 'public-catalog', label: 'Katalog Online Toko', icon: Store },
    { id: 'admin-navigation', label: 'Peta Alamat Antar (GPS)', icon: Navigation },
    { id: 'pos-shifts', label: 'Tutup Shift / Rekap', icon: Clock },
  ]

  const handleNavClick = (id) => {
    sound.playNavClick()
    onNavigate(id)
    if (onClose) onClose()
  }

  const renderContent = (collapsed = false) => (
    <aside className={`
      ${collapsed ? 'w-20' : 'w-64'} h-full bg-white dark:bg-[#18191c] border-r-2 border-slate-300 dark:border-slate-800 flex flex-col justify-between p-3.5 text-slate-900 dark:text-slate-100 transition-all duration-300 shadow-sm select-none
    `}>
      <div className="space-y-4">
        {/* Header Toko / Brand */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} pb-3.5 border-b border-slate-200 dark:border-white/10`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div 
              className="w-10 h-10 rounded-2xl bg-brand-500/15 border border-brand-500/30 text-brand-700 dark:text-brand-300 flex items-center justify-center flex-shrink-0 shadow-sm"
              title={`${tenant?.name || 'Navika'} (${tenant?.business_category || 'F&B'} Mode)`}
            >
              <Store className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <h2 className="font-extrabold text-sm text-slate-900 dark:text-white truncate leading-tight">
                  {tenant?.name || 'Navika ERP'}
                </h2>
                <span className="text-[10px] uppercase font-black text-brand-600 dark:text-brand-400 tracking-wider">
                  {tenant?.business_category || 'F&B'} MODE
                </span>
              </div>
            )}
          </div>

          {onClose && !collapsed && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Menu Navigation Items */}
        <div className="space-y-1">
          {!collapsed && (
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 px-3 py-1">
              Menu Operasional
            </p>
          )}
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                className={`
                  relative w-full flex items-center ${collapsed ? 'justify-center px-0 py-2.5' : 'justify-between px-3 py-2.5'} rounded-2xl text-xs font-bold transition-colors
                  ${isActive 
                    ? 'text-white' 
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'}
                `}
              >
                {/* Animated Sliding Pill Highlight */}
                {isActive && (
                  <motion.div
                    layoutId="activeNavBackground"
                    className="absolute inset-0 bg-brand-600 dark:bg-brand-500 rounded-2xl -z-10 shadow-sm"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}

                <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} z-10`}>
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!collapsed && isActive && (
                  <ChevronRight className="w-3.5 h-3.5 opacity-80 z-10" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Footer Profil User & Copyright */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
        <div className={`p-2 rounded-2xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center ${collapsed ? 'justify-center' : 'gap-2.5'}`}>
          <div 
            className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-700 dark:text-brand-300 font-black text-xs flex items-center justify-center flex-shrink-0"
            title={currentUser?.full_name || 'Ari Suandi Putra'}
          >
            {currentUser?.full_name?.charAt(0) || 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                {currentUser?.full_name || 'Ari Suandi Putra'}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize truncate font-semibold">
                {currentUser?.role === 'owner' ? 'Owner / Admin' : 'Kasir Toko'}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={() => {
            if (onClose) onClose()
            if (onRequestLogout) onRequestLogout()
          }}
          title="Keluar Akun"
          className={`w-full flex items-center ${collapsed ? 'justify-center p-2' : 'justify-center gap-2 px-3 py-1.5'} rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors`}
        >
          <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
          {!collapsed && <span>Keluar Akun</span>}
        </button>

        {!collapsed && (
          <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-medium">
            &copy; Ari Suandi Putra • Navika POS
          </p>
        )}
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block h-[calc(100vh-61px)] sticky top-[61px] z-30 transition-all duration-300 flex-shrink-0">
        {renderContent(isCollapsed)}
      </div>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative z-10 w-72 h-full"
            >
              {renderContent(false)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LandingSplash } from './pages/auth/LandingSplash'
import { AuthPage } from './pages/auth/AuthPage'
import { Dashboard } from './pages/admin/Dashboard'
import { Products } from './pages/admin/Products'
import { Shifts } from './pages/admin/Shifts'
import { Settings } from './pages/admin/Settings'
import { NavigationPage } from './pages/admin/NavigationPage'
import { FinancialReport } from './pages/admin/FinancialReport'
import { PosTerminal } from './pages/pos/PosTerminal'
import { PublicCatalog } from './pages/customer/PublicCatalog'
import { Navbar } from './components/layout/Navbar'
import { Sidebar } from './components/layout/Sidebar'
import { PageWrapper } from './components/layout/PageWrapper'
import { DocumentPrinterModal } from './components/documents/DocumentPrinterModal'
import { LogoutConfirmModal } from './components/ui/LogoutConfirmModal'
import { useAuth } from './hooks/useAuth'
import { useToast } from './hooks/useToast'

export default function App() {
  const { isAuthenticated, currentUser, isOwner, logout } = useAuth()
  const { toast } = useToast()
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  
  // Public screen state: 'landing' | 'login' | 'register'
  const [publicView, setPublicView] = useState('landing')
  
  // Main app active page with localStorage persistence across browser refresh
  const [activePage, setActivePageState] = useState(() => {
    try {
      const saved = localStorage.getItem('navika_active_page')
      if (saved) return saved
    } catch (e) {}
    return isOwner ? 'admin-dashboard' : 'pos-terminal'
  })

  const setActivePage = (pageId) => {
    try {
      localStorage.setItem('navika_active_page', pageId)
    } catch (e) {}
    setActivePageState(pageId)
  }

  // Mobile sidebar open state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Desktop sidebar minimized/collapsed state with localStorage persistence
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('navika_sidebar_collapsed') === 'true'
    } catch (e) {
      return false
    }
  })

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsSidebarCollapsed(prev => {
        const next = !prev
        try {
          localStorage.setItem('navika_sidebar_collapsed', String(next))
        } catch (e) {}
        return next
      })
    } else {
      setIsSidebarOpen(prev => !prev)
    }
  }

  // Document Printer Modal State
  const [printerModal, setPrinterModal] = useState({
    isOpen: false,
    type: 'receipt', // 'receipt', 'invoice', 'delivery_order'
    data: null
  })

  // Sinkronisasi navigasi awal setelah login
  const handleLoginSuccess = (user) => {
    if (user.role === 'owner') {
      setActivePage('admin-dashboard')
    } else {
      setActivePage('pos-terminal')
    }
  }

  const openDocumentPrinter = (type, data) => {
    setPrinterModal({
      isOpen: true,
      type: type,
      data: data
    })
  }

  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false)
    toast.info('Anda telah keluar dari sesi NAVIKA.', 'Sesi Berakhir')
    logout()
  }

  // Tampilan publik: landing page, katalog, dan autentikasi
  if (!isAuthenticated) {
    if (publicView === 'catalog') {
      return (
        <PublicCatalog
          onBackToAdmin={() => setPublicView('landing')}
          onLoginClick={() => setPublicView('login')}
        />
      )
    }

    if (publicView === 'landing') {
      return (
        <LandingSplash
          onGetStarted={() => setPublicView('register')}
          onLogin={() => setPublicView('login')}
          onExploreCatalog={() => setPublicView('catalog')}
        />
      )
    }

    return (
      <AuthPage
        initialMode={publicView}
        onBackToHome={() => setPublicView('landing')}
        onLoginSuccess={handleLoginSuccess}
      />
    )
  }

  // Tampilan utama setelah login (owner & kasir)
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0d0f14] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <div className={`flex flex-col flex-1 transition-all duration-200 ${isLogoutModalOpen ? 'blur-sm brightness-75 pointer-events-none select-none' : ''}`}>
        {/* Top Navbar */}
        <Navbar
          onToggleSidebar={handleToggleSidebar}
          activePage={activePage}
          onNavigate={(pageId) => setActivePage(pageId)}
          isSidebarCollapsed={isSidebarCollapsed}
          isSidebarOpen={isSidebarOpen}
          onRequestLogout={() => setIsLogoutModalOpen(true)}
        />

        <div className="flex flex-1 w-full">
          {/* Modern Collapsible Sidebar */}
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            activePage={activePage}
            onNavigate={(pageId) => setActivePage(pageId)}
            isCollapsed={isSidebarCollapsed}
            onRequestLogout={() => setIsLogoutModalOpen(true)}
          />

          {/* Dynamic Page Content */}
          <main className="flex-1 min-w-0 overflow-x-hidden">
          <PageWrapper>
            <AnimatePresence mode="wait">
              {activePage === 'admin-dashboard' && (
                <motion.div
                  key="admin-dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Dashboard onNavigate={(pageId) => setActivePage(pageId)} />
                </motion.div>
              )}

              {activePage === 'pos-terminal' && (
                <motion.div
                  key="pos-terminal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <PosTerminal onPrintDocument={openDocumentPrinter} />
                </motion.div>
              )}

              {activePage === 'public-catalog' && (
                <motion.div
                  key="public-catalog"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <PublicCatalog 
                    onBackToAdmin={() => setActivePage(isOwner ? 'admin-dashboard' : 'pos-terminal')} 
                    onLoginClick={() => {}} 
                  />
                </motion.div>
              )}

              {activePage === 'admin-navigation' && (
                <motion.div
                  key="admin-navigation"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <NavigationPage 
                    onPrintSuratJalan={(order) => openDocumentPrinter('delivery_order', order)}
                  />
                </motion.div>
              )}

              {activePage === 'admin-financial' && (
                <motion.div
                  key="admin-financial"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <FinancialReport onPrintDocument={openDocumentPrinter} />
                </motion.div>
              )}

              {activePage === 'admin-products' && (
                <motion.div
                  key="admin-products"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Products />
                </motion.div>
              )}

              {(activePage === 'admin-shifts' || activePage === 'pos-shifts') && (
                <motion.div
                  key="admin-shifts"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Shifts />
                </motion.div>
              )}

              {activePage === 'admin-settings' && (
                <motion.div
                  key="admin-settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Settings />
                </motion.div>
              )}
            </AnimatePresence>
          </PageWrapper>
        </main>
        </div>
      </div>

      {/* Global Document Printer Modal (Surat Jalan, Kwitansi, Struk) */}
      <DocumentPrinterModal
        isOpen={printerModal.isOpen}
        onClose={() => setPrinterModal({ ...printerModal, isOpen: false })}
        documentType={printerModal.type}
        data={printerModal.data}
      />

      {/* Global Logout Confirmation Modal dengan Blur */}
      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        onCancel={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        user={currentUser}
      />
    </div>
  )
}

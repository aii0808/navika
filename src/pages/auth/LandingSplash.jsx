import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  ArrowRight, 
  ShoppingBag, 
  Layers, 
  Navigation,
  Database,
  Sun,
  Moon,
  Palette,
  MapPin,
  Truck,
  Bike
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { GlassCard } from '../../components/ui/GlassCard'
import { NavikaLogo } from '../../components/ui/NavikaLogo'
import { useTheme } from '../../hooks/useTheme'
import { Modal } from '../../components/ui/Modal'
import { sound } from '../../utils/sound'

export const LandingSplash = ({ onGetStarted, onLogin, onExploreCatalog }) => {
  const [showSplash, setShowSplash] = useState(true)
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false)
  const { themeColor, isDarkMode, toggleDarkMode, setThemeColor, themeOptions } = useTheme()

  // Durasi Splash Screen Animatif & Suara Splash
  useEffect(() => {
    // Jalankan efek suara splash
    sound.playSplashSound()

    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 2400)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col justify-between bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Animated Subtle Ambient Mesh Gradient */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div 
          className="absolute -top-32 -left-32 w-[550px] h-[550px] rounded-full blur-[160px] opacity-20 dark:opacity-25 transition-all duration-700"
          style={{ background: 'var(--brand-primary)' }}
        />
        <div 
          className="absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full blur-[180px] opacity-15 dark:opacity-20 transition-all duration-700"
          style={{ background: 'var(--brand-accent)' }}
        />
      </div>

      {/* ============================================================================== */}
      {/* SPLASH LOADING: UNSUR MAP, JALAN, MOBIL BERJALAN, MOTOR, DAN KOIN NIAGA       */}
      {/* ============================================================================== */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1, backdropFilter: 'blur(30px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(20px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white overflow-hidden"
          >
            {/* Grid Peta & Radar GPS Background */}
            <div className="absolute inset-0 opacity-15 pointer-events-none">
              <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#mapGrid)" />
              </svg>
            </div>

            {/* Kontainer Logo & Branding Navika */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.8, type: 'spring', stiffness: 260 }}
              className="flex flex-col items-center text-center p-6 z-10"
            >
              <NavikaLogo size="xl" showText={false} className="mb-4 drop-shadow-2xl" />
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white flex items-center gap-2">
                <span>NAVIKA</span>
              </h1>
              <p className="text-xs sm:text-sm text-brand-300 font-bold tracking-widest uppercase mt-1">
                Navigasi • Niaga • Karya
              </p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                Karya: Ari Suandi Putra
              </p>
            </motion.div>

            {/* Simulasi Animasi Jalan Raya, Mobil & Motor Berjalan (Logistik & Navigasi) */}
            <div className="relative w-full max-w-lg h-28 my-2 flex flex-col justify-center items-center z-10 px-4">
              {/* Jalur Aspal Jalan Raya */}
              <div className="relative w-full h-14 bg-slate-900 rounded-2xl border border-white/20 shadow-2xl overflow-hidden flex items-center">
                {/* Garis Marka Jalan Putus-Putus yang Bergerak Maju */}
                <motion.div 
                  className="absolute inset-0 flex items-center justify-between space-x-4 px-2"
                  animate={{ x: [0, -40] }}
                  transition={{ repeat: Infinity, ease: 'linear', duration: 0.6 }}
                >
                  {[...Array(16)].map((_, i) => (
                    <div key={i} className="w-8 h-1 bg-amber-400 rounded-full flex-shrink-0 opacity-80" />
                  ))}
                </motion.div>

                {/* Mobil / Van Pengiriman Berjalan */}
                <motion.div
                  className="absolute flex items-center gap-1 z-20"
                  initial={{ x: '-10%' }}
                  animate={{ x: '110%' }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                >
                  <div className="p-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg border border-white/30 flex items-center gap-1">
                    <Truck className="w-5 h-5 animate-pulse" />
                    <span className="text-[9px] font-black tracking-tighter uppercase">NAVIKA</span>
                  </div>
                  {/* Cahaya Lampu Depan Mobil */}
                  <div className="w-8 h-4 bg-yellow-200/25 blur-sm -skew-x-12" />
                </motion.div>

                {/* Sepeda Motor Kurir Berjalan Cepat */}
                <motion.div
                  className="absolute flex items-center gap-1 z-20"
                  initial={{ x: '-30%' }}
                  animate={{ x: '115%' }}
                  transition={{ repeat: Infinity, duration: 1.8, delay: 0.4, ease: 'easeInOut' }}
                >
                  <div className="p-1.5 rounded-lg bg-amber-500 text-slate-950 shadow-md font-bold flex items-center">
                    <Bike className="w-4 h-4" />
                  </div>
                </motion.div>

                {/* Pin Lokasi GPS yang Berkedip di Ujung Jalan */}
                <div className="absolute right-4 flex items-center gap-1 text-rose-500 z-10">
                  <MapPin className="w-5 h-5 animate-bounce" />
                </div>
              </div>
            </div>

            {/* Status Loading */}
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-300 font-mono z-10">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Menyiapkan Rute Navigasi & Modul Niaga...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Landing Page */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between z-10">
        <NavikaLogo size="md" />

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Palette Switcher */}
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold glass-panel hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-2"
            title="Ganti Tema Warna"
          >
            <Palette className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span className="hidden sm:inline">Tema Warna</span>
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 glass-panel hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            title={isDarkMode ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={onExploreCatalog}
            className="text-slate-700 dark:text-slate-200 font-semibold hidden sm:inline-flex"
          >
            Katalog Online
          </Button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={onLogin}
            className="text-slate-700 dark:text-slate-200"
          >
            Masuk Kasir
          </Button>

          <Button 
            variant="primary" 
            size="sm"
            onClick={onGetStarted}
          >
            Mulai Usaha
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 flex-1 flex flex-col justify-center items-center text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-3xl space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-brand-500/30 text-brand-700 dark:text-brand-300 text-xs font-semibold shadow-sm">
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>Sistem Universal Micro-ERP & POS Berbasis Navigasi + Niaga + Karya</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Navigasi Niaga & Karya <br />
            <span className="text-brand-700 dark:text-brand-400">
              Dalam Satu Kendali Pintar.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Platform kasir terintegrasi peta navigasi Leaflet multi-layer (Satelit, Street, Hybrid), 
            ekspor laporan keuangan periodik (CSV/Excel), dan cetak Surat Jalan, Kwitansi, serta Struk otomatis.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              size="lg"
              variant="primary"
              icon={ArrowRight}
              onClick={onGetStarted}
              className="w-full sm:w-auto text-sm sm:text-base px-7 py-3.5 font-bold"
            >
              Mulai Usaha Anda (Daftar)
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={onLogin}
              className="w-full sm:w-auto text-sm sm:text-base px-7 py-3.5 font-bold"
            >
              Masuk Kasir
            </Button>
            <Button
              size="lg"
              variant="outline"
              icon={ShoppingBag}
              onClick={onExploreCatalog}
              className="w-full sm:w-auto text-sm sm:text-base px-6 py-3.5 font-bold border-2 border-brand-500/40 text-brand-700 dark:text-brand-300 hover:bg-brand-500/10"
            >
              Katalog & Peta Publik
            </Button>
          </div>
        </motion.div>

        {/* 3 Fitur Pilar Utama Navika */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto mt-12 w-full text-left"
        >
          {/* Pilar 1: Navigasi */}
          <GlassCard hoverEffect className="space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center border border-emerald-500/25">
              <Navigation className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">1. NAVIGASI (Leaflet Peta Logistik)</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Peta multi-view (Satelit, Hybrid, Street) untuk titik koordinat toko, alamat antar pelanggan, rute kurir, dan kalkulator estimasi ongkos kirim.
            </p>
          </GlassCard>

          {/* Pilar 2: Niaga */}
          <GlassCard hoverEffect className="space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-500/15 text-brand-700 dark:text-brand-300 flex items-center justify-center border border-brand-500/25">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">2. NIAGA (Kasir POS & Multi-Kategori)</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Open drawer modal shift, keranjang pesanan melayang, hitung kembalian cepat, serta audit closing laci (Balance, Kurang, Lebih).
            </p>
          </GlassCard>

          {/* Pilar 3: Karya */}
          <GlassCard hoverEffect className="space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center border border-amber-500/25">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">3. KARYA (Dokumen & Laporan Ekspor)</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Cetak otomatis Surat Jalan ekspedisi, Kwitansi resmi terbilang, Struk kasir, serta ekspor pembukuan keuangan ke file CSV/Excel.
            </p>
          </GlassCard>
        </motion.div>
      </main>

      {/* Footer dengan Copyright Ari Suandi Putra */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 text-center text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-white/5 z-10 space-y-1">
        <p className="font-bold text-slate-800 dark:text-slate-200">
          © 2026 NAVIKA by Ari Suandi Putra (Navigasi • Niaga • Karya).
        </p>
        <p className="text-[11px] opacity-75">
          Universal Micro-ERP & POS System. Hak Cipta Dilindungi Undang-Undang.
        </p>
      </footer>

      {/* Theme Picker Modal */}
      <Modal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        title="Pilih Nuansa Warna Modern"
        subtitle="Pilih palet warna elegan untuk identitas visual bisnis Anda"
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
    </div>
  )
}

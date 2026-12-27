import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ShoppingBag, 
  MapPin, 
  Phone, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  MessageCircle, 
  Navigation, 
  ArrowRight,
  ExternalLink,
  Store,
  Sparkles,
  Share2,
  Truck,
  Sun,
  Moon,
  Coffee,
  Shirt,
  Wrench,
  Edit3,
  Save,
  X
} from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { NavikaLogo } from '../../components/ui/NavikaLogo'
import { CategoryIcon } from '../../components/ui/CategoryIcon'
import { SkeletonList } from '../../components/ui/Skeleton'
import { StorePinpointMap } from '../../components/navigation/StorePinpointMap'
import { getProducts, updateTenantData } from '../../services/api'
import { saveStoreToSQLite } from '../../services/sqlite'
import { BUSINESS_PRESETS } from '../../services/businessTemplates'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { useToast } from '../../hooks/useToast'
import { sound } from '../../utils/sound'
import { formatRupiah } from '../../utils/format'

export const PublicCatalog = ({ onBackToAdmin, onLoginClick }) => {
  const { tenant, isAuthenticated, updateTenant } = useAuth()
  const { isDarkMode, toggleDarkMode } = useTheme()
  const { toast } = useToast()

  // Ambil koordinat toko tersimpan bila ada
  const savedStoreLoc = (() => {
    try {
      const raw = localStorage.getItem('navika_store_location')
      return raw ? JSON.parse(raw) : null
    } catch (e) {
      return null
    }
  })()

  // State Pilihan Jenis Usaha Multi-Tenant: 'fnb' | 'retail' | 'laundry' | 'bakery' | 'service'
  const initialCategory = tenant?.business_category || 'fnb'
  const [selectedStoreKey, setSelectedStoreKey] = useState(initialCategory)

  const isCustomStore = selectedStoreKey === 'my-store' || (tenant?.name && selectedStoreKey === tenant?.business_category)
  const preset = BUSINESS_PRESETS[selectedStoreKey] || BUSINESS_PRESETS.fnb

  const activeStore = {
    name: isCustomStore ? (tenant?.name || preset.name) : preset.name,
    category: isCustomStore ? (tenant?.business_category || preset.category) : preset.category,
    categoryLabel: preset.categoryLabel,
    tagline: isCustomStore ? (tenant?.metadata?.tagline || preset.tagline) : preset.tagline,
    phone: isCustomStore ? (tenant?.metadata?.phone || preset.phone) : preset.phone,
    address: isCustomStore ? (tenant?.metadata?.address || preset.address) : preset.address,
    lat: isCustomStore ? (Number(tenant?.metadata?.lat || tenant?.lat || savedStoreLoc?.coords?.lat) || preset.lat) : preset.lat,
    lng: isCustomStore ? (Number(tenant?.metadata?.lng || tenant?.lng || savedStoreLoc?.coords?.lng) || preset.lng) : preset.lng,
    badge: preset.badge
  }

  // Modal Edit Katalog & Pinpoint Lokasi Toko
  const [isEditCatalogOpen, setIsEditCatalogOpen] = useState(false)
  const [editForm, setEditForm] = useState({
    name: '',
    tagline: '',
    phone: '',
    address: '',
    promo_banner: '',
    lat: -0.2285,
    lng: 100.6345
  })
  const [savingCatalog, setSavingCatalog] = useState(false)

  const openEditCatalogModal = () => {
    sound.playNavClick()
    setEditForm({
      name: tenant?.name || activeStore.name,
      tagline: tenant?.metadata?.tagline || activeStore.tagline,
      phone: tenant?.metadata?.phone || activeStore.phone,
      address: tenant?.metadata?.address || activeStore.address,
      promo_banner: tenant?.metadata?.promo_banner || '',
      lat: Number(tenant?.metadata?.lat || tenant?.lat || savedStoreLoc?.coords?.lat || activeStore.lat),
      lng: Number(tenant?.metadata?.lng || tenant?.lng || savedStoreLoc?.coords?.lng || activeStore.lng)
    })
    setIsEditCatalogOpen(true)
  }

  const handleSaveCatalogEdit = async (e) => {
    e.preventDefault()
    if (!editForm.name.trim()) {
      toast.warning('Nama toko wajib diisi.')
      return
    }
    const latNum = Number(editForm.lat)
    const lngNum = Number(editForm.lng)
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      toast.error('Koordinat Latitude dan Longitude tidak valid.')
      return
    }

    setSavingCatalog(true)
    try {
      const updated = {
        ...tenant,
        name: editForm.name.trim(),
        lat: latNum,
        lng: lngNum,
        metadata: {
          ...(tenant?.metadata || {}),
          tagline: editForm.tagline.trim(),
          phone: editForm.phone.trim(),
          address: editForm.address.trim(),
          promo_banner: editForm.promo_banner.trim(),
          lat: latNum,
          lng: lngNum
        },
        updated_at: new Date().toISOString()
      }

      await updateTenantData(updated)
      await saveStoreToSQLite(updated)
      updateTenant(updated)

      localStorage.setItem(
        'navika_store_location',
        JSON.stringify({
          coords: { lat: latNum, lng: lngNum },
          coverageRadius: savedStoreLoc?.coverageRadius || 5,
          updatedAt: new Date().toISOString()
        })
      )

      setSelectedStoreKey(updated.business_category || 'fnb')
      setIsEditCatalogOpen(false)
      sound.playSuccessTing()
      toast.success('Katalog & titik lokasi pinpoint toko berhasil disimpan!')
    } catch (err) {
      toast.error('Gagal menyimpan katalog: ' + err.message)
    } finally {
      setSavingCatalog(false)
    }
  }

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [cart, setCart] = useState([])
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [orderMode, setOrderMode] = useState('delivery')

  const storePhone = activeStore.phone

  // Muat Produk Berdasarkan Toko / Jenis Usaha Terpilih
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true)
      try {
        if (isCustomStore) {
          const data = await getProducts(tenant?.id)
          setProducts(data || [])
        } else {
          const presetData = (BUSINESS_PRESETS[selectedStoreKey] || BUSINESS_PRESETS.fnb).products.map(p => ({
            ...p,
            metadata: { category: p.category, sku: p.sku, unit: p.unit, icon: p.icon }
          }))
          setProducts(presetData)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setTimeout(() => setLoading(false), 300)
      }
    }
    fetchCatalog()
    setSelectedCategory('ALL')
    setCart([])
  }, [selectedStoreKey, tenant])

  // Kategori Dinamis
  const categories = ['ALL', ...new Set(products.map(p => p.metadata?.category || 'Umum'))]

  // Filter Produk
  const filteredProducts = products.filter(p => {
    const matchCat = selectedCategory === 'ALL' || (p.metadata?.category || 'Umum') === selectedCategory
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (p.metadata?.sku && p.metadata.sku.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchCat && matchSearch
  })

  // Cart Functions
  const addToCart = (product) => {
    sound.playBeep()
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
      }
      return [...prev, { ...product, qty: 1 }]
    })
    toast.success(`"${product.name}" ditambahkan ke keranjang belanja.`)
  }

  const updateCartQty = (productId, delta) => {
    sound.playNavClick()
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const newQty = item.qty + delta
          return newQty > 0 ? { ...item, qty: newQty } : null
        }
        return item
      }).filter(Boolean)
    })
  }

  const clearCart = () => {
    sound.playNavClick()
    setCart([])
  }

  const totalCartNominal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0)
  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0)

  // Checkout via WhatsApp
  const handleCheckoutWhatsApp = () => {
    if (cart.length === 0) return
    sound.playSuccessTing()

    const cleanPhone = (storePhone || '081267894321').replace(/\D/g, '').replace(/^0/, '62')
    const itemsList = cart.map((item, idx) => `${idx + 1}. ${item.qty}x ${item.name} (${formatRupiah(item.price * item.qty)})`).join('\n')
    
    let businessTag = 'PRODUK'
    if (selectedStoreKey === 'laundry') businessTag = 'LAYANAN LAUNDRY / CUCI'
    else if (selectedStoreKey === 'retail') businessTag = 'FASHION & PAKAIAN'
    else if (selectedStoreKey === 'fnb') businessTag = 'KULINER & MINUMAN'
    else if (selectedStoreKey === 'bakery') businessTag = 'ROTI & KUE'

    let msg = `*HALO ${activeStore.name ? activeStore.name.toUpperCase() : 'NAVIKA STORE'}!*\n`
    msg += `Saya ingin melakukan pemesanan via Katalog Digital Navika (${activeStore.categoryLabel || 'Online'}):\n\n`
    msg += `*RINCIAN PESANAN ${businessTag}:*\n${itemsList}\n\n`
    msg += `*TOTAL PEMBAYARAN:* ${formatRupiah(totalCartNominal)}\n`
    msg += `*MODE PESANAN:* ${orderMode === 'delivery' ? (selectedStoreKey === 'laundry' ? 'Jemput & Antar Cucian ke Rumah' : 'Kirim ke Rumah (Delivery COD)') : 'Ambil di Toko (Pickup)'}\n`
    
    if (customerName) msg += `*NAMA PEMESAN:* ${customerName}\n`
    if (orderMode === 'delivery' && customerAddress) msg += `*ALAMAT:* ${customerAddress}\n`
    if (customerNotes) msg += `*CATATAN KHUSUS:* ${customerNotes}\n`
    
    msg += `\nMohon konfirmasi ketersediaan dan proses pesanan saya. Terima kasih!`

    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
    window.open(waUrl, '_blank')
    toast.success('Membuka WhatsApp untuk mengirim rincian pesanan...')
  }

  const handleShareStore = () => {
    sound.playNavClick()
    if (navigator.share) {
      navigator.share({
        title: tenant?.name || 'Navika Store',
        text: `Kunjungi Katalog Digital & Lokasi ${tenant?.name || 'Navika'} di Payakumbuh!`,
        url: window.location.href
      }).catch(() => {})
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.info('Tautan toko berhasil disalin ke clipboard!')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f1013] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Floating Navbar Pelanggan */}
      <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#14161b]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3 transition-colors shadow-xs">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <NavikaLogo size="sm" />
            <div className="hidden sm:block">
              <span className="text-[10px] uppercase font-black tracking-wider text-brand-600 dark:text-brand-400 block leading-none">
                Storefront & Katalog
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {tenant?.name || 'Navika UMKM'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Tombol Bagikan Lokasi Toko */}
            <button
              onClick={handleShareStore}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 transition-colors"
              title="Bagikan Katalog Toko"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 transition-colors"
              title="Ganti Mode Gelap / Terang"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* Tombol Edit Katalog & Pinpoint Lokasi (Pemilik / Admin) */}
            {isAuthenticated && (
              <button
                type="button"
                onClick={openEditCatalogModal}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                title="Edit info katalog dan tentukan pinpoint lokasi toko di peta"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Katalog</span>
              </button>
            )}

            {/* Tombol Masuk Admin / Kembali */}
            {onBackToAdmin ? (
              <button
                onClick={onBackToAdmin}
                className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Kembali ke POS</span>
              </button>
            ) : onLoginClick ? (
              <button
                onClick={onLoginClick}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center gap-1.5 hover:bg-black transition-colors"
              >
                <span>Masuk Kasir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Content Showcase */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6">
        {/* Pengalih direktori multi-usaha */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-500/15 text-brand-700 dark:text-brand-300 flex items-center justify-center border border-brand-500/30 flex-shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-600 dark:text-brand-400 block leading-tight">
                Direktori Multi-Usaha NAVIKA
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Pilih Jenis Usaha untuk Melihat Katalog, Stok, dan Lokasi Toko:
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {[
              { id: 'fnb', label: 'Kuliner & Kafe', icon: Coffee },
              { id: 'retail', label: 'Butik & Fashion', icon: Shirt },
              { id: 'laundry', label: 'Jasa Laundry', icon: Sparkles },
              { id: 'bakery', label: 'Roti & Kue', icon: Store },
              { id: 'service', label: 'Bengkel & Servis', icon: Wrench },
            ].map((store) => {
              const Icon = store.icon
              const isSelected = selectedStoreKey === store.id
              return (
                <button
                  key={store.id}
                  onClick={() => {
                    sound.playNavClick()
                    setSelectedStoreKey(store.id)
                  }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border-2 ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-500 shadow-md ring-2 ring-brand-500/30'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-500/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{store.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Profil toko & kartu lokasi peta */}
        {(activeStore.promo_banner || tenant?.metadata?.promo_banner) && (
          <div className="p-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-brand-500/15 to-emerald-500/15 border-2 border-amber-500/30 flex items-center gap-3 text-xs font-bold text-amber-950 dark:text-amber-200 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping flex-shrink-0" />
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <span className="flex-1">
              {activeStore.promo_banner || tenant?.metadata?.promo_banner}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Sisi Kiri: Profil Toko & Status Buka */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white to-slate-100 dark:from-[#18191c] dark:to-[#121316] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand" size="md">
                  {activeStore.badge || 'TOKO RESMI'}
                </Badge>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Buka Hari Ini (08:00 - 22:00 WIB)
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {activeStore.name}
              </h1>

              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {activeStore.tagline}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-4 text-xs font-bold text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>{selectedStoreKey === 'laundry' ? 'Antar-Jemput Cucian' : 'Pengantaran Langsung / COD'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>WhatsApp: {activeStore.phone}</span>
              </div>
            </div>
          </div>

          {/* Sisi Kanan: Kartu Peta Lokasi Toko Fisik (Live Leaflet) */}
          <div className="lg:col-span-5 p-6 rounded-3xl emboss-4d flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-600" />
                  Lokasi Toko Fisik
                </span>
                <div className="flex items-center gap-1.5">
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={openEditCatalogModal}
                      className="px-2.5 py-1 rounded-lg bg-brand-600/15 hover:bg-brand-600/25 text-brand-700 dark:text-brand-300 border border-brand-500/30 text-[10px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Atur Pinpoint</span>
                    </button>
                  )}
                  <Badge variant="brand" size="sm">Leaflet GPS</Badge>
                </div>
              </div>

              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                Kunjungi Lokasi Toko Kami
              </h4>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeStore.address}
              </p>
            </div>

            {/* Live Leaflet Mini Map sesuai koordinat pinpoint toko */}
            <StorePinpointMap
              lat={activeStore.lat}
              lng={activeStore.lng}
              storeName={activeStore.name}
              height="148px"
              interactive={false}
            />

            {/* Tombol Petunjuk Arah Google Maps */}
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${activeStore.lat},${activeStore.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Navigation className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
              <span>Petunjuk Arah Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
          </div>
        </div>

        {/* Pencarian & filter kategori */}
        <div className="space-y-3.5 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Katalog Produk & Layanan
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Pilih menu atau produk yang Anda inginkan, masukkan ke keranjang, dan pesan via WhatsApp.
              </p>
            </div>

            {/* Input Pencarian Cepat */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Cari produk, menu, atau SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs font-semibold rounded-2xl pl-9 pr-4 py-2.5 bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 shadow-xs"
              />
            </div>
          </div>

          {/* Category Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat
              const count = cat === 'ALL' 
                ? products.length 
                : products.filter(p => (p.metadata?.category || 'Umum') === cat).length

              return (
                <button
                  key={cat}
                  onClick={() => {
                    sound.playNavClick()
                    setSelectedCategory(cat)
                  }}
                  className={`
                    px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all border-2 flex items-center gap-2
                    ${isSelected 
                      ? 'border-brand-600 dark:border-brand-400 bg-brand-600 dark:bg-brand-500 text-white shadow-sm scale-105' 
                      : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-[#18191c] text-slate-700 dark:text-slate-300 hover:border-slate-400'}
                  `}
                >
                  <span>{cat === 'ALL' ? 'Semua Produk' : cat}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid katalog produk */}
        {loading ? (
          <SkeletonList count={6} />
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 p-8 space-y-3">
            <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Tidak Ada Produk yang Ditemukan
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Coba kata kunci pencarian lain atau pilih kategori Semua Produk.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => {
              const inCartItem = cart.find(item => item.id === product.id)
              const isService = product.type === 'service'

              return (
                <div
                  key={product.id}
                  className="emboss-4d card-hover-interactive group relative rounded-3xl p-4 sm:p-5 flex flex-col justify-between space-y-4"
                >
                  {/* Top Header Card: Kategori Badge & Ikon / Foto */}
                  <div>
                    {product.metadata?.image ? (
                      <div className="relative w-full h-36 rounded-2xl overflow-hidden mb-3 border border-slate-200 dark:border-white/10 shadow-xs">
                        <img 
                          src={product.metadata.image} 
                          alt={product.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                        />
                        {product.metadata?.promo && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-rose-600 text-white font-black text-[10px] shadow-sm uppercase tracking-wider">
                            {product.metadata.promo}
                          </span>
                        )}
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-xs text-white font-mono text-[10px] font-bold">
                          {product.metadata?.sku || 'SKU'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 group-hover:scale-110 transition-transform">
                          <CategoryIcon category={product.metadata?.category} size="md" />
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {product.metadata?.promo ? (
                            <span className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 font-black text-[10px]">
                              {product.metadata.promo}
                            </span>
                          ) : (
                            <Badge variant={isService ? 'info' : 'brand'} size="sm">
                              {isService ? 'Layanan / Jasa' : 'Barang Fisik'}
                            </Badge>
                          )}
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-bold">
                            {product.metadata?.sku || 'SKU-001'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Judul Produk: Kontras Tinggi & Mudah Dibaca */}
                    <h3 className="font-black text-base text-slate-900 dark:text-white leading-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {product.name}
                    </h3>

                    {/* Deskripsi Singkat jika ada */}
                    {product.metadata?.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {product.metadata.description}
                      </p>
                    )}

                    {/* Metadata Satuan & Kategori */}
                    <div className="flex items-center gap-2 mt-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span className="px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-[11px]">
                        {product.metadata?.category || 'Umum'}
                      </span>
                      <span>•</span>
                      <span>Satuan: {product.metadata?.unit || 'Pcs'}</span>
                    </div>
                  </div>

                  {/* Bottom Card: Harga Kontras & Tombol Tambah */}
                  <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">
                        Harga:
                      </span>
                      <span className="text-base sm:text-lg font-black font-mono text-emerald-700 dark:text-emerald-400">
                        {formatRupiah(product.price)}
                      </span>
                    </div>

                    {inCartItem ? (
                      <div className="flex items-center gap-1.5 bg-black/5 dark:bg-white/5 p-1 rounded-2xl border border-slate-300 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, -1)}
                          className="w-7 h-7 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold shadow-xs hover:bg-slate-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono font-bold text-xs text-slate-900 dark:text-white">
                          {inCartItem.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          className="w-7 h-7 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold shadow-xs hover:bg-brand-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Pesan</span>
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* Keranjang belanja melayang */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed bottom-5 inset-x-4 max-w-2xl mx-auto z-40"
          >
            <div className="p-4 rounded-3xl bg-slate-900/95 dark:bg-[#18191c]/95 backdrop-blur-xl border-2 border-brand-500 text-white shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black shadow-sm">
                  {totalCartCount}
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {cart.length} Item Dipilih
                  </span>
                  <span className="text-base font-black font-mono text-emerald-400">
                    {formatRupiah(totalCartNominal)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCart}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                  title="Batalkan Pilihan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(true)}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim Pesanan via WA</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal konfirmasi pesanan WhatsApp */}
      <AnimatePresence>
        {isOrderModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
              onClick={() => setIsOrderModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 max-w-lg w-full p-6 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-2xl space-y-4 text-slate-900 dark:text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="font-black text-base">Konfirmasi Pesanan Pelanggan</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Pesanan langsung diteruskan ke WhatsApp toko</p>
                </div>
                <Badge variant="brand" size="md">
                  {formatRupiah(totalCartNominal)}
                </Badge>
              </div>

              {/* Rincian Ringkas Barang */}
              <div className="max-h-36 overflow-y-auto space-y-1.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 text-xs font-mono">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.qty}x {item.name}</span>
                    <span className="font-bold">{formatRupiah(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              {/* Mode Pesanan */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Metode Penerimaan:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderMode('delivery')}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      orderMode === 'delivery'
                        ? 'border-brand-500 bg-brand-500/15 text-brand-700 dark:text-brand-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Kirim ke Rumah (COD)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderMode('pickup')}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      orderMode === 'pickup'
                        ? 'border-brand-500 bg-brand-500/15 text-brand-700 dark:text-brand-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Ambil di Toko</span>
                  </button>
                </div>
              </div>

              {/* Form Input Pelanggan */}
              <div className="space-y-2.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Nama Pemesan:
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Ibu Rahmawati"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                {orderMode === 'delivery' && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Alamat Pengiriman (Kawasan Payakumbuh):
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Jl. Soekarno-Hatta No. 42 Dekat Batang Agam"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Catatan Pesanan (Opsional):
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Kurangi gula / pakaian dipisah bedcover"
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 border border-slate-300 dark:border-slate-700"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleCheckoutWhatsApp}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim ke WhatsApp Toko</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Edit Katalog & Pinpoint Lokasi Toko */}
      <AnimatePresence>
        {isEditCatalogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
              onClick={() => setIsEditCatalogOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 rounded-3xl emboss-4d shadow-2xl space-y-4 text-slate-900 dark:text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="font-black text-base flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-500" />
                    <span>Edit Katalog & Pinpoint Lokasi Toko</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Klik atau geser pin di peta Leaflet untuk mengunci titik lokasi toko Anda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditCatalogOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveCatalogEdit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Nama Toko
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Nomor WhatsApp Toko
                    </label>
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Tagline Katalog
                    </label>
                    <input
                      type="text"
                      value={editForm.tagline}
                      onChange={(e) => setEditForm({ ...editForm, tagline: e.target.value })}
                      className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Teks Banner Promo (Opsional)
                    </label>
                    <input
                      type="text"
                      value={editForm.promo_banner}
                      onChange={(e) => setEditForm({ ...editForm, promo_banner: e.target.value })}
                      placeholder="Contoh: Diskon 10% Hari Ini!"
                      className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Alamat Lengkap Toko
                  </label>
                  <input
                    type="text"
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="w-full text-xs font-medium rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                  />
                </div>

                {/* Peta Pinpoint Leaflet Interaktif */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-500" />
                      <span>Pinpoint Lokasi Toko (Leaflet)</span>
                    </label>
                    <span className="text-[11px] text-slate-400">Klik peta atau geser pin</span>
                  </div>

                  <StorePinpointMap
                    lat={editForm.lat}
                    lng={editForm.lng}
                    storeName={editForm.name || 'Lokasi Toko'}
                    height="250px"
                    interactive={true}
                    onChange={({ lat, lng }) => setEditForm((prev) => ({ ...prev, lat, lng }))}
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">Latitude</label>
                      <input
                        type="number"
                        step="any"
                        value={editForm.lat}
                        onChange={(e) => setEditForm({ ...editForm, lat: e.target.value })}
                        className="w-full text-xs font-mono font-bold rounded-xl p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">Longitude</label>
                      <input
                        type="number"
                        step="any"
                        value={editForm.lng}
                        onChange={(e) => setEditForm({ ...editForm, lng: e.target.value })}
                        className="w-full text-xs font-mono font-bold rounded-xl p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsEditCatalogOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 border border-slate-300 dark:border-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingCatalog}
                    className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingCatalog ? 'Menyimpan...' : 'Simpan Katalog & Pinpoint'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
        <p className="tracking-wide">
          NAVIKA — Navigasi • Niaga • Karya &copy; 2026
        </p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
          Katalog Digital Toko & Sistem Dispatch Logistik Terpadu Payakumbuh, Sumatera Barat.
        </p>
      </footer>
    </div>
  )
}

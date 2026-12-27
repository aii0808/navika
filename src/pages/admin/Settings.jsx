import React, { useState, useRef, useEffect } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { 
  Settings as SettingsIcon, 
  Store, 
  Palette, 
  Coffee, 
  Wrench, 
  Sun, 
  Moon, 
  Check, 
  Save,
  QrCode,
  Building,
  Upload,
  Trash2,
  CreditCard,
  Phone,
  MapPin,
  FileText,
  Database,
  FileDown,
  FileUp,
  RefreshCw,
  Play,
  Terminal,
  Shirt,
  Sparkles
} from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { StorePinpointMap } from '../../components/navigation/StorePinpointMap'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { useToast } from '../../hooks/useToast'
import { updateTenantData } from '../../services/api'
import { formatRupiah } from '../../utils/format'
import { 
  getSQLiteStats, 
  exportSQLiteBinaryFile, 
  exportSQLiteDump, 
  importSQLiteBinaryFile, 
  querySQLite, 
  syncLocalDataToSQLite, 
  getSqliteDB,
  saveStoreToSQLite 
} from '../../services/sqlite'

const SettingsSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, 'Nama usaha minimal 3 karakter')
    .required('Nama usaha wajib diisi'),
  tagline: Yup.string(),
  address: Yup.string(),
  phone: Yup.string(),
  receipt_footer: Yup.string(),
  business_category: Yup.string()
    .required('Pilih jenis usaha Anda'),
  bank_name: Yup.string(),
  bank_account_number: Yup.string(),
  bank_account_holder: Yup.string(),
  ewallet_name: Yup.string(),
  ewallet_number: Yup.string(),
})

export const Settings = () => {
  const { tenant, updateTenant } = useAuth()
  const { themeColor, isDarkMode, setThemeColor, setDarkMode, themeOptions } = useTheme()
  const { toast } = useToast()
  const fileInputRef = useRef(null)
  const logoInputRef = useRef(null)

  const savedPayment = (() => {
    try {
      const raw = localStorage.getItem('navika_payment_settings')
      return raw ? JSON.parse(raw) : (tenant?.metadata?.payment || {})
    } catch (e) {
      return {}
    }
  })()

  const savedLocation = (() => {
    try {
      const raw = localStorage.getItem('navika_store_location')
      return raw ? JSON.parse(raw) : null
    } catch (e) {
      return null
    }
  })()

  const [qrisImage, setQrisImage] = useState(savedPayment.qrisImage || tenant?.metadata?.payment?.qrisImage || '')
  const [storeLogo, setStoreLogo] = useState(tenant?.metadata?.logo_url || '')
  const [storeCoords, setStoreCoords] = useState({
    lat: Number(tenant?.metadata?.lat || tenant?.lat || savedLocation?.coords?.lat) || -0.2285,
    lng: Number(tenant?.metadata?.lng || tenant?.lng || savedLocation?.coords?.lng) || 100.6345
  })
  const [saveSuccess, setSaveSuccess] = useState('')
  const [saveError, setSaveError] = useState('')

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.warning('Pilih format file gambar yang valid (JPG, PNG, WEBP).')
      return
    }
    const reader = new FileReader()
    reader.onload = (uploadEvent) => {
      setStoreLogo(uploadEvent.target.result)
      toast.success('Logo toko berhasil dimuat.')
    }
    reader.readAsDataURL(file)
  }

  // SQLite Database Multi-Device State
  const [sqliteStats, setSqliteStats] = useState({
    toko: 1,
    pengguna: 2,
    produk: 6,
    transaksi: 0,
    rincian_transaksi: 0,
    laci_kasir: 0,
    pengiriman: 4
  })
  const [sqliteLoading, setSqliteLoading] = useState(false)
  const [sqliteQuery, setSqliteQuery] = useState('SELECT * FROM produk LIMIT 5')
  const [sqliteQueryResult, setSqliteQueryResult] = useState(null)
  const [sqliteQueryError, setSqliteQueryError] = useState('')
  const sqliteFileInputRef = useRef(null)

  const loadSqliteStats = async () => {
    try {
      const stats = await getSQLiteStats()
      setSqliteStats(stats)
    } catch (e) {
      console.warn('SQLite stats load error:', e)
    }
  }

  useEffect(() => {
    loadSqliteStats()
  }, [])

  const handleExportBinary = async () => {
    try {
      await exportSQLiteBinaryFile()
      toast.success('File database binary SQLite (.sqlite) berhasil diunduh untuk PC/HP.')
    } catch (e) {
      toast.error('Gagal mengunduh SQLite: ' + e.message)
    }
  }

  const handleExportDump = async () => {
    try {
      await exportSQLiteDump()
      toast.success('File cadangan script SQL (.sql) berhasil diunduh.')
    } catch (e) {
      toast.error('Gagal mengunduh SQL Dump: ' + e.message)
    }
  }

  const handleImportBinary = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSqliteLoading(true)
    try {
      await importSQLiteBinaryFile(file)
      await loadSqliteStats()
      toast.success(`Database SQLite "${file.name}" berhasil dipulihkan ke sistem!`)
    } catch (err) {
      toast.error('Gagal memulihkan database SQLite: ' + err.message)
    } finally {
      setSqliteLoading(false)
      if (sqliteFileInputRef.current) sqliteFileInputRef.current.value = ''
    }
  }

  const handleSyncToSQLite = async () => {
    setSqliteLoading(true)
    try {
      const db = await getSqliteDB()
      syncLocalDataToSQLite(db)
      await loadSqliteStats()
      toast.success('Seluruh data toko, produk, dan transaksi kasir berhasil disinkronkan ke SQLite.')
    } catch (e) {
      toast.error('Gagal sinkronisasi ke SQLite: ' + e.message)
    } finally {
      setSqliteLoading(false)
    }
  }

  const handleExecuteQuery = async (e) => {
    e.preventDefault()
    setSqliteQueryError('')
    try {
      const result = await querySQLite(sqliteQuery)
      setSqliteQueryResult(result)
      toast.info(`Query SQLite berhasil dieksekusi (${result.length} baris data).`)
    } catch (e) {
      setSqliteQueryError(e.message)
      setSqliteQueryResult(null)
    }
  }

  const formik = useFormik({
    initialValues: {
      name: tenant?.name || 'Kopi & Karya Batang Agam',
      tagline: tenant?.metadata?.tagline || 'Cita Rasa Nusantara di Tepian Batang Agam',
      address: tenant?.metadata?.address || 'Kawasan RTH Batang Agam, Payakumbuh Barat, Sumatera Barat',
      phone: tenant?.metadata?.phone || '081267894321',
      receipt_footer: tenant?.metadata?.receipt_footer || 'Terima Kasih atas Kunjungan Anda di NAVIKA Batang Agam!',
      promo_banner: tenant?.metadata?.promo_banner || '',
      business_category: tenant?.business_category || 'fnb',
      bank_name: savedPayment.bank_name || 'Bank Nagari (Sumatera Barat)',
      bank_account_number: savedPayment.bank_account_number || '2100.0210.12345',
      bank_account_holder: savedPayment.bank_account_holder || 'Ari Suandi Putra',
      ewallet_name: savedPayment.ewallet_name || 'QRIS Dinamis All Payment',
      ewallet_number: savedPayment.ewallet_number || '081267894321',
    },
    enableReinitialize: true,
    validationSchema: SettingsSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSaveSuccess('')
      setSaveError('')
      try {
        const paymentData = {
          qrisImage: qrisImage,
          bank_name: values.bank_name,
          bank_account_number: values.bank_account_number,
          bank_account_holder: values.bank_account_holder,
          ewallet_name: values.ewallet_name,
          ewallet_number: values.ewallet_number,
          updated_at: new Date().toISOString()
        }

        const updated = {
          ...tenant,
          name: values.name,
          business_category: values.business_category,
          theme_color: themeColor,
          is_dark_mode: isDarkMode,
          currency: 'IDR',
          lat: Number(storeCoords.lat) || -0.2285,
          lng: Number(storeCoords.lng) || 100.6345,
          metadata: {
            ...(tenant?.metadata || {}),
            tagline: values.tagline,
            address: values.address,
            phone: values.phone,
            receipt_footer: values.receipt_footer,
            promo_banner: values.promo_banner,
            logo_url: storeLogo,
            lat: Number(storeCoords.lat) || -0.2285,
            lng: Number(storeCoords.lng) || 100.6345,
            payment: paymentData
          },
          updated_at: new Date().toISOString()
        }

        // Simpan lokal, koordinat pinpoint & database SQLite
        localStorage.setItem('navika_payment_settings', JSON.stringify(paymentData))
        localStorage.setItem(
          'navika_store_location',
          JSON.stringify({
            coords: { lat: updated.lat, lng: updated.lng },
            coverageRadius: savedLocation?.coverageRadius || 5,
            updatedAt: new Date().toISOString()
          })
        )
        await updateTenantData(updated)
        await saveStoreToSQLite(updated)
        updateTenant(updated)

        setSaveSuccess('Pengaturan Toko & Metode Pembayaran Berhasil Disimpan ke Database SQLite!')
        toast.success('Pengaturan profil toko & metode bayar berhasil disimpan ke Database SQLite.')
        setTimeout(() => setSaveSuccess(''), 4000)
      } catch (e) {
        setSaveError('Gagal menyimpan pengaturan: ' + e.message)
        toast.error('Gagal menyimpan pengaturan: ' + e.message)
      } finally {
        setSubmitting(false)
      }
    },
  })

  // Handle Upload Gambar QRIS / Barcode
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.warning('Mohon pilih file gambar yang valid (PNG, JPG, JPEG, WEBP).', 'Format Tidak Didukung')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.warning('Ukuran file gambar maksimal 2MB agar loading cepat.', 'Ukuran Terlalu Besar')
      return
    }

    const reader = new FileReader()
    reader.onload = (uploadEvent) => {
      setQrisImage(uploadEvent.target.result)
      toast.success('Gambar QRIS / Barcode pembayaran berhasil dimuat.')
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setQrisImage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    toast.info('Gambar QRIS telah dihapus.')
  }

  const businessCategories = [
    {
      id: 'fnb',
      title: 'Makanan & Minuman (F&B / Kafe)',
      desc: 'Optimal untuk kafe, resto, warung makan, dan pesanan cepat Batang Agam.',
      icon: Coffee,
      color: 'emerald'
    },
    {
      id: 'retail',
      title: 'Toko Baju & Fashion (Retail)',
      desc: 'Optimal untuk toko pakaian, butik Pasar Ibuh, distro dengan stok barang & SKU.',
      icon: Shirt,
      color: 'burgundy'
    },
    {
      id: 'laundry',
      title: 'Jasa Laundry & Cuci Kiloan',
      desc: 'Optimal untuk cuci kiloan, dry clean, cuci sepatu, dan antar-jemput cucian.',
      icon: Sparkles,
      color: 'gold'
    },
    {
      id: 'bakery',
      title: 'Toko Roti & Kue (Bakery)',
      desc: 'Optimal untuk bolu gulung, donat, cake, pastry, dan pesanan kue kotak.',
      icon: Store,
      color: 'gold'
    },
    {
      id: 'service',
      title: 'Bengkel & Servis (Jasa Teknisi)',
      desc: 'Optimal untuk bengkel motor/mobil, servis AC, gadget, dan servis panggilan.',
      icon: Wrench,
      color: 'emerald'
    }
  ]

  const bankOptions = [
    'Bank Nagari (Sumatera Barat)',
    'Bank BCA (Bank Central Asia)',
    'Bank BRI (Bank Rakyat Indonesia)',
    'Bank Mandiri',
    'Bank BNI (Bank Negara Indonesia)',
    'Bank Syariah Indonesia (BSI)',
    'Bank CIMB Niaga',
    'Bank Permata'
  ]

  return (
    <div className="space-y-6 w-full max-w-6xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/25">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Pengaturan Usaha & Metode Pembayaran
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Konfigurasi identitas toko, barcode QRIS / E-Wallet, nomor rekening, dan database SQLite.
            </p>
          </div>
        </div>

        {saveSuccess && (
          <Badge variant="success" size="md">
            <Check className="w-3.5 h-3.5 mr-1" /> Tersimpan
          </Badge>
        )}
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {saveError && (
        <div className="p-3.5 rounded-2xl bg-rose-500/15 border-2 border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold">
          <span>{saveError}</span>
        </div>
      )}

      <form onSubmit={formik.handleSubmit} className="space-y-6">
        
        {/* Metode Pembayaran Toko */}
        <GlassCard className="p-6 space-y-5 border-2 border-brand-500/30">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <QrCode className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                <span>1. Media Bayar Toko: QRIS, E-Wallet & Rekening Bank</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Upload gambar kode QRIS dan lengkapi no rekening pemilik untuk pembayaran pelanggan di kasir.
              </p>
            </div>
            <Badge variant="brand" size="sm">Tampil di Checkout</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* SUB-KOLOM A: UPLOAD GAMBAR QRIS / E-WALLET */}
            <div className="space-y-3 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Upload Gambar Kode QRIS Toko:</span>
              </label>

              {/* Preview Gambar QRIS */}
              {qrisImage ? (
                <div className="space-y-3 text-center">
                  <div className="relative inline-block p-3 rounded-2xl bg-white border-2 border-slate-300 shadow-md">
                    <img 
                      src={qrisImage} 
                      alt="QRIS Toko" 
                      className="w-44 h-44 object-contain mx-auto rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-2 -right-2 p-1.5 rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow transition-colors"
                      title="Hapus Gambar QRIS"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    ✓ Gambar QRIS aktif & siap di-scan pelanggan
                  </p>
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:border-brand-500 cursor-pointer transition-all text-center space-y-2 select-none"
                >
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-500/10 text-brand-700 dark:text-brand-300 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Klik untuk Unggah Gambar Barcode QRIS
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Format PNG, JPG, WEBP (Maksimal 2MB)
                    </p>
                  </div>
                </div>
              )}

              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                className="hidden" 
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <Input
                  label="Penyedia E-Wallet / QRIS"
                  name="ewallet_name"
                  placeholder="QRIS / GoPay / DANA"
                  value={formik.values.ewallet_name}
                  onChange={formik.handleChange}
                />
                <Input
                  label="ID Merchant / No HP E-Wallet"
                  name="ewallet_number"
                  placeholder="0812xxxx / NMID"
                  value={formik.values.ewallet_number}
                  onChange={formik.handleChange}
                />
              </div>
            </div>

            {/* SUB-KOLOM B: INFORMASI REKENING BANK PEMILIK TOKO */}
            <div className="space-y-3 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>Nomor Rekening Bank Pemilik Toko:</span>
              </label>

              {/* Preview Kartu ATM / Rekening Toko */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg space-y-2.5 border border-slate-700">
                <div className="flex justify-between items-center text-xs opacity-75">
                  <span className="font-mono tracking-widest uppercase">KARTU REKENING TOKO</span>
                  <CreditCard className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Bank Penerima</span>
                  <span className="text-sm font-black text-amber-400 font-mono">
                    {formik.values.bank_name || 'Bank Nagari'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Nomor Rekening</span>
                  <span className="text-base font-black tracking-wider font-mono">
                    {formik.values.bank_account_number || 'Belum diisi'}
                  </span>
                </div>
                <div className="pt-1 border-t border-white/10 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Atas Nama:</span>
                  <span className="font-bold text-white uppercase">{formik.values.bank_account_holder || 'Pemilik Toko'}</span>
                </div>
              </div>

              {/* Form Input Bank */}
              <div className="space-y-2 pt-1">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Pilih Bank:
                  </label>
                  <select
                    name="bank_name"
                    value={formik.values.bank_name}
                    onChange={formik.handleChange}
                    className="w-full text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    {bankOptions.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Nomor Rekening Bank"
                  name="bank_account_number"
                  placeholder="Contoh: 2100.0210.12345"
                  value={formik.values.bank_account_number}
                  onChange={formik.handleChange}
                />

                <Input
                  label="Atas Nama Pemilik Rekening"
                  name="bank_account_holder"
                  placeholder="Nama sesuai buku rekening"
                  value={formik.values.bank_account_holder}
                  onChange={formik.handleChange}
                />
              </div>
            </div>

          </div>
        </GlassCard>

        {/* Identitas Toko & Alamat Operasional */}
        <GlassCard className="p-6 space-y-4">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Store className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              <span>2. Identitas Usaha & Alamat Toko</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Informasi yang tercetak di struk kasir, surat jalan, dan kwitansi resmi.
            </p>
          </div>

          {/* Upload Logo Toko & Foto Profil */}
          <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-black/5 dark:bg-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Logo Toko / Foto Profil Usaha
              </span>
              <span className="text-[11px] text-slate-400">Tampil di header kasir, struk & web katalog</span>
            </div>

            <div className="flex items-center gap-3">
              {storeLogo ? (
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-brand-500 flex-shrink-0 shadow-sm">
                  <img src={storeLogo} alt="Logo" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setStoreLogo('')}
                    className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-rose-600 text-white"
                    title="Hapus Logo"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/20 flex flex-col items-center justify-center text-slate-400 flex-shrink-0">
                  <Store className="w-5 h-5" />
                  <span className="text-[9px] mt-0.5 font-bold">No Logo</span>
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <input
                  type="file"
                  ref={logoInputRef}
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="store-logo-upload"
                />
                <label
                  htmlFor="store-logo-upload"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer hover:border-brand-500 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  <span>{storeLogo ? 'Ganti Logo' : 'Unggah Logo Toko'}</span>
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nama Identitas Usaha / Toko"
              name="name"
              placeholder="Contoh: Kopi Karya Batang Agam"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.name}
              touched={formik.touched.name}
              required
            />

            <Input
              label="Slogan / Tagline Usaha"
              name="tagline"
              placeholder="Contoh: Cita Rasa Batang Agam"
              value={formik.values.tagline}
              onChange={formik.handleChange}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Alamat Lengkap Toko"
              name="address"
              icon={MapPin}
              placeholder="Jl. Soekarno-Hatta, RTH Batang Agam, Payakumbuh"
              value={formik.values.address}
              onChange={formik.handleChange}
            />

            <Input
              label="Nomor Telepon / WhatsApp Toko"
              name="phone"
              icon={Phone}
              placeholder="081267894321"
              value={formik.values.phone}
              onChange={formik.handleChange}
            />
          </div>

          <Input
            label="Teks Pengumuman Promo Toko (Tampil di Web Katalog Publik)"
            name="promo_banner"
            placeholder="Contoh: Diskon 10% Semua Menu Hari Ini! Gratis Ongkir se-Payakumbuh minimal belanja Rp 50.000"
            value={formik.values.promo_banner}
            onChange={formik.handleChange}
          />

          <Input
            label="Pesan Footer Struk Kasir"
            name="receipt_footer"
            icon={FileText}
            placeholder="Terima kasih telah berbelanja di toko kami!"
            value={formik.values.receipt_footer}
            onChange={formik.handleChange}
          />

          {/* Pinpoint Lokasi Toko di Peta Leaflet */}
          <div className="pt-2 space-y-2.5 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>Pinpoint Titik Lokasi Toko (Tampil di Katalog Online)</span>
              </label>
              <span className="text-[11px] text-slate-400">Klik peta atau geser pin untuk menentukan koordinat</span>
            </div>

            <StorePinpointMap
              lat={storeCoords.lat}
              lng={storeCoords.lng}
              storeName={formik.values.name || 'Lokasi Toko'}
              height="260px"
              interactive={true}
              onChange={({ lat, lng }) => setStoreCoords({ lat, lng })}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Latitude Toko"
                name="store_lat"
                type="number"
                step="any"
                value={storeCoords.lat}
                onChange={(e) => setStoreCoords((prev) => ({ ...prev, lat: e.target.value }))}
              />
              <Input
                label="Longitude Toko"
                name="store_lng"
                type="number"
                step="any"
                value={storeCoords.lng}
                onChange={(e) => setStoreCoords((prev) => ({ ...prev, lng: e.target.value }))}
              />
            </div>
          </div>
        </GlassCard>

        {/* Kategori Bisnis & Modul Operasional */}
        <GlassCard className="p-6 space-y-4">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              3. Kategori & Modul Usaha
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Menyesuaikan tata letak kasir, kategori katalog, dan dokumen cetak.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
            {businessCategories.map((cat) => {
              const Icon = cat.icon
              const isSelected = formik.values.business_category === cat.id

              return (
                <div
                  key={cat.id}
                  onClick={() => formik.setFieldValue('business_category', cat.id)}
                  className={`
                    p-4 rounded-2xl border-2 cursor-pointer select-none transition-all flex flex-col justify-between
                    ${isSelected 
                      ? 'border-brand-500 bg-brand-500/15 font-bold shadow-sm' 
                      : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-slate-400'}
                  `}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-brand-600 text-white' : 'bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-brand-600 dark:text-brand-400" />}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{cat.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>

        {/* Tema Visual & Format Rupiah */}
        <GlassCard className="p-6 space-y-4">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              4. Tema Visual & Format Angka Rupiah
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Format ribuan dengan titik (.) dan simbol Rupiah (Rp). Contoh format: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{formatRupiah(150000)}</strong>
            </p>
          </div>

          {/* Color Palette Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2.5">
              Palet Warna Aksen Toko:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {themeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemeColor(opt.id)}
                  className={`
                    p-3.5 rounded-2xl border-2 text-center flex flex-col items-center gap-2 transition-all
                    ${themeColor === opt.id 
                      ? 'border-brand-500 bg-brand-500/20 font-bold' 
                      : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-slate-400'}
                  `}
                >
                  <span 
                    className="w-8 h-8 rounded-full border-2 border-white shadow"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">{opt.name}</span>
                    <span className="text-[10px] text-slate-500 block">{opt.category}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Dark / Light Mode Switch */}
          <div className="pt-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2.5">
              Mode Tampilan:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                className={`p-3.5 rounded-2xl border-2 flex items-center justify-center gap-2.5 transition-all ${
                  isDarkMode 
                    ? 'border-brand-500 bg-brand-500/20 text-slate-900 dark:text-white font-bold' 
                    : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <Moon className="w-4 h-4 text-brand-600 dark:text-brand-300" />
                <span className="text-xs font-bold">Dark Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setDarkMode(false)}
                className={`p-3.5 rounded-2xl border-2 flex items-center justify-center gap-2.5 transition-all ${
                  !isDarkMode 
                    ? 'border-brand-500 bg-brand-500/20 text-slate-900 dark:text-white font-bold' 
                    : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold">Light Mode</span>
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Manajemen Database SQLite */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  5. Database SQLite & Cadangan Portabel (PC / HP)
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Engine SQLite mandiri berbasis WebAssembly. Data tersimpan lokal, siap dipindahkan ke laptop kasir atau HP pelanggan/kurir.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="success" size="sm" className="font-mono">
                SQLite 3 WASM Aktif
              </Badge>
            </div>
          </div>

          {/* Tabel Baris Statistik SQLite */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Toko</span>
              <span className="text-base font-black font-mono text-slate-900 dark:text-white mt-0.5 block">{sqliteStats.toko} Baris</span>
            </div>
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Produk</span>
              <span className="text-base font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 block">{sqliteStats.produk} Baris</span>
            </div>
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Transaksi</span>
              <span className="text-base font-black font-mono text-brand-700 dark:text-brand-300 mt-0.5 block">{sqliteStats.transaksi} Baris</span>
            </div>
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Laci Kasir</span>
              <span className="text-base font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5 block">{sqliteStats.laci_kasir} Baris</span>
            </div>
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Pengiriman</span>
              <span className="text-base font-black font-mono text-amber-600 dark:text-amber-400 mt-0.5 block">{sqliteStats.pengiriman} Baris</span>
            </div>
          </div>

          {/* Tombol Ekspor & Impor SQLite */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportBinary}
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center gap-1.5 hover:bg-black dark:hover:bg-slate-100 transition-colors shadow-sm"
              title="Unduh file biner .sqlite untuk dibuka di DB Browser for SQLite atau dipindah ke HP"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh File SQLite (.sqlite)</span>
            </button>

            <button
              type="button"
              onClick={handleExportDump}
              className="px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5 hover:bg-black/10 transition-colors"
              title="Unduh script SQL standar dengan skema dan data tabel"
            >
              <FileDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Unduh Script SQL (.sql)</span>
            </button>

            <label className="px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5 hover:bg-black/10 transition-colors cursor-pointer">
              <FileUp className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>Pulihkan / Impor SQLite</span>
              <input
                ref={sqliteFileInputRef}
                type="file"
                accept=".sqlite,.db"
                onChange={handleImportBinary}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleSyncToSQLite}
              disabled={sqliteLoading}
              className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 font-bold text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 hover:bg-emerald-500/25 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${sqliteLoading ? 'animate-spin' : ''}`} />
              <span>Sinkronkan Sekarang</span>
            </button>
          </div>

          {/* Konsol Interaktif Query SQL Mini */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                <span>Konsol Pengujian Query SQLite:</span>
              </label>
              <span className="text-[11px] text-slate-400">Contoh: SELECT * FROM produk</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={sqliteQuery}
                onChange={(e) => setSqliteQuery(e.target.value)}
                placeholder="Ketik query SQL, contoh: SELECT * FROM produk LIMIT 5"
                className="flex-1 text-xs font-mono rounded-xl p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={handleExecuteQuery}
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jalankan</span>
              </button>
            </div>

            {sqliteQueryError && (
              <p className="text-xs text-rose-500 font-mono font-bold">
                Error: {sqliteQueryError}
              </p>
            )}

            {sqliteQueryResult && (
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto max-h-48">
                {sqliteQueryResult.length === 0 ? (
                  <p className="text-xs text-slate-500 font-mono">Query berhasil dieksekusi: 0 baris data dikembalikan.</p>
                ) : (
                  <table className="w-full text-left text-[11px] font-mono">
                    <thead>
                      <tr className="border-b border-slate-300 dark:border-slate-700 text-slate-500">
                        {Object.keys(sqliteQueryResult[0] || {}).map((col) => (
                          <th key={col} className="p-1.5">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {sqliteQueryResult.map((row, idx) => (
                        <tr key={idx} className="hover:bg-black/5 dark:hover:bg-white/5">
                          {Object.values(row).map((val, cIdx) => (
                            <td key={cIdx} className="p-1.5 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                              {String(val ?? '-')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </GlassCard>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="px-8 font-black shadow-google-sm"
            isLoading={formik.isSubmitting}
            icon={Save}
          >
            Simpan Seluruh Pengaturan ke Database SQLite
          </Button>
        </div>
      </form>
    </div>
  )
}

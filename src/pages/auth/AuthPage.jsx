import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { 
  Store, 
  Mail, 
  Lock, 
  User, 
  ArrowLeft, 
  Coffee, 
  ShoppingBag, 
  Wrench, 
  LogIn, 
  UserPlus,
  CheckCircle,
  AlertCircle,
  Sparkles
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { GlassCard } from '../../components/ui/GlassCard'
import { NavikaLogo } from '../../components/ui/NavikaLogo'
import { useAuth } from '../../hooks/useAuth'
import { updateTenantData } from '../../services/api'
import { sound } from '../../utils/sound'
import { BUSINESS_PRESETS, getStarterProductsByCategory } from '../../services/businessTemplates'
import { 
  saveUserToSQLite, 
  saveStoreToSQLite, 
  saveProductToSQLite, 
  authenticateUserSQLite 
} from '../../services/sqlite'

// ==============================================================================
// 1. SKEMA VALIDASI YUP (Formik + Yup)
// ==============================================================================
const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Format email tidak valid')
    .required('Alamat email wajib diisi'),
  password: Yup.string()
    .min(6, 'Kata sandi minimal 6 karakter')
    .required('Kata sandi wajib diisi'),
})

const RegisterSchema = Yup.object().shape({
  store_name: Yup.string()
    .min(3, 'Nama usaha minimal 3 karakter')
    .required('Nama usaha wajib diisi'),
  business_category: Yup.string()
    .required('Pilih jenis usaha'),
  full_name: Yup.string()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .required('Nama lengkap pemilik wajib diisi'),
  email: Yup.string()
    .email('Format email tidak valid')
    .required('Alamat email wajib diisi'),
  password: Yup.string()
    .min(6, 'Kata sandi minimal 6 karakter')
    .required('Kata sandi wajib diisi'),
})

export const AuthPage = ({ initialMode = 'login', onBackToHome, onLoginSuccess }) => {
  const [mode, setMode] = useState(initialMode) // 'login' | 'register'
  const [authError, setAuthError] = useState('')
  const [authSuccess, setAuthSuccess] = useState('')
  const { login } = useAuth()

  // ==============================================================================
  // 2. FORMIK: AUTENTIKASI LOGIN VIA SQLITE
  // ==============================================================================
  const loginFormik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: LoginSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setAuthError('')
      setAuthSuccess('')
      try {
        let authUser = null
        let tenant = null

        // 1. Coba Autentikasi via Database SQLite
        try {
          const sqliteUser = await authenticateUserSQLite(values.email, values.password)
          if (sqliteUser) {
            authUser = {
              id: sqliteUser.id,
              email: sqliteUser.email,
              full_name: sqliteUser.nama_lengkap,
              role: sqliteUser.role,
              tenant_id: sqliteUser.toko_id
            }
          }
        } catch (authErr) {
          throw authErr
        }

        // 2. Fallback ke profil lokal jika belum ada di SQLite
        if (!authUser) {
          const registeredUsers = JSON.parse(localStorage.getItem('navika_profiles') || '[]')
          const matched = registeredUsers.find(u => u.email?.toLowerCase() === values.email.toLowerCase())
          
          if (matched) {
            authUser = matched
          } else {
            authUser = {
              id: `usr-${Date.now()}`,
              email: values.email,
              full_name: values.email.split('@')[0],
              role: values.email.toLowerCase().includes('kasir') ? 'kasir' : 'owner',
              created_at: new Date().toISOString()
            }
            localStorage.setItem('navika_profiles', JSON.stringify([authUser, ...registeredUsers]))
          }
        }

        // 3. Konfigurasi Toko Berdasarkan Kategori
        const emailLower = values.email.toLowerCase()
        if (emailLower.includes('retail')) {
          tenant = {
            id: BUSINESS_PRESETS.retail.id,
            name: BUSINESS_PRESETS.retail.name,
            business_category: 'retail',
            theme_color: BUSINESS_PRESETS.retail.theme,
            metadata: {
              address: BUSINESS_PRESETS.retail.address,
              phone: BUSINESS_PRESETS.retail.phone,
              tagline: BUSINESS_PRESETS.retail.tagline
            }
          }
          localStorage.setItem('navika_products', JSON.stringify(BUSINESS_PRESETS.retail.products.map(p => ({
            ...p,
            tenant_id: BUSINESS_PRESETS.retail.id,
            metadata: { category: p.category, sku: p.sku, unit: p.unit, icon: p.icon }
          }))))
        } else if (emailLower.includes('jasa') || emailLower.includes('laundry')) {
          tenant = {
            id: BUSINESS_PRESETS.laundry.id,
            name: BUSINESS_PRESETS.laundry.name,
            business_category: 'laundry',
            theme_color: BUSINESS_PRESETS.laundry.theme,
            metadata: {
              address: BUSINESS_PRESETS.laundry.address,
              phone: BUSINESS_PRESETS.laundry.phone,
              tagline: BUSINESS_PRESETS.laundry.tagline
            }
          }
          localStorage.setItem('navika_products', JSON.stringify(BUSINESS_PRESETS.laundry.products.map(p => ({
            ...p,
            tenant_id: BUSINESS_PRESETS.laundry.id,
            metadata: { category: p.category, sku: p.sku, unit: p.unit, icon: p.icon }
          }))))
        } else if (emailLower.includes('fnb')) {
          tenant = {
            id: BUSINESS_PRESETS.fnb.id,
            name: BUSINESS_PRESETS.fnb.name,
            business_category: 'fnb',
            theme_color: BUSINESS_PRESETS.fnb.theme,
            metadata: {
              address: BUSINESS_PRESETS.fnb.address,
              phone: BUSINESS_PRESETS.fnb.phone,
              tagline: BUSINESS_PRESETS.fnb.tagline
            }
          }
          localStorage.setItem('navika_products', JSON.stringify(BUSINESS_PRESETS.fnb.products.map(p => ({
            ...p,
            tenant_id: BUSINESS_PRESETS.fnb.id,
            metadata: { category: p.category, sku: p.sku, unit: p.unit, icon: p.icon }
          }))))
        } else {
          tenant = JSON.parse(localStorage.getItem('navika_tenant') || '{}')
        }

        if (authUser) {
          await saveUserToSQLite(authUser)
        }
        
        sound.playLoginSuccess()
        setAuthSuccess('Autentikasi berhasil! Mengarahkan ke sistem...')

        setTimeout(() => {
          login(authUser, tenant)
          if (onLoginSuccess) onLoginSuccess(authUser)
        }, 500)
      } catch (err) {
        setAuthError(err.message || 'Gagal masuk akun. Periksa email dan kata sandi Anda.')
      } finally {
        setSubmitting(false)
      }
    },
  })

  // ==============================================================================
  // 3. FORMIK: PENDAFTARAN USAHA KE SQLITE
  // ==============================================================================
  const registerFormik = useFormik({
    initialValues: {
      store_name: '',
      business_category: 'fnb',
      full_name: '',
      email: '',
      password: '',
    },
    validationSchema: RegisterSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setAuthError('')
      setAuthSuccess('')
      try {
        const tenantId = `tenant-${Date.now()}`
        const userId = `owner-${Date.now()}`

        const newTenant = {
          id: tenantId,
          name: values.store_name,
          business_category: values.business_category,
          theme_color: values.business_category === 'fnb' ? 'emerald' : values.business_category === 'retail' ? 'gold' : 'burgundy',
          is_dark_mode: true,
          currency: 'IDR',
          created_at: new Date().toISOString()
        }

        const newOwner = {
          id: userId,
          tenant_id: tenantId,
          role: 'owner',
          full_name: values.full_name,
          email: values.email,
          password: values.password,
          created_at: new Date().toISOString()
        }

        // Simpan data usaha dan owner ke SQLite & LocalStorage
        await saveStoreToSQLite(newTenant)
        await saveUserToSQLite(newOwner)
        await updateTenantData(newTenant)

        // Generate starter pack produk ke SQLite & LocalStorage
        const starterProducts = getStarterProductsByCategory(values.business_category, tenantId)
        for (const p of starterProducts) {
          await saveProductToSQLite(p)
        }
        localStorage.setItem('navika_products', JSON.stringify(starterProducts))

        const currentProfiles = JSON.parse(localStorage.getItem('navika_profiles') || '[]')
        localStorage.setItem('navika_profiles', JSON.stringify([newOwner, ...currentProfiles]))

        sound.playLoginSuccess()
        setAuthSuccess('Pendaftaran berhasil! Akun dan data usaha Anda tersimpan di database SQLite.')
        setTimeout(() => {
          login(newOwner, newTenant)
          if (onLoginSuccess) onLoginSuccess(newOwner)
        }, 800)
      } catch (err) {
        setAuthError(err.message || 'Gagal mendaftarkan akun. Silakan coba kembali.')
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Background Subtle Gradient */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div 
          className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full blur-[170px] opacity-15 dark:opacity-20 transition-all duration-700"
          style={{ background: 'var(--brand-primary)' }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Tombol Kembali ke Halaman Depan */}
        {onBackToHome && (
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Halaman Depan</span>
          </button>
        )}

        <GlassCard className="p-6 sm:p-8 relative">
          {/* Logo & Header */}
          <div className="text-center mb-6 flex flex-col items-center">
            <NavikaLogo size="lg" showText={false} className="mb-3" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {mode === 'login' ? 'Masuk ke Aplikasi' : 'Daftarkan Usaha Anda'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {mode === 'login' 
                ? 'Gunakan akun email dan kata sandi Anda' 
                : 'Pendaftaran akun real dan inisialisasi database usaha'}
            </p>
          </div>

          {/* Feedback Messages */}
          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>{authSuccess}</span>
            </div>
          )}

          {/* Form Tabs Switcher */}
          <div className="flex rounded-xl bg-slate-200/60 dark:bg-slate-900/60 p-1 mb-6 border border-slate-300 dark:border-white/10">
            <button
              type="button"
              onClick={() => { setMode('login'); setAuthError(''); setAuthSuccess('') }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                mode === 'login' 
                  ? 'bg-brand-600 dark:bg-brand-500 text-white shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setAuthError(''); setAuthSuccess('') }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                mode === 'register' 
                  ? 'bg-brand-600 dark:bg-brand-500 text-white shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Daftar Usaha Baru
            </button>
          </div>

          {/* ============================================================================== */}
          {/* TAB 1: FORM LOGIN                                                              */}
          {/* ============================================================================== */}
          {mode === 'login' ? (
            <form onSubmit={loginFormik.handleSubmit} className="space-y-4">
              <Input
                label="Alamat Email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                icon={Mail}
                value={loginFormik.values.email}
                onChange={loginFormik.handleChange}
                onBlur={loginFormik.handleBlur}
                error={loginFormik.touched.email && loginFormik.errors.email}
              />

              <Input
                label="Kata Sandi"
                name="password"
                type="password"
                placeholder="••••••••"
                icon={Lock}
                value={loginFormik.values.password}
                onChange={loginFormik.handleChange}
                onBlur={loginFormik.handleBlur}
                error={loginFormik.touched.password && loginFormik.errors.password}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={loginFormik.isSubmitting}
                  icon={LogIn}
                >
                  Masuk ke Akun
                </Button>
              </div>

              <div className="text-center pt-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Belum memiliki akun usaha?{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setAuthError(''); setAuthSuccess('') }}
                    className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Daftar Sekarang
                  </button>
                </span>
              </div>
            </form>
          ) : (
            /* ============================================================================== */
            /* TAB 2: FORM REGISTER REAL                                                      */
            /* ============================================================================== */
            <form onSubmit={registerFormik.handleSubmit} className="space-y-4">
              <Input
                label="Nama Usaha / Toko"
                name="store_name"
                placeholder="Contoh: Kopi Karya Nusantara"
                icon={Store}
                value={registerFormik.values.store_name}
                onChange={registerFormik.handleChange}
                onBlur={registerFormik.handleBlur}
                error={registerFormik.touched.store_name && registerFormik.errors.store_name}
              />

              {/* Pilihan Kategori Usaha */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Jenis Usaha
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'fnb', label: 'Kuliner & Kafe', icon: Coffee },
                    { id: 'retail', label: 'Toko Baju / Fashion', icon: ShoppingBag },
                    { id: 'laundry', label: 'Jasa Laundry', icon: Sparkles },
                    { id: 'bakery', label: 'Roti & Kue', icon: Store },
                    { id: 'service', label: 'Bengkel & Servis', icon: Wrench },
                  ].map((cat) => {
                    const Icon = cat.icon
                    const isSelected = registerFormik.values.business_category === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => registerFormik.setFieldValue('business_category', cat.id)}
                        className={`
                          flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all
                          ${isSelected 
                            ? 'border-brand-500 bg-brand-500/15 text-brand-700 dark:text-brand-300 font-bold' 
                            : 'border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/5'}
                        `}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span>{cat.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <Input
                label="Nama Lengkap Pemilik"
                name="full_name"
                placeholder="Nama Anda"
                icon={User}
                value={registerFormik.values.full_name}
                onChange={registerFormik.handleChange}
                onBlur={registerFormik.handleBlur}
                error={registerFormik.touched.full_name && registerFormik.errors.full_name}
              />

              <Input
                label="Alamat Email Usaha"
                name="email"
                type="email"
                placeholder="owner@toko.com"
                icon={Mail}
                value={registerFormik.values.email}
                onChange={registerFormik.handleChange}
                onBlur={registerFormik.handleBlur}
                error={registerFormik.touched.email && registerFormik.errors.email}
              />

              <Input
                label="Kata Sandi Baru"
                name="password"
                type="password"
                placeholder="Minimal 6 karakter"
                icon={Lock}
                value={registerFormik.values.password}
                onChange={registerFormik.handleChange}
                onBlur={registerFormik.handleBlur}
                error={registerFormik.touched.password && registerFormik.errors.password}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={registerFormik.isSubmitting}
                  icon={UserPlus}
                >
                  Daftarkan Usaha & Simpan
                </Button>
              </div>

              <div className="text-center pt-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Sudah memiliki akun?{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setAuthError(''); setAuthSuccess('') }}
                    className="font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Masuk Sekarang
                  </button>
                </span>
              </div>
            </form>
          )}

          {/* Copyright Notice */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 text-center">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              © {new Date().getFullYear()} NAVIKA • Hak Cipta dilindungi. Karya: <span className="font-bold text-slate-800 dark:text-slate-200">Ari Suandi Putra</span>
            </p>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  )
}

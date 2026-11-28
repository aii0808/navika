import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Package, 
  Users, 
  Clock, 
  ArrowUpRight, 
  CreditCard, 
  Sparkles,
  Store,
  ChevronRight
} from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { getTransactions, getProducts, getAllShifts } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatRupiah } from '../../utils/format'

export const Dashboard = ({ onNavigate }) => {
  const { tenant, currentUser } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [products, setProducts] = useState([])
  const [shifts, setShifts] = useState([])
  const [loading, setLoading] = useState(true)

  // Saapaan Waktu Bahasa Indonesia
  const getIndonesianGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 4 && hour < 11) return 'Selamat Pagi'
    if (hour >= 11 && hour < 15) return 'Selamat Siang'
    if (hour >= 15 && hour < 18) return 'Selamat Sore'
    return 'Selamat Malam'
  }

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date())

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txs, prods, shfts] = await Promise.all([
          getTransactions(),
          getProducts(tenant?.id),
          getAllShifts()
        ])
        setTransactions(txs || [])
        setProducts(prods || [])
        setShifts(shfts || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [tenant])

  // Hitung Metrik Dashboard
  const totalRevenue = transactions.reduce((acc, tx) => acc + (Number(tx.total_amount) || 0), 0)
  const totalTransactions = transactions.length
  const activeShiftCount = shifts.filter(s => s.status === 'open').length
  const lowStockProducts = products.filter(p => p.type === 'physical' && p.stock <= 5)

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 text-brand-700 dark:text-brand-300 text-xs font-bold mb-1 border border-brand-500/25">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pusat Kendali Micro-ERP & POS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {getIndonesianGreeting()}, {currentUser?.full_name || tenant?.name || 'Partner Niaga'}!
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {formattedDate} • Kategori Usaha: <span className="font-bold text-brand-700 dark:text-brand-300 uppercase">{tenant?.business_category || 'F&B'}</span> • Semua modul operasional siap digunakan.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <Button
            variant="primary"
            size="md"
            icon={ShoppingBag}
            onClick={() => onNavigate('pos-terminal')}
          >
            Buka Kasir POS
          </Button>
          <Button
            variant="secondary"
            size="md"
            icon={Package}
            onClick={() => onNavigate('admin-products')}
          >
            Kelola Produk
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Penjualan
            </span>
            <div className="p-2.5 rounded-xl bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/25">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {formatRupiah(totalRevenue)}
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Riwayat tercatat real-time</span>
          </p>
        </GlassCard>

        <GlassCard hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Transaksi
            </span>
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {totalTransactions} Transaksi
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Pesanan sukses diselesaikan
          </p>
        </GlassCard>

        <GlassCard hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Produk Terdaftar
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {products.length} SKU
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-semibold">
            {lowStockProducts.length > 0 ? `${lowStockProducts.length} produk menipis` : 'Stok produk aman'}
          </p>
        </GlassCard>

        <GlassCard hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Shift Kasir Aktif
            </span>
            <div className="p-2.5 rounded-xl bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/25">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {activeShiftCount} Laci Buka
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {activeShiftCount > 0 ? 'Kasir sedang aktif bertugas' : 'Tidak ada laci terbuka'}
          </p>
        </GlassCard>
      </div>

      {/* Main Tables: Recent Transactions & Low Stock Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Riwayat Transaksi Terkini */}
        <div className="lg:col-span-8">
          <GlassCard className="p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Transaksi Terbaru</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Riwayat penjualan langsung dari POS kasir</p>
              </div>
              <Badge variant="brand" size="sm">
                Live Sinkronisasi
              </Badge>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500 py-6 text-center">Memuat transaksi...</p>
            ) : transactions.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                Belum ada transaksi tercatat. Lakukan transaksi pertama di Kasir POS!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">
                      <th className="py-2.5 px-3">Waktu</th>
                      <th className="py-2.5 px-3">Kasir</th>
                      <th className="py-2.5 px-3">Metode</th>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {transactions.slice(0, 8).map((tx) => (
                      <tr key={tx.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-mono whitespace-nowrap">
                          {new Date(tx.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                          {tx.cashier_name || 'Kasir'}
                        </td>
                        <td className="py-3 px-3">
                          <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300">
                            {tx.payment_method || 'Cash'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                          {tx.items ? `${tx.items.length} item` : '1 pesanan'}
                        </td>
                        <td className="py-3 px-3 text-right font-black text-brand-700 dark:text-brand-300 font-mono">
                          {formatRupiah(tx.total_amount)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <Badge variant="success" size="sm">
                            {tx.status || 'Paid'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>

        {/* Kolom Kanan: Peringatan Stok & Akses Cepat */}
        <div className="lg:col-span-4 space-y-5">
          {/* Peringatan Stok Rendah */}
          <GlassCard className="p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Peringatan Stok Rendah</h4>
              <Badge variant="danger" size="sm">{lowStockProducts.length}</Badge>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                Semua stok produk mencukupi.
              </p>
            ) : (
              <div className="space-y-2">
                {lowStockProducts.slice(0, 4).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white truncate max-w-[140px]">{p.name}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{p.metadata?.sku || 'SKU'}</p>
                    </div>
                    <Badge variant={p.stock === 0 ? 'danger' : 'warning'} size="sm">
                      {p.stock === 0 ? 'Habis' : `Sisa ${p.stock}`}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Quick Shortcuts */}
          <GlassCard className="p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-white/10">Akses Cepat</h4>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('admin-shifts')}
                className="w-full p-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between transition-colors"
              >
                <span>Lihat Laporan Rekap Shift</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigate('admin-settings')}
                className="w-full p-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between transition-colors"
              >
                <span>Ubah Kategori & Tema Usaha</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

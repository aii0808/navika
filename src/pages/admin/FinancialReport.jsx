import React, { useState, useEffect } from 'react'
import { 
  FileText, 
  Download, 
  Trash2, 
  Calendar, 
  Filter, 
  DollarSign, 
  TrendingUp, 
  Printer, 
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Layers
} from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { getTransactions, getAllShifts, resetFinancialData } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { formatRupiah } from '../../utils/format'

export const FinancialReport = ({ onPrintDocument }) => {
  const { tenant } = useAuth()
  const { toast } = useToast()
  const [transactions, setTransactions] = useState([])
  const [shifts, setShifts] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [periodFilter, setPeriodFilter] = useState('all') // 'today', 'weekly', 'monthly', 'all'
  const [categoryFilter, setCategoryFilter] = useState('ALL')

  // Reset Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false)
  const [resetConfirmation, setResetConfirmation] = useState('')
  const [resetSuccess, setResetSuccess] = useState(false)

  const loadReportData = async () => {
    setLoading(true)
    try {
      const [txs, sfts] = await Promise.all([
        getTransactions(),
        getAllShifts()
      ])
      setTransactions(txs || [])
      setShifts(sfts || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReportData()
  }, [])

  // Filter Berdasarkan Periode Waktu
  const now = new Date()
  const filteredTransactions = transactions.filter(tx => {
    const txDate = new Date(tx.created_at)
    
    // 1. Filter Periode
    if (periodFilter === 'today') {
      const isToday = txDate.toDateString() === now.toDateString()
      if (!isToday) return false
    } else if (periodFilter === 'weekly') {
      const diffDays = (now - txDate) / (1000 * 60 * 60 * 24)
      if (diffDays > 7) return false
    } else if (periodFilter === 'monthly') {
      const diffDays = (now - txDate) / (1000 * 60 * 60 * 24)
      if (diffDays > 30) return false
    }

    // 2. Filter Kategori Produk
    if (categoryFilter !== 'ALL') {
      const hasCategory = tx.items?.some(i => (i.category || i.metadata?.category || 'Umum') === categoryFilter)
      if (!hasCategory) return false
    }

    return true
  })

  // Hitung Metrik Keuangan
  const totalRevenue = filteredTransactions.reduce((acc, tx) => acc + (Number(tx.total_amount) || 0), 0)
  const totalOrders = filteredTransactions.length
  const avgBasket = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0
  const totalExpenses = shifts.reduce((acc, s) => acc + (Number(s.total_expenses) || 0), 0)
  const netProfit = totalRevenue - totalExpenses

  // Ekspor CSV / Excel File
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      toast.warning('Tidak ada data transaksi yang sesuai filter untuk diekspor.', 'Ekspor Kosong')
      return
    }

    const headers = ['No', 'ID Transaksi', 'Tanggal', 'Jam', 'Kasir', 'Metode Bayar', 'Rincian Pesanan', 'Total Tagihan (Rp)', 'Status']
    
    const rows = filteredTransactions.map((tx, idx) => {
      const d = new Date(tx.created_at)
      const dateStr = d.toLocaleDateString('id-ID')
      const timeStr = d.toLocaleTimeString('id-ID')
      const itemsSummary = tx.items ? tx.items.map(i => `${i.qty}x ${i.name}`).join('; ') : '1 pesanan'
      
      return [
        idx + 1,
        tx.id,
        `"${dateStr}"`,
        `"${timeStr}"`,
        `"${tx.cashier_name || 'Kasir'}"`,
        `"${tx.payment_method || 'Cash'}"`,
        `"${itemsSummary}"`,
        Number(tx.total_amount) || 0,
        `"${tx.status || 'Paid'}"`
      ]
    })

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `Laporan_Keuangan_Navika_${periodFilter}_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Reset Data Transaksi & Audit Laci
  const handleExecuteReset = async () => {
    if (resetConfirmation.trim().toUpperCase() !== 'RESET') {
      toast.error('Ketik kata "RESET" dengan huruf kapital untuk mengonfirmasi.', 'Validasi Reset')
      return
    }

    await resetFinancialData()
    setTransactions([])
    setShifts([])
    setIsResetModalOpen(false)
    setResetConfirmation('')
    setResetSuccess(true)
    toast.success('Seluruh data transaksi dan shift berhasil dibersihkan dari database SQLite.')
    setTimeout(() => setResetSuccess(false), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Header & Aksi Ekspor */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            <span>Laporan Keuangan & Ekspor Pembukuan</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Analisis pendapatan mingguan, bulanan, dan ekspor data transaksi ke CSV/Excel untuk akuntansi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            size="md"
            icon={Download}
            onClick={handleExportCSV}
            className="font-bold shadow-sm"
          >
            Ekspor CSV / Excel
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={Trash2}
            onClick={() => setIsResetModalOpen(true)}
            className="text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-900/50 hover:bg-rose-500/10 font-bold"
          >
            Reset Data
          </Button>
        </div>
      </div>

      {resetSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>Data transaksi berhasil direset dan dibersihkan.</span>
        </div>
      )}

      {/* Filter Tabs: Periode Mingguan / Bulanan / Hari ini */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl glass-panel border border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Periode Waktu:</span>
          <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10">
            {[
              { id: 'all', label: 'Semua Waktu' },
              { id: 'today', label: 'Hari Ini' },
              { id: 'weekly', label: 'Mingguan (7 Hari)' },
              { id: 'monthly', label: 'Bulanan (30 Hari)' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriodFilter(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  periodFilter === p.id 
                    ? 'bg-brand-600 dark:bg-brand-500 text-white shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Kategori Usaha:</span>
          <Badge variant="brand" size="md">
            {tenant?.business_category?.toUpperCase() || 'F&B'} MODE
          </Badge>
        </div>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Omset Penjualan
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-2">
            {formatRupiah(totalRevenue)}
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">
            {filteredTransactions.length} transaksi selesai
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Rata-rata Penjualan
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-2">
            {formatRupiah(avgBasket)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Nilai rata-rata per transaksi
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pengeluaran Kas Laci
          </span>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-2">
            {formatRupiah(totalExpenses)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Total kas kecil keluar
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Laba Bersih Kasir
          </span>
          <p className="text-2xl font-black text-brand-700 dark:text-brand-300 font-mono mt-2">
            {formatRupiah(netProfit)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            (Total Omset - Kas Keluar)
          </p>
        </GlassCard>
      </div>

      {/* Tabel Transaksi dengan Aksi Cetak Dokumen */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Daftar Pembukuan Transaksi ({filteredTransactions.length} Baris)
          </h3>
          <span className="text-xs font-mono text-slate-500">
            Klik tombol Cetak untuk Surat Jalan / Kwitansi / Struk
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 text-xs">Memuat laporan...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs p-6">
            Tidak ada transaksi pada periode yang dipilih.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/5 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">No & Tanggal</th>
                  <th className="py-3 px-4">ID Transaksi</th>
                  <th className="py-3 px-4">Kasir</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4">Pesanan</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-center">Cetak Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredTransactions.map((tx, idx) => (
                  <tr key={tx.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-mono">
                      #{idx + 1} • {new Date(tx.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white font-mono">
                      {tx.id}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      {tx.cashier_name || 'Kasir'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300">
                        {tx.payment_method || 'Cash'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {tx.items ? tx.items.map(i => `${i.qty}x ${i.name}`).join(', ') : 'Pesanan'}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-brand-700 dark:text-brand-300 font-mono text-sm">
                      {formatRupiah(tx.total_amount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPrintDocument && onPrintDocument('receipt', tx)}
                          className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[10px] font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                          title="Cetak Struk Kasir"
                        >
                          Struk
                        </button>
                        <button
                          type="button"
                          onClick={() => onPrintDocument && onPrintDocument('invoice', tx)}
                          className="px-2 py-1 rounded-lg bg-brand-500/10 hover:bg-brand-500/20 text-[10px] font-bold text-brand-700 dark:text-brand-300 border border-brand-500/30"
                          title="Cetak Kwitansi Pembayaran"
                        >
                          Kwitansi
                        </button>
                        <button
                          type="button"
                          onClick={() => onPrintDocument && onPrintDocument('delivery_order', tx)}
                          className="px-2 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                          title="Cetak Surat Jalan Pengiriman"
                        >
                          Surat Jalan
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Modal Konfirmasi Reset Data */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Konfirmasi Reset Data Keuangan"
        subtitle="Tindakan ini akan mengosongkan riwayat transaksi dan shift kasir"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Peringatan Keamanan:</strong> Seluruh riwayat transaksi penjualan dan rekonsiliasi shift laci kasir akan dihapus bersih. Data master produk dan konfigurasi toko Anda tetap aman tersimpan.
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Ketik kata <strong className="text-rose-600 font-mono">RESET</strong> untuk menyetujui:
            </label>
            <input
              type="text"
              placeholder="RESET"
              value={resetConfirmation}
              onChange={(e) => setResetConfirmation(e.target.value)}
              className="w-full rounded-xl text-sm font-mono font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white px-3 py-2.5 uppercase focus:outline-none focus:ring-2 focus:ring-rose-500/40"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1 font-bold"
              onClick={() => setIsResetModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              className="flex-1 font-bold"
              disabled={resetConfirmation.trim().toUpperCase() !== 'RESET'}
              onClick={handleExecuteReset}
            >
              Reset & Bersihkan Sekarang
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

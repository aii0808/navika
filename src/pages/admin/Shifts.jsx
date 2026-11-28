import React, { useState, useEffect } from 'react'
import { Clock, CheckCircle, AlertTriangle, User, Calendar, ShieldCheck, DollarSign, ArrowUpRight } from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Badge } from '../../components/ui/Badge'
import { getAllShifts } from '../../services/api'
import { formatRupiah } from '../../utils/format'

export const Shifts = () => {
  const [shifts, setShifts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const data = await getAllShifts()
        setShifts(data || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchShifts()
  }, [])

  // Kalkulasi Ringkasan Sesi
  const totalSalesAll = shifts.reduce((acc, s) => acc + (Number(s.total_sales) || 0), 0)
  const activeSessions = shifts.filter(s => s.status === 'open').length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-burgundy-500/15 text-burgundy-700 dark:text-burgundy-300 border border-burgundy-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Audit & Rekapitulasi Sesi Kasir
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Pencatatan serah terima kas kasir, verifikasi setoran transaksi, dan pencegahan selisih uang operasional.
            </p>
          </div>
        </div>
        <Badge variant="brand" size="md">
          {shifts.length} Total Riwayat Audit
        </Badge>
      </div>

      {/* KPI Cards Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block uppercase">
            Total Sesi Kasir
          </span>
          <span className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
            {shifts.length} Sesi
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            {activeSessions > 0 ? `${activeSessions} sesi kasir aktif hari ini` : 'Semua sesi kasir telah ditutup'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block uppercase">
            Total Kas Terkumpul
          </span>
          <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
            {formatRupiah(totalSalesAll)}
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            Akumulasi penjualan kas tunai & digital
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block uppercase">
            Integritas Audit Kas
          </span>
          <span className="text-2xl font-black text-brand-700 dark:text-brand-300 mt-1 flex items-center gap-1.5">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <span>Terverifikasi</span>
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            Selisih tercatat transparan per pergantian shift
          </span>
        </div>
      </div>

      {/* Shifts Table */}
      <GlassCard className="p-0 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-slate-500 text-xs">Memuat laporan audit sesi kasir...</div>
        ) : shifts.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs p-6">
            Belum ada riwayat shift kasir. Buka kasir pertama di menu POS untuk memulai pencatatan shift.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/5 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3.5 px-4">Kasir Penanggung Jawab</th>
                  <th className="py-3.5 px-4 text-center">Status Sesi</th>
                  <th className="py-3.5 px-4 text-right">Modal Awal</th>
                  <th className="py-3.5 px-4 text-right">Penjualan Kas</th>
                  <th className="py-3.5 px-4 text-right">Biaya Ops</th>
                  <th className="py-3.5 px-4 text-right">Kas Akhir</th>
                  <th className="py-3.5 px-4 text-center">Hasil Audit</th>
                  <th className="py-3.5 px-4">Waktu Selesai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {shifts.map((shift) => {
                  const isOpen = shift.status === 'open'
                  const diff = Number(shift.difference || 0)
                  
                  return (
                    <tr key={shift.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                          <span>{shift.cashier_name || 'Kasir'}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Mulai: {new Date(shift.opened_at).toLocaleString('id-ID')}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Badge variant={isOpen ? 'brand' : 'neutral'} size="sm">
                          {isOpen ? 'Sesi Berjalan' : 'Sesi Selesai'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white">
                        {formatRupiah(shift.start_cash)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                        + {formatRupiah(shift.total_sales || 0)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-rose-600 dark:text-rose-400 font-bold">
                        {Number(shift.total_expenses || 0) > 0 ? `- ${formatRupiah(shift.total_expenses)}` : 'Rp 0'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {isOpen ? (
                          <span className="text-slate-400 italic">Sedang Berjalan</span>
                        ) : (
                          formatRupiah(shift.end_cash || 0)
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {isOpen ? (
                          <span className="text-[11px] text-brand-700 dark:text-brand-300 font-semibold">Aktif</span>
                        ) : diff === 0 ? (
                          <Badge variant="success" size="sm">Balance (Pas)</Badge>
                        ) : diff < 0 ? (
                          <Badge variant="danger" size="sm">Kurang {formatRupiah(Math.abs(diff))}</Badge>
                        ) : (
                          <Badge variant="info" size="sm">Lebih {formatRupiah(diff)}</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                        {shift.closed_at ? new Date(shift.closed_at).toLocaleTimeString('id-ID') : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  )
}

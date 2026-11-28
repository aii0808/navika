import React, { useState } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { 
  Calculator, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  LogOut,
  ArrowRight
} from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { closeShift } from '../../services/api'
import { useShiftStore } from '../../store/shiftStore'
import { useAuth } from '../../hooks/useAuth'

const ClosingSchema = Yup.object().shape({
  end_cash: Yup.number()
    .typeError('Nominal harus berupa angka')
    .min(0, 'Uang fisik minimal Rp 0')
    .required('Jumlah uang fisik di laci wajib diisi'),
})

export const ClosingShiftModal = ({ isOpen, onClose, onShiftClosed }) => {
  const { activeShift, clearShift } = useShiftStore()
  const { logout } = useAuth()
  const [closedSummary, setClosedSummary] = useState(null)

  // Hitung Expected Cash: Modal Awal + Total Penjualan - Pengeluaran (Fase 5 Blueprint)
  const startCash = Number(activeShift?.start_cash || 0)
  const totalSales = Number(activeShift?.total_sales || 0)
  const totalExpenses = Number(activeShift?.total_expenses || 0)
  const expectedCash = startCash + totalSales - totalExpenses

  const formik = useFormik({
    initialValues: {
      end_cash: expectedCash,
    },
    enableReinitialize: true,
    validationSchema: ClosingSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const physicalCash = Number(values.end_cash)
        const difference = physicalCash - expectedCash

        const result = await closeShift({
          shiftId: activeShift.id,
          endCash: physicalCash,
          expectedCash: expectedCash,
          difference: difference
        })

        setClosedSummary(result)
        clearShift()
        if (onShiftClosed) onShiftClosed(result)
      } catch (err) {
        console.error('Error closing shift:', err)
      } finally {
        setSubmitting(false)
      }
    },
  })

  const physicalVal = Number(formik.values.end_cash) || 0
  const diffVal = physicalVal - expectedCash

  // Status perhitungan selisih
  let statusBadge = { label: 'Balance (Pas)', variant: 'success', icon: CheckCircle2 }
  if (diffVal < 0) {
    statusBadge = { label: 'Kurang (Defisit)', variant: 'danger', icon: AlertTriangle }
  } else if (diffVal > 0) {
    statusBadge = { label: 'Lebih (Surplus)', variant: 'info', icon: CheckCircle2 }
  }

  const handleFinishAndLogout = () => {
    logout()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={closedSummary ? 'Shift Telah Ditutup & Terkunci' : 'Rekapitulasi & Tutup Shift Kasir'}
      subtitle={closedSummary ? 'Laporan shift berhasil disimpan ke Database SQLite & Dashboard' : 'Audit uang laci kasir sebelum mengakhiri jam kerja'}
      maxWidth="max-w-lg"
    >
      {closedSummary ? (
        <div className="space-y-4 py-2">
          <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-white/10">
              <span className="text-slate-600 dark:text-slate-400">Kasir Bertugas:</span>
              <span className="font-bold text-slate-900 dark:text-white">{closedSummary.cashier_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Modal Awal (Float):</span>
              <span className="font-semibold text-slate-900 dark:text-white">Rp {closedSummary.start_cash?.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Total Penjualan Shift:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">+ Rp {closedSummary.total_sales?.toLocaleString('id-ID')}</span>
            </div>
            {Number(closedSummary.total_expenses || 0) > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Pengeluaran Kas (Petty Cash):</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold">- Rp {Number(closedSummary.total_expenses).toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Uang Seharusnya (Sistem):</span>
              <span className="text-slate-900 dark:text-white font-bold">Rp {closedSummary.expected_cash?.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Uang Fisik Dihitung:</span>
              <span className="text-slate-900 dark:text-white font-black">Rp {closedSummary.end_cash?.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-white/10 font-bold">
              <span>Status Rekapitulasi:</span>
              <Badge variant={closedSummary.difference === 0 ? 'success' : closedSummary.difference < 0 ? 'danger' : 'info'}>
                {closedSummary.difference === 0 ? 'Balance (Pas)' : closedSummary.difference < 0 ? `Kurang Rp ${Math.abs(closedSummary.difference).toLocaleString('id-ID')}` : `Lebih Rp ${closedSummary.difference.toLocaleString('id-ID')}`}
              </Badge>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full font-bold"
            icon={LogOut}
            onClick={handleFinishAndLogout}
          >
            Selesai & Keluar (Kembali ke Login)
          </Button>
        </div>
      ) : (
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Ringkasan Perhitungan Sistem */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-2 text-xs">
            <div className="flex justify-between text-slate-700 dark:text-slate-300">
              <span>Uang Modal Awal:</span>
              <span className="font-bold text-slate-900 dark:text-white">Rp {startCash.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-slate-700 dark:text-slate-300">
              <span>Total Penjualan Shift:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">+ Rp {totalSales.toLocaleString('id-ID')}</span>
            </div>
            {totalExpenses > 0 && (
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>Pengeluaran Laci (Petty Cash):</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">- Rp {totalExpenses.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-white/10 font-bold text-sm text-slate-900 dark:text-white">
              <span>Ekspektasi Uang di Laci:</span>
              <span className="text-brand-700 dark:text-brand-300 font-black">Rp {expectedCash.toLocaleString('id-ID')}</span>
            </div>
          </div>

          {/* Input Uang Fisik Kasir */}
          <Input
            label="Jumlah Uang Fisik di Laci"
            name="end_cash"
            type="number"
            prefix="Rp"
            value={formik.values.end_cash}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.end_cash}
            touched={formik.touched.end_cash}
            required
            helperText="Hitung seluruh uang kertas dan koin fisik yang ada di laci kasir."
          />

          {/* Indikator Status Perbandingan Otomatis */}
          <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
            diffVal === 0 
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' 
              : diffVal < 0 
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300' 
              : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
          }`}>
            <div className="flex items-center gap-2">
              <statusBadge.icon className="w-5 h-5 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold">{statusBadge.label}</p>
                <p className="text-[11px] opacity-80">
                  {diffVal === 0 
                    ? 'Uang fisik sesuai dengan catatan transaksi.' 
                    : diffVal < 0 
                    ? `Selisih Kurang: Rp ${Math.abs(diffVal).toLocaleString('id-ID')}` 
                    : `Selisih Lebih: Rp ${diffVal.toLocaleString('id-ID')}`}
                </p>
              </div>
            </div>
            <span className="text-sm font-black font-mono">
              {diffVal === 0 ? 'Rp 0' : (diffVal > 0 ? `+Rp ${diffVal.toLocaleString('id-ID')}` : `-Rp ${Math.abs(diffVal).toLocaleString('id-ID')}`)}
            </span>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="danger"
              size="lg"
              className="w-full font-bold"
              isLoading={formik.isSubmitting}
              icon={Clock}
            >
              Kunci Laporan & Tutup Shift Sekarang
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

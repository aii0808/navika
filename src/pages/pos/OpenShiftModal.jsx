import React from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { ShieldAlert, ArrowRight } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { openNewShift } from '../../services/api'
import { useShiftStore } from '../../store/shiftStore'
import { useAuth } from '../../hooks/useAuth'

const OpenShiftSchema = Yup.object().shape({
  start_cash: Yup.number()
    .typeError('Nominal harus berupa angka')
    .min(0, 'Modal awal minimal Rp 0')
    .required('Uang modal awal kasir wajib diisi'),
})

export const OpenShiftModal = ({ isOpen, onShiftOpened }) => {
  const { currentUser } = useAuth()
  const { setActiveShift } = useShiftStore()

  const quickNominals = [50000, 100000, 200000, 500000]

  const formik = useFormik({
    initialValues: {
      start_cash: 100000,
    },
    validationSchema: OpenShiftSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const newShift = await openNewShift({
          cashierId: currentUser?.id || '33333333-3333-3333-3333-333333333333',
          cashierName: currentUser?.full_name || 'Kasir 1',
          startCash: Number(values.start_cash)
        })

        setActiveShift(newShift)
        if (onShiftOpened) onShiftOpened(newShift)
      } catch (err) {
        console.error('Error opening shift:', err)
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {}}
      showClose={false}
      title="Buka Shift Kasir (Open Drawer)"
      subtitle="Input uang modal awal kasir di laci sebelum memulai transaksi"
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-2xl bg-brand-500/15 border border-brand-500/25 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            Sesuai alur blueprint Navika, kasir wajib mencatat modal kas kecil (float) untuk kembalian pelanggan. 
            Nominal ini akan diaudit otomatis saat closing shift.
          </p>
        </div>

        <Input
          label="Uang Modal Awal Kasir"
          name="start_cash"
          type="number"
          prefix="Rp"
          placeholder="0"
          value={formik.values.start_cash}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.start_cash}
          touched={formik.touched.start_cash}
          required
        />

        {/* Quick Nominal Pills */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-2">
            Pilihan Nominal Cepat:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {quickNominals.map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => formik.setFieldValue('start_cash', nom)}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                  formik.values.start_cash === nom 
                    ? 'border-brand-500 bg-brand-500/20 text-brand-700 dark:text-brand-300' 
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                Rp {nom.toLocaleString('id-ID')}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full font-bold"
            isLoading={formik.isSubmitting}
            icon={ArrowRight}
          >
            Buka Kasir & Mulai Penjualan
          </Button>
        </div>
      </form>
    </Modal>
  )
}

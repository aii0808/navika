import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { 
  Banknote, 
  QrCode, 
  CreditCard, 
  CheckCircle, 
  Printer, 
  ArrowRight,
  Sparkles,
  Receipt,
  Building,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { createTransaction } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { useShiftStore } from '../../store/shiftStore'
import { useCartStore } from '../../store/cartStore'
import { sound } from '../../utils/sound'
import { formatRupiah, formatRibuan } from '../../utils/format'

export const CheckoutModal = ({ isOpen, onClose, onSuccess }) => {
  const { currentUser, tenant } = useAuth()
  const { activeShift } = useShiftStore()
  const { 
    items, 
    getTotal, 
    getSubtotal, 
    getDiscount, 
    getTax, 
    clearCart,
    orderType,
    customerName,
    tableNumber,
    discountPercent,
    taxEnabled,
    deliveryFee
  } = useCartStore()

  const [paymentMethod, setPaymentMethod] = useState('cash') // 'cash', 'qris', 'debit', 'transfer'
  const [completedTx, setCompletedTx] = useState(null)
  const [copiedBank, setCopiedBank] = useState(false)

  // Ambil Pengaturan Media Bayar Toko dari Settings
  const savedPayment = (() => {
    try {
      const raw = localStorage.getItem('navika_payment_settings')
      return raw ? JSON.parse(raw) : (tenant?.metadata?.payment || {})
    } catch (e) {
      return {}
    }
  })()

  const subtotal = getSubtotal()
  const discount = getDiscount()
  const tax = getTax()
  const totalAmount = getTotal()

  const formik = useFormik({
    initialValues: {
      paid_amount: totalAmount,
    },
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      paid_amount: Yup.number()
        .typeError('Nominal harus berupa angka')
        .min(paymentMethod === 'cash' ? totalAmount : 0, 'Nominal uang kurang dari total tagihan')
        .required('Nominal bayar wajib diisi'),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const paid = paymentMethod === 'cash' ? Number(values.paid_amount) : totalAmount
        const change = Math.max(0, paid - totalAmount)
        const invoiceNumber = `NVK/${new Date().toISOString().slice(0, 10).replace(/-/g, '')}/${Date.now().toString().slice(-4)}`

        const tx = await createTransaction({
          id: invoiceNumber,
          cashierId: currentUser?.id || '33333333-3333-3333-3333-333333333333',
          cashierName: currentUser?.full_name || 'Kasir',
          shiftId: activeShift?.id || null,
          items: items,
          subtotal: subtotal,
          discount: discount,
          tax: tax,
          deliveryFee: deliveryFee,
          totalAmount: totalAmount,
          paidAmount: paid,
          changeAmount: change,
          paymentMethod: paymentMethod,
          orderType: orderType,
          customerName: customerName,
          tableNumber: tableNumber
        })

        // Suara Sukses Versi "Tinggg" Kristal Bersih & Elegan
        sound.playSuccessTing()

        setCompletedTx(tx)
        clearCart()
        if (onSuccess) onSuccess(tx)
      } catch (err) {
        console.error('Error during checkout:', err)
      } finally {
        setSubmitting(false)
      }
    },
  })

  const paidVal = Number(formik.values.paid_amount) || 0
  const changeVal = Math.max(0, paidVal - totalAmount)

  const quickNominals = [
    { label: 'Uang Pas', value: totalAmount },
    { label: '20.000', value: 20000 },
    { label: '50.000', value: 50000 },
    { label: '100.000', value: 100000 },
    { label: '200.000', value: 200000 },
  ].filter(item => item.value >= totalAmount || item.label === 'Uang Pas')

  const handleClose = () => {
    setCompletedTx(null)
    onClose()
  }

  const handlePrint = () => {
    window.print()
  }

  const copyBankNumber = () => {
    const num = savedPayment.bank_account_number || '2100.0210.12345'
    navigator.clipboard.writeText(num.replace(/\D/g, ''))
    setCopiedBank(true)
    setTimeout(() => setCopiedBank(false), 2000)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={completedTx ? 'Pembayaran Berhasil Diselesaikan' : 'Proses Pembayaran Transaksi POS'}
      subtitle={completedTx ? `Faktur: ${completedTx.id}` : `Total Tagihan: ${formatRupiah(totalAmount)}`}
      maxWidth={completedTx ? 'max-w-md' : 'max-w-xl'}
    >
      {/* Tampilan Struk / Bukti Sukses Transaksi */}
      {completedTx ? (
        <div className="space-y-3.5 py-1">
          {/* Non-intrusive Modern Success Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 no-print"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="text-left flex-1 min-w-0">
              <span className="font-extrabold text-xs block leading-tight">Pembayaran Sukses Diselesaikan</span>
              <span className="text-[11px] opacity-80 block truncate">Faktur dicatat ke laporan & struk siap dicetak.</span>
            </div>
          </motion.div>

          <div className="printable-area thermal-receipt p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 text-center font-mono text-xs text-slate-800 dark:text-slate-200 space-y-2.5 shadow-google-sm">
            <div className="border-b-2 border-dashed border-slate-300 dark:border-slate-700 pb-3">
              <h4 className="font-black text-base text-slate-900 dark:text-white uppercase">{tenant?.name || 'NAVIKA STORE'}</h4>
              <p className="text-[11px] text-slate-500">{tenant?.metadata?.tagline || 'Universal Micro-ERP & POS System'}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{tenant?.metadata?.address || 'Kawasan Batang Agam, Payakumbuh'}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{new Date().toLocaleString('id-ID')}</p>
              <p className="text-[10px] font-bold text-brand-700 dark:text-brand-300 mt-1">NO: {completedTx.id}</p>
            </div>

            <div className="text-left text-[11px] space-y-1 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-500">Pelanggan:</span>
                <span className="font-bold text-slate-900 dark:text-white">{completedTx.customerName || 'Umum'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mode Pesanan:</span>
                <span className="font-bold uppercase text-slate-900 dark:text-white">{completedTx.orderType} ({completedTx.tableNumber || '-'})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kasir:</span>
                <span className="font-bold text-slate-900 dark:text-white">{completedTx.cashier_name}</span>
              </div>
            </div>

            {/* Item List Struk */}
            <div className="py-2 space-y-1.5 border-b-2 border-dashed border-slate-300 dark:border-slate-700 text-left">
              {completedTx.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <div className="flex-1 truncate pr-2">
                    <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                    <span className="text-slate-500 block text-[10px]">
                      {item.qty} x {formatRupiah(item.price)}
                    </span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total Pembayaran Struk */}
            <div className="text-left text-xs space-y-1 pt-1 font-mono">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal:</span>
                <span>{formatRupiah(completedTx.subtotal || completedTx.total_amount)}</span>
              </div>
              {completedTx.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Diskon:</span>
                  <span>- {formatRupiah(completedTx.discount)}</span>
                </div>
              )}
              {completedTx.tax > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>PPN (11%):</span>
                  <span>+ {formatRupiah(completedTx.tax)}</span>
                </div>
              )}
              {completedTx.deliveryFee > 0 && (
                <div className="flex justify-between text-brand-700 dark:text-brand-300 font-bold">
                  <span>Ongkir Kurir (GPS):</span>
                  <span>+ {formatRupiah(completedTx.deliveryFee)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-slate-900 dark:text-white text-sm pt-1 border-t border-slate-200 dark:border-slate-800">
                <span>TOTAL:</span>
                <span>{formatRupiah(completedTx.total_amount)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>BAYAR ({completedTx.payment_method?.toUpperCase()}):</span>
                <span>{formatRupiah(completedTx.paid_amount)}</span>
              </div>
              <div className="flex justify-between font-black text-emerald-600 dark:text-emerald-400">
                <span>KEMBALIAN:</span>
                <span>{formatRupiah(completedTx.change_amount)}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 dark:border-slate-700 pt-3 text-[10px] text-slate-500">
              <p>{tenant?.metadata?.receipt_footer || 'Terima Kasih atas Kunjungan Anda!'}</p>
              <p className="text-[9px] mt-0.5">NAVIKA by Ari Suandi Putra • Batang Agam, Payakumbuh</p>
            </div>
          </div>

          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              className="flex-1 font-bold border-2 border-slate-300 dark:border-slate-700"
              icon={Printer}
              onClick={handlePrint}
            >
              Cetak Struk
            </Button>
            <Button
              variant="primary"
              className="flex-1 font-black shadow-google-sm"
              onClick={handleClose}
            >
              Transaksi Baru
            </Button>
          </div>
        </div>
      ) : (
        /* Form Checkout POS */
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Pilihan Metode Pembayaran Realistis */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
              Pilih Metode Pembayaran:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'cash', label: 'Tunai (Cash)', icon: Banknote },
                { id: 'qris', label: 'QRIS / E-Wallet', icon: QrCode },
                { id: 'transfer', label: 'Transfer Bank', icon: Building },
                { id: 'debit', label: 'Kartu Debit/EDC', icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon
                const isSelected = paymentMethod === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(m.id)
                      if (m.id !== 'cash') {
                        formik.setFieldValue('paid_amount', totalAmount)
                      }
                    }}
                    className={`p-2.5 rounded-xl border-2 text-center flex flex-col items-center gap-1 transition-all ${
                      isSelected
                        ? 'border-brand-500 bg-brand-500/15 text-brand-700 dark:text-brand-300 font-black shadow-sm'
                        : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[11px] font-bold">{m.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ============================================================================== */}
          {/* SUB-FORM A: PEMBAYARAN TUNAI (CASH)                                            */}
          {/* ============================================================================== */}
          {paymentMethod === 'cash' && (
            <>
              <Input
                label="Nominal Uang Tunai dari Pelanggan"
                name="paid_amount"
                type="number"
                prefix="Rp"
                value={formik.values.paid_amount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.paid_amount}
                touched={formik.touched.paid_amount}
                required
              />

              {/* Tombol Pecahan Uang Cepat */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {quickNominals.map((nom, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => formik.setFieldValue('paid_amount', nom.value)}
                    className="py-1.5 px-2 rounded-xl text-xs font-bold border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-500 text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    {nom.label === 'Uang Pas' ? 'Uang Pas' : formatRupiah(nom.value)}
                  </button>
                ))}
              </div>

              {/* Tampilan Kembalian Otomatis */}
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase font-extrabold tracking-wider text-slate-600 dark:text-slate-400 block">
                    Uang Kembalian Otomatis:
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    {formatRupiah(changeVal)}
                  </span>
                </div>
                {changeVal > 0 && (
                  <span className="text-xs px-3 py-1 rounded-full bg-emerald-600 text-white font-extrabold shadow-sm">
                    Kembalian Pas
                  </span>
                )}
              </div>
            </>
          )}

          {/* ============================================================================== */}
          {/* SUB-FORM B: PEMBAYARAN QRIS / E-WALLET DENGAN GAMBAR UPLOAD TOKO               */}
          {/* ============================================================================== */}
          {paymentMethod === 'qris' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 text-center space-y-3">
              {savedPayment.qrisImage ? (
                /* Gambar QRIS Toko yang Sudah Di-upload Pemilik */
                <div className="space-y-2">
                  <div className="inline-block p-2.5 rounded-2xl bg-white border-2 border-slate-300 shadow-md">
                    <img 
                      src={savedPayment.qrisImage} 
                      alt="QRIS Toko" 
                      className="w-48 h-48 object-contain mx-auto rounded-lg"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {savedPayment.ewallet_name || 'QRIS Dinamis Toko'}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {savedPayment.ewallet_number ? `ID/NMID: ${savedPayment.ewallet_number}` : 'Scan dengan GoPay, OVO, Dana, BCA, dll.'}
                    </p>
                  </div>
                </div>
              ) : (
                /* Placeholder jika QRIS belum diunggah */
                <div className="space-y-2">
                  <div className="w-28 h-28 mx-auto p-2 rounded-2xl bg-white border-2 border-slate-300 flex items-center justify-center shadow-sm">
                    <QrCode className="w-24 h-24 text-slate-900" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Scan QRIS Pembayaran Toko
                    </p>
                    <p className="text-xs text-slate-500">
                      Mendukung seluruh aplikasi E-Wallet & Mobile Banking.
                    </p>
                    <p className="text-[11px] text-brand-600 dark:text-brand-400 mt-1 italic font-medium">
                      *Foto QRIS toko dapat diunggah melalui menu Pengaturan Usaha.
                    </p>
                  </div>
                </div>
              )}

              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 dark:text-slate-400">Total Nominal Pembayaran:</span>
                <span className="text-base font-black text-brand-700 dark:text-brand-300 font-mono">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </div>
          )}

          {/* ============================================================================== */}
          {/* SUB-FORM C: PEMBAYARAN TRANSFER BANK TOKO                                      */}
          {/* ============================================================================== */}
          {paymentMethod === 'transfer' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Building className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Rekening Transfer Resmi Toko
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  Verifikasi Mutasi
                </span>
              </div>

              {/* Kartu Rekening Bank */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md space-y-2 border border-slate-700">
                <div className="flex justify-between items-center text-xs opacity-75">
                  <span className="font-mono text-[10px] tracking-wider uppercase">REKENING PENERIMA</span>
                  <span className="font-bold text-amber-400 text-xs">
                    {savedPayment.bank_name || 'Bank Nagari'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">NOMOR REKENING</span>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-lg font-black font-mono tracking-wider text-white">
                      {savedPayment.bank_account_number || '2100.0210.12345'}
                    </span>
                    <button
                      type="button"
                      onClick={copyBankNumber}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-amber-400 flex items-center gap-1 transition-colors"
                      title="Salin No Rekening"
                    >
                      {copiedBank ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedBank ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-white/10 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Atas Nama:</span>
                  <span className="font-bold uppercase text-white">
                    {savedPayment.bank_account_holder || 'Pemilik Toko'}
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 dark:text-slate-400">Nominal yang Harus Ditransfer:</span>
                <span className="text-base font-black text-brand-700 dark:text-brand-300 font-mono">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </div>
          )}

          {/* SUB-FORM D: KARTU DEBIT / EDC */}
          {paymentMethod === 'debit' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 text-center space-y-2.5">
              <CreditCard className="w-10 h-10 text-brand-600 dark:text-brand-400 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Pembayaran Mesin EDC / Kartu Debit
              </p>
              <p className="text-xs text-slate-500">
                Silakan gesek atau masukkan kartu ATM nasabah pada mesin EDC sebesar <strong className="text-brand-700 dark:text-brand-300 font-mono">{formatRupiah(totalAmount)}</strong>.
              </p>
            </div>
          )}

          {/* Tombol Eksekusi Checkout */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-black text-base py-3.5 shadow-google-sm"
              isLoading={formik.isSubmitting}
              icon={CheckCircle}
            >
              Selesaikan Transaksi & Cetak Faktur ({formatRupiah(totalAmount)})
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  DollarSign, 
  Clock, 
  Package, 
  AlertCircle,
  Receipt,
  MinusCircle,
  Utensils,
  ShoppingBag,
  Truck,
  Percent,
  Check,
  User,
  MessageSquare
} from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { OpenShiftModal } from './OpenShiftModal'
import { CheckoutModal } from './CheckoutModal'
import { ClosingShiftModal } from './ClosingShiftModal'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { getProducts, getActiveShift, addShiftExpense } from '../../services/api'
import { useCartStore } from '../../store/cartStore'
import { useShiftStore } from '../../store/shiftStore'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { sound } from '../../utils/sound'
import { CategoryIcon } from '../../components/ui/CategoryIcon'
import { SkeletonList } from '../../components/ui/Skeleton'
import { formatRupiah } from '../../utils/format'

export const PosTerminal = ({ onPrintDocument }) => {
  const { currentUser, tenant } = useAuth()
  const { toast } = useToast()
  const { activeShift, setActiveShift } = useShiftStore()
  const { 
    items, 
    addItem, 
    removeItem, 
    updateQty, 
    clearCart, 
    getSubtotal,
    getDiscount,
    getTax,
    getTotal, 
    getItemCount,
    orderType,
    setOrderType,
    tableNumber,
    setTableNumber,
    customerName,
    setCustomerName,
    note,
    setNote,
    discountPercent,
    setDiscountPercent,
    taxEnabled,
    setTaxEnabled,
    deliveryFee
  } = useCartStore()

  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')

  // Modals state
  const [isOpenShiftModal, setIsOpenShiftModal] = useState(false)
  const [isCheckoutModal, setIsCheckoutModal] = useState(false)
  const [isClosingModal, setIsClosingModal] = useState(false)
  const [isExpenseModal, setIsExpenseModal] = useState(false)
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseNote, setExpenseNote] = useState('')

  // Load products & Check Active Shift
  const loadData = async () => {
    setLoadingProducts(true)
    try {
      const prodList = await getProducts(tenant?.id)
      setProducts(prodList)

      if (currentUser?.id) {
        const currentActive = await getActiveShift(currentUser.id)
        if (currentActive) {
          setActiveShift(currentActive)
          setIsOpenShiftModal(false)
        } else {
          setIsOpenShiftModal(true)
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingProducts(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [currentUser])

  // Filter kategori unik
  const categories = ['ALL', ...new Set(products.map(p => p.metadata?.category || 'Lainnya'))]

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.metadata?.sku?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'ALL' || (p.metadata?.category || 'Lainnya') === selectedCategory
    return matchesSearch && matchesCategory
  })

  const subtotalAmount = getSubtotal()
  const discountAmount = getDiscount()
  const taxAmount = getTax()
  const totalAmount = getTotal()
  const totalItemCount = getItemCount()

  const handleProductClick = (product) => {
    const success = addItem(product)
    if (success) {
      sound.playBeep()
    } else {
      sound.playWarning()
      toast.warning(`Stok produk "${product.name}" telah habis!`, 'Stok Kosong')
    }
  }

  const handleAddExpense = async (e) => {
    e.preventDefault()
    if (!expenseAmount || Number(expenseAmount) <= 0) return
    if (!activeShift) return

    const updated = await addShiftExpense(activeShift.id, expenseAmount, expenseNote)
    if (updated) {
      setActiveShift(updated)
    }
    setExpenseAmount('')
    setExpenseNote('')
    setIsExpenseModal(false)
  }

  return (
    <div className="space-y-4">
      {/* Top Shift Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl glass-panel edge-card border-2 border-slate-300 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-google-green animate-pulse" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Shift Laci: <strong className="text-slate-900 dark:text-white font-extrabold">{activeShift ? `Buka (${activeShift.cashier_name})` : 'Belum Dibuka'}</strong>
          </span>
          {activeShift && (
            <>
              <Badge variant="brand" size="sm">
                Modal Float: {formatRupiah(activeShift.start_cash)}
              </Badge>
              {Number(activeShift.total_expenses || 0) > 0 && (
                <Badge variant="danger" size="sm">
                  Kas Keluar: {formatRupiah(activeShift.total_expenses)}
                </Badge>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeShift && (
            <>
              <Button
                variant="secondary"
                size="sm"
                icon={MinusCircle}
                onClick={() => setIsExpenseModal(true)}
                className="text-xs font-bold border-2 border-slate-300 dark:border-slate-700"
              >
                Catat Kas Keluar
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={Clock}
                onClick={() => setIsClosingModal(true)}
                className="text-xs font-bold shadow-sm"
              >
                Tutup Shift Kasir
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Layout: Kiri Grid Produk + Kanan Floating Cart Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* ========================================================== */}
        {/* KIRI: GRID PRODUK DENGAN OUTLINE TEBAL BERGAYA GOOGLE      */}
        {/* ========================================================== */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          
          {/* Order Type Tabs (Dine In / Take Away / Delivery) */}
          <div className="grid grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 shadow-sm">
            {[
              { id: 'dine_in', label: 'Dine-In (Di Tempat)', icon: Utensils },
              { id: 'take_away', label: 'Take Away (Bungkus)', icon: ShoppingBag },
              { id: 'delivery', label: 'Delivery (Kurir GPS)', icon: Truck },
            ].map((t) => {
              const Icon = t.icon
              const isSelected = orderType === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOrderType(t.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    isSelected 
                      ? 'bg-brand-600 text-white shadow-sm' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>

          {/* Search & Category Pills */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari produk berdasarkan nama, kode SKU, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-brand-500 shadow-sm font-medium"
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2 ${
                    selectedCategory === cat
                      ? 'border-brand-500 bg-brand-500/15 text-brand-700 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                  }`}
                >
                  {cat === 'ALL' ? 'Semua Produk' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          {loadingProducts ? (
            <SkeletonList count={8} />
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 text-center glass-panel rounded-2xl p-8 border-2 border-slate-300 dark:border-slate-800">
              <Package className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Tidak ada produk ditemukan</p>
              <p className="text-xs text-slate-500 mt-1">Coba gunakan kata kunci pencarian yang lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredProducts.map((prod) => {
                const isOutOfStock = prod.type === 'physical' && prod.stock <= 0
                const inCart = items.find(i => i.id === prod.id)

                return (
                  <motion.div
                    key={prod.id}
                    whileHover={{ y: -3, transition: { type: 'spring', stiffness: 350 } }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => !isOutOfStock && handleProductClick(prod)}
                    className={`
                      relative p-4 rounded-2xl edge-card card-hover-interactive bg-white dark:bg-slate-900/90 flex flex-col justify-between 
                      cursor-pointer select-none transition-all border-2
                      ${inCart ? 'border-brand-500 ring-2 ring-brand-500/30' : 'border-slate-300 dark:border-slate-800'}
                      ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-950' : 'hover:border-brand-500'}
                    `}
                  >
                    {inCart && (
                      <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-brand-600 text-white font-black text-xs flex items-center justify-center shadow">
                        {inCart.qty}
                      </span>
                    )}

                    <div>
                      {/* Category Logo & Type Badge */}
                      <div className="flex items-center justify-between mb-2.5">
                        <CategoryIcon 
                          category={prod.metadata?.category} 
                          name={prod.name} 
                          size="sm" 
                        />
                        {prod.type === 'service' ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/30">
                            Jasa
                          </span>
                        ) : (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            prod.stock <= 0
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30'
                              : prod.stock <= 5 
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30' 
                              : 'bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                          }`}>
                            {prod.stock <= 0 ? 'Habis' : `Stok: ${prod.stock}`}
                          </span>
                        )}
                      </div>

                      {/* Name */}
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug">
                        {prod.name}
                      </h4>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                        {prod.metadata?.category || 'Umum'}
                      </p>
                    </div>

                    {/* Price & Action */}
                    <div className="mt-4 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-sm font-black text-slate-900 dark:text-white font-mono">
                        {formatRupiah(prod.price)}
                      </span>
                      <div className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/5 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-white hover:bg-brand-600 transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>

        {/* ========================================================== */}
        {/* KANAN: FLOATING CART PANEL DENGAN FITUR REALITAS LENGKAP    */}
        {/* ========================================================== */}
        <div className="lg:col-span-5 xl:col-span-4 sticky top-20">
          <GlassCard className="p-5 flex flex-col justify-between min-h-[580px] shadow-google-md border-2 border-slate-300 dark:border-slate-800">
            <div>
              {/* Header Cart */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/30">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Keranjang Pesanan</h3>
                    <p className="text-[11px] text-slate-500 font-semibold">{totalItemCount} item • Mode: {orderType.toUpperCase()}</p>
                  </div>
                </div>

                {items.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Data Pelanggan & Meja (Fitur Realitas POS) */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Nama Pemesan:
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Pelanggan"
                    className="w-full text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    {orderType === 'dine_in' ? 'Nomor Meja:' : 'No. Resi/Keterangan:'}
                  </label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="Meja 01"
                    className="w-full text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Cart Items List */}
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {items.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 dark:text-slate-500 text-xs space-y-1.5">
                    <ShoppingCart className="w-8 h-8 mx-auto opacity-30" />
                    <p className="font-bold">Keranjang masih kosong.</p>
                    <p className="text-[11px] opacity-70">Pilih menu/produk dari katalog untuk mulai transaksi.</p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="flex-1 min-w-0">
                        <h5 className="font-extrabold text-slate-900 dark:text-white truncate">{item.name}</h5>
                        <p className="text-[11px] text-brand-700 dark:text-brand-300 font-mono font-bold">
                          {formatRupiah(item.price)}
                        </p>
                      </div>

                      {/* Quantity Controller (+ / -) */}
                      <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-300 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="w-5 h-5 rounded bg-black/5 dark:bg-white/5 hover:bg-black/10 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center font-black text-slate-900 dark:text-white font-mono">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="w-5 h-5 rounded bg-black/5 dark:bg-white/5 hover:bg-black/10 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Subtotal Item */}
                      <div className="text-right min-w-[65px]">
                        <span className="font-black text-slate-900 dark:text-white font-mono">
                          {formatRupiah(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Cart Footer: Diskon, Pajak PPN 11%, Subtotal, Total */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 mt-3 space-y-2.5">
              
              {/* Opsi Diskon & PPN 11% */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Diskon Selector */}
                <div className="flex items-center justify-between p-2 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-600 dark:text-slate-400">Diskon:</span>
                  <select
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Number(e.target.value))}
                    className="font-bold text-xs bg-transparent text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="10">10%</option>
                    <option value="15">15%</option>
                    <option value="20">20%</option>
                  </select>
                </div>

                {/* Pajak PPN 11% Toggle */}
                <div 
                  onClick={() => setTaxEnabled(!taxEnabled)}
                  className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer select-none transition-all ${
                    taxEnabled 
                      ? 'border-brand-500 bg-brand-500/15 text-brand-700 dark:text-brand-300 font-bold' 
                      : 'border-slate-200 dark:border-slate-800 bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className="font-bold">PPN 11%:</span>
                  <span className="text-[11px] font-bold">{taxEnabled ? 'AKTIF' : 'NONAKTIF'}</span>
                </div>
              </div>

              {/* Rincian Angka */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal ({totalItemCount} item):</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{formatRupiah(subtotalAmount)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>Diskon ({discountPercent}%):</span>
                    <span className="font-mono">- {formatRupiah(discountAmount)}</span>
                  </div>
                )}

                {taxEnabled && (
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>PPN (11%):</span>
                    <span className="font-mono font-bold">+ {formatRupiah(taxAmount)}</span>
                  </div>
                )}

                {orderType === 'delivery' && deliveryFee > 0 && (
                  <div className="flex justify-between text-brand-700 dark:text-brand-300 font-bold">
                    <span>Ongkir Kurir (GPS):</span>
                    <span className="font-mono">+ {formatRupiah(deliveryFee)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-black text-slate-900 dark:text-white">Total Tagihan:</span>
                  <span className="text-2xl font-black text-brand-700 dark:text-brand-300 font-mono">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full text-base py-3.5 font-black shadow-google-sm"
                disabled={items.length === 0}
                onClick={() => setIsCheckoutModal(true)}
                icon={DollarSign}
              >
                Bayar Sekarang (Fase 4 Checkout)
              </Button>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* MODAL Catat Pengeluaran Laci (Petty Cash) */}
      <Modal
        isOpen={isExpenseModal}
        onClose={() => setIsExpenseModal(false)}
        title="Catat Pengeluaran Kas Laci"
        subtitle="Mencatat pengeluaran operasional toko selama jam kerja shift"
      >
        <form onSubmit={handleAddExpense} className="space-y-4">
          <Input
            label="Nominal Pengeluaran"
            type="number"
            prefix="Rp"
            placeholder="Contoh: 15000"
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
            required
          />
          <Input
            label="Keterangan Pengeluaran"
            placeholder="Contoh: Beli es batu kristal, bayar galon air"
            value={expenseNote}
            onChange={(e) => setExpenseNote(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="danger"
            size="lg"
            className="w-full font-bold"
          >
            Simpan Pengeluaran Laci
          </Button>
        </form>
      </Modal>

      {/* MODAL 1: Open Shift Modal */}
      <OpenShiftModal
        isOpen={isOpenShiftModal}
        onShiftOpened={() => setIsOpenShiftModal(false)}
      />

      {/* MODAL 2: Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutModal}
        onClose={() => setIsCheckoutModal(false)}
        onSuccess={() => loadData()}
      />

      {/* MODAL 3: Closing Shift Modal */}
      <ClosingShiftModal
        isOpen={isClosingModal}
        onClose={() => setIsClosingModal(false)}
        onShiftClosed={() => setIsClosingModal(false)}
      />
    </div>
  )
}

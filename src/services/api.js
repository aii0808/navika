import {
  getProductsFromSQLite,
  saveProductToSQLite,
  deleteProductFromSQLite,
  saveStoreToSQLite,
  getActiveShiftFromSQLite,
  getAllShiftsFromSQLite,
  openShiftInSQLite,
  updateShiftExpenseInSQLite,
  closeShiftInSQLite,
  createTransactionInSQLite,
  getTransactionsFromSQLite,
  getDeliveriesFromSQLite,
  saveDeliveryToSQLite,
  updateDeliveryStatusInSQLite,
  clearDeliveriesInSQLite,
  resetFinancialDataInSQLite,
  getSqliteDB
} from './sqlite'
import { BUSINESS_PRESETS } from './businessTemplates'

const INITIAL_SEED = {
  tenant: {
    id: 'toko-fnb',
    name: 'Kopi & Kuliner Batang Agam',
    business_category: 'fnb',
    theme_color: 'emerald',
    is_dark_mode: true,
    metadata: {
      address: 'Kawasan Wisata RTH Batang Agam, Payakumbuh Barat',
      phone: '081267894321',
      tagline: 'Cita Rasa Kopi & Kuliner Tradisi Payakumbuh',
      receipt_footer: 'Terima kasih atas kunjungan Anda!'
    }
  },
  products: BUSINESS_PRESETS.fnb.products.map(p => ({
    ...p,
    tenant_id: 'toko-fnb',
    metadata: { category: p.category, sku: p.sku, unit: p.unit, icon: p.icon }
  }))
}

const getLocalData = (key, defaultVal) => {
  try {
    const raw = localStorage.getItem(`navika_${key}`)
    return raw ? JSON.parse(raw) : defaultVal
  } catch (e) {
    return defaultVal
  }
}

const setLocalData = (key, data) => {
  try {
    localStorage.setItem(`navika_${key}`, JSON.stringify(data))
  } catch (e) {
    console.error('Storage error:', e)
  }
}

// Inisialisasi awal localStorage jika kosong
if (!localStorage.getItem('navika_tenant')) {
  setLocalData('tenant', INITIAL_SEED.tenant)
  setLocalData('products', INITIAL_SEED.products)
  setLocalData('shifts', [])
  setLocalData('transactions', [])
}

// ==========================================
// 1. TENANT & PENGATURAN TOKO
// ==========================================
export const getTenantData = async () => {
  try {
    const db = await getSqliteDB()
    const res = db.exec(`SELECT * FROM toko LIMIT 1`)
    if (res && res.length > 0 && res[0].values.length > 0) {
      const cols = res[0].columns
      const row = res[0].values[0]
      const t = {}
      cols.forEach((c, idx) => { t[c] = row[idx] })

      const tenantObj = {
        id: t.id,
        name: t.nama_usaha,
        business_category: t.kategori_usaha,
        theme_color: t.warna_tema,
        is_dark_mode: Boolean(t.mode_gelap),
        currency: t.mata_uang || 'IDR',
        metadata: {
          address: t.alamat,
          phone: t.telepon,
          tagline: t.tagline,
          receipt_footer: t.catatan_struk,
          promo_banner: t.teks_promo,
          logo_url: t.logo_url,
          payment: {
            bank_name: t.nama_bank,
            bank_account_number: t.no_rekening,
            bank_account_holder: t.pemilik_rekening,
            ewallet_name: t.ewallet_name,
            ewallet_number: t.ewallet_number,
            qrisImage: t.qris_image
          }
        }
      }
      setLocalData('tenant', tenantObj)
      return tenantObj
    }
  } catch (err) {
    console.warn('Gagal ambil data toko dari SQLite:', err)
  }
  return getLocalData('tenant', INITIAL_SEED.tenant)
}

export const updateTenantData = async (tenantData) => {
  setLocalData('tenant', tenantData)
  try {
    await saveStoreToSQLite(tenantData)
  } catch (err) {
    console.warn('Simpan toko ke SQLite notice:', err.message)
  }
  return tenantData
}

// ==========================================
// 2. PRODUK & INVENTORI
// ==========================================
export const getProducts = async (tenantId) => {
  try {
    const prods = await getProductsFromSQLite(tenantId)
    if (prods && prods.length > 0) {
      setLocalData('products', prods)
      return prods
    }
  } catch (err) {
    console.warn('Ambil produk dari SQLite notice:', err)
  }
  return getLocalData('products', INITIAL_SEED.products)
}

export const addProduct = async (product) => {
  const newProduct = {
    ...product,
    id: product.id || `prod-${Date.now()}`,
    tenant_id: product.tenant_id || getLocalData('tenant', INITIAL_SEED.tenant).id,
    created_at: new Date().toISOString()
  }

  const current = getLocalData('products', INITIAL_SEED.products)
  setLocalData('products', [newProduct, ...current])

  try {
    await saveProductToSQLite(newProduct)
  } catch (sqlErr) {
    console.warn('SQLite insert warning:', sqlErr)
  }

  return newProduct
}

export const updateProduct = async (id, updatedFields) => {
  const current = getLocalData('products', INITIAL_SEED.products)
  const updated = current.map(p => p.id === id ? { ...p, ...updatedFields } : p)
  setLocalData('products', updated)

  const found = updated.find(p => p.id === id)
  if (found) {
    try {
      await saveProductToSQLite(found)
    } catch (e) {}
  }

  return found
}

export const deleteProduct = async (id) => {
  const current = getLocalData('products', INITIAL_SEED.products)
  setLocalData('products', current.filter(p => p.id !== id))

  try {
    await deleteProductFromSQLite(id)
  } catch (err) {
    console.warn('Hapus produk SQLite notice:', err.message)
  }

  return true
}

// ==========================================
// 3. SHIFT KASIR (LACI KAS)
// ==========================================
export const getActiveShift = async (cashierId) => {
  try {
    const active = await getActiveShiftFromSQLite(cashierId)
    if (active) return active
  } catch (e) {}

  const shifts = getLocalData('shifts', [])
  return shifts.find(s => s.cashier_id === cashierId && s.status === 'open') || null
}

export const getAllShifts = async () => {
  try {
    const list = await getAllShiftsFromSQLite()
    if (list && list.length > 0) {
      setLocalData('shifts', list)
      return list
    }
  } catch (e) {}

  return getLocalData('shifts', [])
}

export const openNewShift = async ({ cashierId, cashierName, startCash }) => {
  const tenant = getLocalData('tenant', INITIAL_SEED.tenant)
  const newShift = {
    id: `shift-${Date.now()}`,
    tenant_id: tenant.id,
    cashier_id: cashierId,
    cashier_name: cashierName,
    start_cash: Number(startCash) || 0,
    end_cash: null,
    total_sales: 0,
    total_expenses: 0,
    expenses: [],
    expected_cash: Number(startCash) || 0,
    difference: 0,
    status: 'open',
    opened_at: new Date().toISOString(),
    closed_at: null
  }

  const shifts = getLocalData('shifts', [])
  setLocalData('shifts', [newShift, ...shifts])

  try {
    await openShiftInSQLite(newShift)
  } catch (e) {
    console.warn('Buka shift SQLite notice:', e.message)
  }

  return newShift
}

export const addShiftExpense = async (shiftId, amount, note) => {
  const shifts = getLocalData('shifts', [])
  const numAmount = Number(amount) || 0

  let updatedShift = null
  const updatedShifts = shifts.map(s => {
    if (s.id === shiftId) {
      const expensesList = s.expenses || []
      const newExpense = {
        id: `exp-${Date.now()}`,
        amount: numAmount,
        note: note || 'Pengeluaran Kas Kecil',
        time: new Date().toISOString()
      }
      const newTotalExpenses = (Number(s.total_expenses) || 0) + numAmount
      const newExpected = (Number(s.start_cash) || 0) + (Number(s.total_sales) || 0) - newTotalExpenses

      updatedShift = {
        ...s,
        total_expenses: newTotalExpenses,
        expenses: [newExpense, ...expensesList],
        expected_cash: newExpected
      }
      return updatedShift
    }
    return s
  })

  setLocalData('shifts', updatedShifts)

  if (updatedShift) {
    try {
      await updateShiftExpenseInSQLite(shiftId, updatedShift.total_expenses, updatedShift.expenses)
    } catch (e) {}
  }

  return updatedShift
}

export const closeShift = async ({ shiftId, endCash, expectedCash, difference }) => {
  const shifts = getLocalData('shifts', [])
  let closedShift = null

  const updatedShifts = shifts.map(s => {
    if (s.id === shiftId) {
      closedShift = {
        ...s,
        end_cash: Number(endCash),
        expected_cash: Number(expectedCash),
        difference: Number(difference),
        status: 'closed',
        closed_at: new Date().toISOString()
      }
      return closedShift
    }
    return s
  })

  setLocalData('shifts', updatedShifts)

  try {
    await closeShiftInSQLite(shiftId, Number(endCash), Number(expectedCash), Number(difference))
  } catch (e) {
    console.warn('Tutup shift SQLite notice:', e.message)
  }

  return closedShift
}

// ==========================================
// 4. TRANSAKSI POS & CHECKOUT
// ==========================================
export const createTransaction = async ({
  id,
  cashierId,
  cashierName,
  shiftId,
  items,
  subtotal,
  discount,
  tax,
  deliveryFee,
  totalAmount,
  paidAmount,
  changeAmount,
  paymentMethod = 'cash',
  orderType = 'dine_in',
  customerName = 'Pelanggan Umum',
  tableNumber = '-'
}) => {
  const tenant = getLocalData('tenant', INITIAL_SEED.tenant)
  const txId = id || `NVK/${new Date().toISOString().slice(0, 10).replace(/-/g, '')}/${Date.now().toString().slice(-4)}`

  const newTx = {
    id: txId,
    tenant_id: tenant.id,
    cashier_id: cashierId,
    cashier_name: cashierName,
    shift_id: shiftId,
    customerName: customerName,
    tableNumber: tableNumber,
    orderType: orderType,
    payment_method: paymentMethod,
    subtotal: subtotal || totalAmount,
    discount: discount || 0,
    tax: tax || 0,
    deliveryFee: deliveryFee || 0,
    total_amount: totalAmount,
    paid_amount: paidAmount,
    change_amount: changeAmount,
    status: 'Paid',
    items: items,
    created_at: new Date().toISOString()
  }

  // Simpan ke localStorage
  const txs = getLocalData('transactions', [])
  setLocalData('transactions', [newTx, ...txs])

  // Potong stok produk di localStorage
  const products = getLocalData('products', INITIAL_SEED.products)
  const updatedProducts = products.map(prod => {
    const matched = items.find(i => i.id === prod.id)
    if (matched && prod.type === 'physical') {
      return { ...prod, stock: Math.max(0, prod.stock - matched.qty) }
    }
    return prod
  })
  setLocalData('products', updatedProducts)

  // Update total sales di active shift
  if (shiftId) {
    const shifts = getLocalData('shifts', [])
    const updatedShifts = shifts.map(s => {
      if (s.id === shiftId) {
        const curSales = Number(s.total_sales || 0) + Number(totalAmount)
        const curExp = Number(s.start_cash || 0) + curSales - Number(s.total_expenses || 0)
        return { ...s, total_sales: curSales, expected_cash: curExp }
      }
      return s
    })
    setLocalData('shifts', updatedShifts)
  }

  // Simpan ke SQLite
  try {
    await createTransactionInSQLite(newTx)
  } catch (e) {
    console.warn('Gagal simpan transaksi ke SQLite:', e)
  }

  return newTx
}

export const getTransactions = async () => {
  try {
    const list = await getTransactionsFromSQLite()
    if (list && list.length > 0) {
      setLocalData('transactions', list)
      return list
    }
  } catch (e) {}

  return getLocalData('transactions', [])
}

// ==========================================
// 5. PENGIRIMAN & LOGISTIK KURIR
// ==========================================
export const getDeliveryOrders = async () => {
  try {
    const list = await getDeliveriesFromSQLite()
    if (list && list.length > 0) {
      setLocalData('delivery_orders', list)
      return list
    }
  } catch (e) {}
  return getLocalData('delivery_orders', [])
}

export const saveDeliveryOrder = async (order) => {
  const current = getLocalData('delivery_orders', [])
  setLocalData('delivery_orders', [order, ...current])
  try {
    await saveDeliveryToSQLite(order)
  } catch (e) {}
  return order
}

export const updateDeliveryOrderStatus = async (orderId, newStatus) => {
  const current = getLocalData('delivery_orders', [])
  const updated = current.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
  setLocalData('delivery_orders', updated)
  try {
    await updateDeliveryStatusInSQLite(orderId, newStatus)
  } catch (e) {}
  return updated
}

export const clearDeliveryOrders = async () => {
  setLocalData('delivery_orders', [])
  try {
    await clearDeliveriesInSQLite()
  } catch (e) {}
}

// ==========================================
// 6. RESET DATA KEUANGAN
// ==========================================
export const resetFinancialData = async () => {
  setLocalData('transactions', [])
  setLocalData('shifts', [])
  try {
    await resetFinancialDataInSQLite()
  } catch (e) {
    console.warn('Reset SQLite financial data notice:', e)
  }
}

import { create } from 'zustand'

export const useCartStore = create((set, get) => ({
  items: [],
  orderType: 'dine_in', // 'dine_in', 'take_away', 'delivery'
  tableNumber: 'Meja 01',
  customerName: 'Pelanggan Umum',
  note: '',
  discountPercent: 0,
  taxEnabled: false, // PPN 11%
  deliveryFee: 0,

  setOrderType: (type) => set({ orderType: type }),
  setTableNumber: (table) => set({ tableNumber: table }),
  setCustomerName: (name) => set({ customerName: name }),
  setNote: (note) => set({ note: note }),
  setDiscountPercent: (pct) => set({ discountPercent: Number(pct) || 0 }),
  setTaxEnabled: (enabled) => set({ taxEnabled: !!enabled }),
  setDeliveryFee: (fee) => set({ deliveryFee: Number(fee) || 0 }),

  addItem: (product) => {
    const items = get().items
    const existingIndex = items.findIndex((i) => i.id === product.id)

    if (existingIndex > -1) {
      if (product.type === 'physical' && items[existingIndex].qty >= product.stock) {
        return false // Melebihi stok
      }
      const updated = [...items]
      updated[existingIndex].qty += 1
      set({ items: updated })
      return true
    } else {
      if (product.type === 'physical' && product.stock <= 0) {
        return false // Stok habis
      }
      set({ items: [...items, { ...product, qty: 1 }] })
      return true
    }
  },

  removeItem: (id) => {
    set({ items: get().items.filter((i) => i.id !== id) })
  },

  updateQty: (id, delta) => {
    const items = get().items
    const updated = items
      .map((item) => {
        if (item.id === id) {
          const newQty = item.qty + delta
          if (newQty <= 0) return null
          if (item.type === 'physical' && newQty > item.stock) return item
          return { ...item, qty: newQty }
        }
        return item
      })
      .filter(Boolean)
    set({ items: updated })
  },

  clearCart: () => set({ 
    items: [], 
    customerName: 'Pelanggan Umum', 
    tableNumber: 'Meja 01', 
    note: '', 
    discountPercent: 0, 
    taxEnabled: false, 
    deliveryFee: 0 
  }),

  getSubtotal: () => {
    return get().items.reduce((acc, item) => acc + item.price * item.qty, 0)
  },

  getDiscount: () => {
    const subtotal = get().getSubtotal()
    const pct = get().discountPercent
    if (!pct || pct <= 0) return 0
    return Math.round((subtotal * pct) / 100)
  },

  getTax: () => {
    if (!get().taxEnabled) return 0
    const subtotalAfterDiscount = get().getSubtotal() - get().getDiscount()
    return Math.round((subtotalAfterDiscount * 11) / 100) // PPN 11%
  },

  getTotal: () => {
    const subtotal = get().getSubtotal()
    const discount = get().getDiscount()
    const tax = get().getTax()
    const delivery = get().deliveryFee
    return Math.max(0, subtotal - discount + tax + delivery)
  },

  getItemCount: () => {
    return get().items.reduce((acc, item) => acc + item.qty, 0)
  }
}))

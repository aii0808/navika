import React, { useState, useEffect } from 'react'
import { 
  Navigation as NavigationIcon, 
  Truck, 
  MapPin, 
  Bike, 
  Package, 
  Send, 
  Phone, 
  CheckCircle,
  Clock,
  Printer,
  Plus,
  MessageCircle,
  ExternalLink,
  Search,
  Filter,
  Check,
  RotateCcw,
  AlertCircle,
  Trash2
} from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { NavikaMap, PAYAKUMBUH_AREAS } from '../../components/navigation/NavikaMap'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { sound } from '../../utils/sound'
import { formatRupiah } from '../../utils/format'
import { getDeliveryOrders, saveDeliveryOrder, updateDeliveryOrderStatus, clearDeliveryOrders } from '../../services/api'

const INITIAL_DELIVERY_ORDERS = [
  {
    id: 'DLV-101',
    recipient: 'Ibu Rahmawati (Kafe Batang Agam)',
    phone: '081267894321',
    address: 'Jl. Soekarno-Hatta No. 42, Dekat RTH Batang Agam, Payakumbuh',
    category: 'fnb',
    items: '2x Matcha Latte Artisan, 1x Croissant Butter Paris',
    courier: 'Randi Pratama (Armada Motor Batang Agam)',
    status: 'On The Way',
    distance: '1.8 KM',
    coords: { lat: -0.2285, lng: 100.6345 }
  },
  {
    id: 'DLV-102',
    recipient: 'Butik Busana Minang Indah',
    phone: '081374561234',
    address: 'Kawasan Pasar Ibuh / Jembatan Ratapan Ibu, Payakumbuh Kota',
    category: 'retail',
    items: '3x Kemeja Linen Casual, 2x Celana Chino Pria',
    courier: 'Hendra Wijaya (Armada Van Payakumbuh)',
    status: 'Siap Kirim',
    distance: '2.5 KM',
    coords: { lat: -0.2235, lng: 100.6330 }
  },
  {
    id: 'DLV-103',
    recipient: 'Bengkel Mandiri Jaya',
    phone: '085266778899',
    address: 'Jl. Tan Malaka, Balai Batimah, Payakumbuh Utara',
    category: 'jasa',
    items: '1x Layanan Servis Mesin Kopi On-Site',
    courier: 'Rian Saputra (Teknisi Lapangan Payakumbuh)',
    status: 'Siap Kirim',
    distance: '3.6 KM',
    coords: { lat: -0.2080, lng: 100.6350 }
  },
  {
    id: 'DLV-104',
    recipient: 'Bapak H. Syamsul Bahri',
    phone: '081299887766',
    address: 'Jl. Sudirman No. 18, Dekat Tugu Adipura, Payakumbuh',
    category: 'fnb',
    items: '5x Nasi Kotak Rendang Spesial, 5x Es Teh Manis',
    courier: 'Fajar Maulana (Armada Motor Express)',
    status: 'Selesai',
    distance: '1.2 KM',
    coords: { lat: -0.2248, lng: 100.6318 }
  }
]

export const NavigationPage = ({ onPrintSuratJalan }) => {
  const { tenant } = useAuth()
  const { toast } = useToast()

  // Ambil data antrian tersimpan (tanpa dummy statis)
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('navika_delivery_orders')
      if (saved) {
        const parsed = JSON.parse(saved)
        // Bersihkan data dummy contoh awal (DLV-101 .. DLV-104) agar data riil
        const clean = parsed.filter(o => !['DLV-101', 'DLV-102', 'DLV-103', 'DLV-104'].includes(o.id))
        return clean
      }
      return []
    } catch (e) {
      return []
    }
  })

  const [selectedOrderId, setSelectedOrderId] = useState(() => {
    try {
      const saved = localStorage.getItem('navika_delivery_orders')
      if (saved) {
        const parsed = JSON.parse(saved)
        const clean = parsed.filter(o => !['DLV-101', 'DLV-102', 'DLV-103', 'DLV-104'].includes(o.id))
        return clean[0]?.id || null
      }
      return null
    } catch (e) {
      return null
    }
  })
  const [filterStatus, setFilterStatus] = useState('ALL') // 'ALL' | 'Siap Kirim' | 'On The Way' | 'Selesai'
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Form State untuk Tambah Tugas Antar Baru
  const [newRecipient, setNewRecipient] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newAddress, setNewAddress] = useState(PAYAKUMBUH_AREAS[0]?.name || '')
  const [newItems, setNewItems] = useState('')
  const [newCourier, setNewCourier] = useState('Randi Pratama (Armada Motor Batang Agam)')
  const [selectedAreaIndex, setSelectedAreaIndex] = useState(0)

  // Muat data tugas pengiriman dari database SQLite
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getDeliveryOrders()
        if (data && data.length > 0) {
          setOrders(data)
          if (!selectedOrderId) setSelectedOrderId(data[0].id)
        }
      } catch (e) {}
    }
    fetchOrders()
  }, [])

  // Simpan perubahan orders ke SQLite dan localStorage
  const saveOrders = (updated) => {
    setOrders(updated)
    try {
      localStorage.setItem('navika_delivery_orders', JSON.stringify(updated))
    } catch (e) {}
  }

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || orders[0]

  // Ganti Status Pengantaran (Workflow: Siap Kirim -> On The Way -> Selesai)
  const handleUpdateStatus = async (orderId, newStatus) => {
    sound.playNavClick()
    const updated = await updateDeliveryOrderStatus(orderId, newStatus)
    setOrders(updated)
    toast.success(`Status pesanan ${orderId} diubah menjadi "${newStatus}"`)
  }

  // Kirim WhatsApp Otomatis ke Pelanggan / Kurir
  const handleSendWhatsApp = (order) => {
    sound.playNavClick()
    const cleanPhone = order.phone.replace(/\D/g, '').replace(/^0/, '62')
    const message = encodeURIComponent(
      `Halo Bapak/Ibu ${order.recipient}, pesanan Anda (${order.id}) dari ${tenant?.name || 'Navika Store'} sedang dikirim oleh kurir ${order.courier}.\n\nAlamat Tujuan: ${order.address}\nRincian: ${order.items}\n\nTitik GPS telah dikunci via sistem navigasi NAVIKA. Terima kasih!`
    )
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank')
  }

  // Tambah Tugas Pengantaran Baru
  const handleCreateOrder = async (e) => {
    e.preventDefault()
    if (!newRecipient.trim() || !newItems.trim()) {
      toast.warning('Nama penerima dan rincian barang wajib diisi!')
      return
    }

    const area = PAYAKUMBUH_AREAS[selectedAreaIndex] || PAYAKUMBUH_AREAS[0]
    const newId = `DLV-${Math.floor(100 + Math.random() * 900)}`

    const newOrderObj = {
      id: newId,
      recipient: newRecipient,
      phone: newPhone || '081234567890',
      address: newAddress || area.name,
      category: tenant?.business_category || 'fnb',
      items: newItems,
      courier: newCourier,
      status: 'Siap Kirim',
      distance: '2.1 KM',
      coords: { lat: area.lat, lng: area.lng }
    }

    await saveDeliveryOrder(newOrderObj)
    const updated = [newOrderObj, ...orders]
    setOrders(updated)
    setSelectedOrderId(newId)
    setIsAddModalOpen(false)

    // Reset Form
    setNewRecipient('')
    setNewPhone('')
    setNewItems('')
    sound.playSuccessTing()
    toast.success(`Tugas pengiriman ${newId} berhasil dibuat dan disimpan ke database SQLite!`)
  }

  // Bersihkan Seluruh Antrian Pengiriman
  const handleClearAllOrders = async () => {
    await clearDeliveryOrders()
    setOrders([])
    setSelectedOrderId(null)
    toast.info('Seluruh antrian pengiriman telah dibersihkan.')
  }

  // Filter List
  const filteredOrders = orders.filter(order => {
    const matchStatus = filterStatus === 'ALL' || order.status === filterStatus
    const matchSearch = order.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        order.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        order.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchStatus && matchSearch
  })

  // Hitung Metrik Ringkasan
  const onTheWayCount = orders.filter(o => o.status === 'On The Way').length
  const pendingCount = orders.filter(o => o.status === 'Siap Kirim').length
  const completedCount = orders.filter(o => o.status === 'Selesai').length

  return (
    <div className="space-y-5">
      {/* Header & KPI Summary Ringkasan Realistis */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-burgundy-500/15 text-burgundy-700 dark:text-burgundy-300 border border-burgundy-500/30 flex-shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Pusat Kendali Pengiriman & Logistik (Dispatch Hub)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Kelola rute armada kurir, pantau titik antar di Payakumbuh & Batang Agam, dan kirim konfirmasi WhatsApp otomatis ke pelanggan.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsAddModalOpen(true)}
            className="font-bold shadow-google-sm"
          >
            Buat Tugas Antar Baru
          </Button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Total Antrian</span>
          <span className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5 block">{orders.length} Tugas</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 block">Sedang Diantar (OTW)</span>
          <span className="text-xl font-black font-mono text-amber-600 dark:text-amber-400 mt-0.5 block">{onTheWayCount} Armada</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Siap Dikirim</span>
          <span className="text-xl font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5 block">{pendingCount} Pesanan</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
          <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">Selesai Terkirim</span>
          <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 block">{completedCount} Sukses</span>
        </div>
      </div>

      {/* Main Grid: Map di Kiri + Antrian Logistik Interaktif di Kanan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kolom Peta Leaflet Utama */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <GlassCard className="p-4">
            <NavikaMap 
              height="560px" 
              storeName={tenant?.name || 'Toko Utama'} 
              selectedOrder={selectedOrder}
            />
          </GlassCard>
        </div>

        {/* Kolom Kanan: Antrian Pengiriman Interaktif Realistis */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <GlassCard className="p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Daftar Antrian Kurir
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                  {filteredOrders.length} Pesanan
                </span>
                {orders.length > 0 && (
                  <button
                    onClick={handleClearAllOrders}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                    title="Bersihkan Semua Antrian"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Pencarian & Filter Tab Status */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari penerima, alamat, atau ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-medium rounded-xl pl-8 pr-3 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Status Filter Tabs */}
              <div className="flex gap-1 overflow-x-auto pb-1 text-[11px]">
                {['ALL', 'Siap Kirim', 'On The Way', 'Selesai'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition-all ${
                      filterStatus === st 
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' 
                        : 'bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-black/10'
                    }`}
                  >
                    {st === 'ALL' ? 'Semua' : st}
                  </button>
                ))}
              </div>
            </div>

            {/* List Tugas Antrian Pengiriman */}
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {filteredOrders.length === 0 ? (
                <div className="py-10 px-4 text-center glass-panel rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-brand-500/15 text-brand-700 dark:text-brand-300 flex items-center justify-center mx-auto border border-brand-500/25">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">Tidak Ada Antrian Pengiriman</h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                      Semua pengiriman telah selesai atau belum ada pesanan baru. Klik tombol "+ Buat Tugas Antar" untuk menugaskan kurir.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Plus}
                    onClick={() => setIsAddModalOpen(true)}
                    className="font-bold text-xs mx-auto"
                  >
                    Buat Tugas Antar Baru
                  </Button>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isSelected = selectedOrderId === order.id

                  return (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`
                        p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-xs space-y-2.5
                        ${isSelected 
                          ? 'border-brand-600 dark:border-brand-400 bg-brand-500/10 shadow-md' 
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'}
                      `}
                    >
                      {/* Baris Atas: ID & Status */}
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-slate-900 dark:text-white">
                          {order.id}
                        </span>
                        <Badge 
                          variant={order.status === 'On The Way' ? 'warning' : order.status === 'Selesai' ? 'success' : 'info'} 
                          size="sm"
                        >
                          {order.status}
                        </Badge>
                      </div>

                      {/* Info Penerima & Alamat Payakumbuh */}
                      <div>
                        <h5 className="font-extrabold text-slate-900 dark:text-white text-sm leading-snug">
                          {order.recipient}
                        </h5>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{order.address}</span>
                        </p>
                      </div>

                      {/* Detail Barang & Armada */}
                      <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-[11px] space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-slate-400">Rincian Barang:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{order.items}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-slate-400">Armada Kurir:</span>
                          <span className="font-bold text-brand-700 dark:text-brand-300 truncate max-w-[150px]">{order.courier}</span>
                        </div>
                      </div>

                      {/* Tombol Aksi Operasional Realistis */}
                      <div className="pt-1.5 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        {/* Ubah Status Cepat */}
                        <div className="flex items-center gap-1">
                          {order.status !== 'On The Way' && order.status !== 'Selesai' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleUpdateStatus(order.id, 'On The Way')
                              }}
                              className="px-2 py-1 rounded-lg bg-amber-500 text-white font-bold hover:bg-amber-600 transition-colors shadow-xs"
                              title="Tandai kurir mulai jalan"
                            >
                              Jalan (OTW)
                            </button>
                          )}

                          {order.status === 'On The Way' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleUpdateStatus(order.id, 'Selesai')
                              }}
                              className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors shadow-xs"
                              title="Tandai pesanan berhasil diantar"
                            >
                              ✓ Selesai
                            </button>
                          )}

                          {order.status === 'Selesai' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleUpdateStatus(order.id, 'Siap Kirim')
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-300 transition-colors"
                              title="Reset status pengantaran"
                            >
                              <RotateCcw className="w-3 h-3 inline mr-1" />
                              Reset
                            </button>
                          )}
                        </div>

                        {/* WhatsApp Pelanggan & Cetak Surat Jalan */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleSendWhatsApp(order)
                            }}
                            className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition-colors font-bold flex items-center gap-1"
                            title="Kirim pesan WhatsApp otomatis ke pelanggan"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WA</span>
                          </button>

                          {onPrintSuratJalan && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onPrintSuratJalan(order)
                              }}
                              className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-black/10 transition-colors font-bold flex items-center gap-1"
                              title="Cetak dokumen resmi surat jalan kurir"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Surat Jalan</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Modal Buat Tugas Pengiriman Baru */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Buat Tugas Pengiriman Baru"
        subtitle="Entri pesanan antar barang/makanan ke wilayah Payakumbuh"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateOrder} className="space-y-3.5 pt-1">
          <Input
            label="Nama Penerima (Pelanggan)"
            placeholder="Contoh: Ibu Rahmawati"
            value={newRecipient}
            onChange={(e) => setNewRecipient(e.target.value)}
            required
          />

          <Input
            label="Nomor WhatsApp / Telepon"
            placeholder="Contoh: 081267894321"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Pilih Kawasan Tujuan (Payakumbuh & Batang Agam)
            </label>
            <select
              value={selectedAreaIndex}
              onChange={(e) => {
                const idx = Number(e.target.value)
                setSelectedAreaIndex(idx)
                setNewAddress(PAYAKUMBUH_AREAS[idx]?.name || '')
              }}
              className="w-full text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              {PAYAKUMBUH_AREAS.map((area, idx) => (
                <option key={idx} value={idx}>
                  {area.name} ({area.lat}, {area.lng})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Alamat Lengkap / Patokan"
            placeholder="Contoh: Jl. Soekarno-Hatta No. 42 Dekat Jembatan Batang Agam"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            required
          />

          <Input
            label="Rincian Barang yang Dikirim"
            placeholder="Contoh: 2x Kopi Susu Aren, 1x Box Donat"
            value={newItems}
            onChange={(e) => setNewItems(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Tugaskan Armada Kurir
            </label>
            <select
              value={newCourier}
              onChange={(e) => setNewCourier(e.target.value)}
              className="w-full text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              <option value="Randi Pratama (Armada Motor Batang Agam)">Randi Pratama (Armada Motor Batang Agam)</option>
              <option value="Hendra Wijaya (Armada Van Payakumbuh)">Hendra Wijaya (Armada Van Payakumbuh)</option>
              <option value="Fajar Maulana (Armada Motor Express)">Fajar Maulana (Armada Motor Express)</option>
              <option value="Rian Saputra (Teknisi Lapangan Payakumbuh)">Rian Saputra (Teknisi Lapangan Payakumbuh)</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <Button
              variant="secondary"
              type="button"
              onClick={() => setIsAddModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="primary"
              type="submit"
              icon={Plus}
              className="font-bold"
            >
              Simpan & Masukkan Antrian
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

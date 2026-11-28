import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { 
  Layers, 
  MapPin, 
  Navigation, 
  Compass, 
  Truck, 
  Search, 
  Copy, 
  Check, 
  Plus, 
  Minus,
  Crosshair,
  Store,
  Bike,
  Sliders,
  Save,
  LocateFixed,
  ExternalLink
} from 'lucide-react'
import { GlassCard } from '../ui/GlassCard'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { formatRupiah } from '../../utils/format'

// Tile Provider Layers (Semi-Satelit HD Google Maps dengan Label Lengkap & Street View)
const TILE_LAYERS = {
  hybrid: {
    name: 'Semi-Satelit HD (Label Lengkap)',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    options: {
      attribution: '&copy; Google Hybrid Maps (Satelit + Jalan & Tempat)',
      maxZoom: 20
    }
  },
  street: {
    name: 'Peta Jalan (Street View)',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }
  },
  satellite: {
    name: 'Satelit Alami',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    options: {
      attribution: 'Tiles &copy; Esri World Imagery',
      maxZoom: 19
    }
  }
}

// Preset Wilayah Acuan: Sumatera Barat (Payakumbuh & Kawasan Batang Agam)
export const PAYAKUMBUH_AREAS = [
  { name: 'Taman Batang Agam (Pusat RTH & Kuliner)', lat: -0.2285, lng: 100.6345 },
  { name: 'Pusat Kota / Tugu Adipura Payakumbuh', lat: -0.2248, lng: 100.6318 },
  { name: 'Pasar Ibuh / Jembatan Ratapan Ibu', lat: -0.2235, lng: 100.6330 },
  { name: 'Payakumbuh Barat (Koto Nan Ampek)', lat: -0.2332, lng: 100.6210 },
  { name: 'Payakumbuh Timur (Tiakar / Padang Tiakar)', lat: -0.2190, lng: 100.6480 },
  { name: 'Payakumbuh Utara (Balai Batimah / Lampasi)', lat: -0.2080, lng: 100.6350 },
  { name: 'Luhak / Batang Agam Hulu', lat: -0.2450, lng: 100.6400 }
]

export const NavikaMap = ({ 
  onSelectCoordinate, 
  height = '520px',
  storeName = 'Navika Hub Payakumbuh',
  selectedOrder = null
}) => {
  const { tenant } = useAuth()
  const { toast } = useToast()
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const activeTileLayerRef = useRef(null)
  const storeMarkerRef = useRef(null)
  const customerMarkerRef = useRef(null)
  const courierMarkerRef = useRef(null)
  const coverageCircleRef = useRef(null)
  const routePolylineRef = useRef(null)

  // Ambil titik koordinat toko tersimpan atau default Payakumbuh Batang Agam (-0.2285, 100.6345)
  const savedLocation = (() => {
    try {
      const raw = localStorage.getItem('navika_store_location')
      return raw ? JSON.parse(raw) : null
    } catch (e) {
      return null
    }
  })()

  const [currentLayer, setCurrentLayer] = useState('hybrid')
  const [storeCoords, setStoreCoords] = useState(savedLocation?.coords || { lat: -0.2285, lng: 100.6345 })
  const [coverageRadiusKm, setCoverageRadiusKm] = useState(savedLocation?.coverageRadius || 5)
  const [customerCoords, setCustomerCoords] = useState({ lat: -0.2248, lng: 100.6318 })
  const [courierCoords, setCourierCoords] = useState({ lat: -0.2260, lng: 100.6330 })
  const [distanceKm, setDistanceKm] = useState(1.8)
  const [deliveryFee, setDeliveryFee] = useState(10000)
  const [copiedCoords, setCopiedCoords] = useState(false)
  const [saveFeedback, setSaveFeedback] = useState('')

  // Mode Setting Admin
  const [showAdminPanel, setShowAdminPanel] = useState(false)
  const [clickMode, setClickMode] = useState('customer') // 'customer' | 'store'
  const [manualLat, setManualLat] = useState(String(storeCoords.lat))
  const [manualLng, setManualLng] = useState(String(storeCoords.lng))

  // Hitung Jarak Menggunakan Formula Haversine
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371 // Radius bumi dalam KM
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    const d = R * c
    return Number(d.toFixed(2))
  }

  // Sinkronisasi Interaktif saat Order di Antrian Logistik Dipilih
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedOrder?.coords) return

    const { lat, lng } = selectedOrder.coords
    const map = mapInstanceRef.current

    try {
      // 1. Terbang ke titik tujuan di peta
      map.flyTo([lat, lng], 15, { animate: true, duration: 1.2 })

      // 2. Update Marker Pelanggan & Popup
      if (customerMarkerRef.current) {
        customerMarkerRef.current.setLatLng([lat, lng])
        customerMarkerRef.current.bindPopup(
          `<div style="font-family: inherit; font-size: 11px; line-height: 1.4;">
            <div style="font-weight: 800; color: #0f172a; font-size: 13px;">${selectedOrder.recipient}</div>
            <div style="color: #64748b; margin-top: 2px;">${selectedOrder.address}</div>
            <div style="margin-top: 5px; padding: 4px 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
              <b>Pesanan:</b> ${selectedOrder.items}
            </div>
            <div style="margin-top: 4px; color: #b45309; font-weight: bold;">
              Armada: ${selectedOrder.courier} (${selectedOrder.status})
            </div>
          </div>`
        ).openPopup()
      }
      setCustomerCoords({ lat, lng })

      // 3. Posisikan Kurir di sepanjang rute perjalanan
      const midLat = (storeCoords.lat + lat) / 2
      const midLng = (storeCoords.lng + lng) / 2
      if (courierMarkerRef.current) {
        courierMarkerRef.current.setLatLng([midLat, midLng])
        courierMarkerRef.current.bindPopup(`<b>${selectedOrder.courier}</b><br/>Status: Mengantar Pesanan ${selectedOrder.id}`)
      }
      setCourierCoords({ lat: midLat, lng: midLng })

      // 4. Hitung Jarak & Ongkir
      const dist = calculateDistance(storeCoords.lat, storeCoords.lng, lat, lng)
      setDistanceKm(dist)
      setDeliveryFee(Math.max(8000, Math.round(dist * 3500)))

      // 5. Gambar Garis Rute (Polyline)
      if (routePolylineRef.current) {
        map.removeLayer(routePolylineRef.current)
      }
      const routeLine = L.polyline(
        [[storeCoords.lat, storeCoords.lng], [midLat, midLng], [lat, lng]],
        { color: '#b45309', weight: 4, dashArray: '6, 8', opacity: 0.9 }
      ).addTo(map)
      routePolylineRef.current = routeLine
    } catch (e) {
      console.warn('Map sync notice:', e.message)
    }
  }, [selectedOrder, storeCoords])

  // 1. Inisialisasi Map Leaflet SEKALI (Mounting Guard Anti-Crash)
  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return

    // Bersihkan id leaflet lama jika ada instance yang tertinggal
    if (container._leaflet_id) {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove()
        } catch (e) {}
        mapInstanceRef.current = null
      }
      delete container._leaflet_id
    }

    let map = null
    try {
      map = L.map(container, {
        center: [storeCoords.lat, storeCoords.lng],
        zoom: 14,
        zoomControl: false,
      })
      mapInstanceRef.current = map
    } catch (err) {
      console.warn('Map initialization guarded:', err)
      return
    }

    // Pasang Layer Tile
    const tileConf = TILE_LAYERS[currentLayer]
    const tileLayer = L.tileLayer(tileConf.url, tileConf.options).addTo(map)
    activeTileLayerRef.current = tileLayer

    // Kustom Ikon Store Pin (Burgundy Modern)
    const storeIcon = L.divIcon({
      html: `
        <div style="
          background: #881337;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 12px;
          border: 2.5px solid white;
          box-shadow: 0 6px 16px rgba(0,0,0,0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 19px;
        ">
          🏪
        </div>
      `,
      className: 'store-pin',
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    })

    // Kustom Ikon Customer Pin (Emerald Green)
    const customerIcon = L.divIcon({
      html: `
        <div style="
          background: #188038;
          color: white;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 2.5px solid white;
          box-shadow: 0 6px 14px rgba(0,0,0,0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
        ">
          📍
        </div>
      `,
      className: 'customer-pin',
      iconSize: [38, 38],
      iconAnchor: [19, 38]
    })

    // Kustom Ikon Kurir Pin (Amber Gold)
    const courierIcon = L.divIcon({
      html: `
        <div style="
          background: #b45309;
          color: white;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: 2.5px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
        ">
          🛵
        </div>
      `,
      className: 'courier-pin',
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    })

    // Marker Toko
    const storeMarker = L.marker([storeCoords.lat, storeCoords.lng], { 
      icon: storeIcon,
      draggable: true
    })
      .addTo(map)
      .bindPopup(`<b>${tenant?.name || storeName}</b><br/>Lokasi Acuan Toko (${tenant?.business_category?.toUpperCase() || 'UMKM'})<br/><small>Geser pin ini untuk sesuaikan titik toko</small>`)
    
    storeMarker.on('dragend', function(e) {
      const pos = e.target.getLatLng()
      updateStoreLocation(pos.lat, pos.lng)
    })
    storeMarkerRef.current = storeMarker

    // Area Coverage Radius Toko (KM)
    const coverageCircle = L.circle([storeCoords.lat, storeCoords.lng], {
      color: '#881337',
      fillColor: '#881337',
      fillOpacity: 0.12,
      weight: 2,
      radius: coverageRadiusKm * 1000
    }).addTo(map)
    coverageCircleRef.current = coverageCircle

    // Marker Kurir Armada (Kawasan Batang Agam)
    const courierMarker = L.marker([courierCoords.lat, courierCoords.lng], { icon: courierIcon })
      .addTo(map)
      .bindPopup(`<b>Kurir Navika Armada Batang Agam</b><br/>Status: Siap Mengantar Pesanan`)
    courierMarkerRef.current = courierMarker

    // Marker Pelanggan (Draggable)
    const customerMarker = L.marker([customerCoords.lat, customerCoords.lng], { 
      icon: customerIcon,
      draggable: true 
    })
      .addTo(map)
      .bindPopup(`<b>Titik Pengantaran Pelanggan</b><br/>Geser untuk hitung ongkir otomatis`)

    customerMarker.on('dragend', function(e) {
      const position = e.target.getLatLng()
      setCustomerCoords({ lat: position.lat, lng: position.lng })
      const dist = calculateDistance(storeCoords.lat, storeCoords.lng, position.lat, position.lng)
      setDistanceKm(dist)
      setDeliveryFee(Math.max(8000, Math.round(dist * 3500)))
      if (onSelectCoordinate) {
        onSelectCoordinate({ lat: position.lat, lng: position.lng, distance: dist })
      }
    })
    customerMarkerRef.current = customerMarker

    // Event Klik Peta: Menyesuaikan apakah sedang mode ubah Toko atau ubah Pelanggan
    map.on('click', function(e) {
      if (window.__navika_click_mode === 'store') {
        updateStoreLocation(e.latlng.lat, e.latlng.lng)
      } else {
        customerMarker.setLatLng(e.latlng)
        setCustomerCoords({ lat: e.latlng.lat, lng: e.latlng.lng })
        const dist = calculateDistance(storeCoords.lat, storeCoords.lng, e.latlng.lat, e.latlng.lng)
        setDistanceKm(dist)
        setDeliveryFee(Math.max(8000, Math.round(dist * 3500)))
        if (onSelectCoordinate) {
          onSelectCoordinate({ lat: e.latlng.lat, lng: e.latlng.lng, distance: dist })
        }
      }
    })

    // Invalidate Size untuk menjamin tiles tidak abu-abu / blank
    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.invalidateSize()
        } catch (e) {}
      }
    }, 250)

    const handleResize = () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.invalidateSize()
        } catch (e) {}
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', handleResize)
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove()
        } catch (e) {}
        mapInstanceRef.current = null
      }
      if (container && container._leaflet_id) {
        delete container._leaflet_id
      }
    }
  }, [])

  // Sync mode klik peta ke window global agar event listener map dapat membacanya
  useEffect(() => {
    window.__navika_click_mode = clickMode
  }, [clickMode])

  // Fungsi Update Titik Toko & Simpan
  const updateStoreLocation = (lat, lng) => {
    const newCoords = { lat: Number(Number(lat).toFixed(6)), lng: Number(Number(lng).toFixed(6)) }
    setStoreCoords(newCoords)
    setManualLat(String(newCoords.lat))
    setManualLng(String(newCoords.lng))

    if (storeMarkerRef.current) {
      storeMarkerRef.current.setLatLng([newCoords.lat, newCoords.lng])
    }
    if (coverageCircleRef.current) {
      coverageCircleRef.current.setLatLng([newCoords.lat, newCoords.lng])
    }
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([newCoords.lat, newCoords.lng], 14)
      mapInstanceRef.current.invalidateSize()
    }

    const dist = calculateDistance(newCoords.lat, newCoords.lng, customerCoords.lat, customerCoords.lng)
    setDistanceKm(dist)
    setDeliveryFee(Math.max(8000, Math.round(dist * 3500)))
  }

  // Simpan Pengaturan Titik Toko & Coverage oleh Admin
  const handleSaveStoreSettings = () => {
    const lat = Number(manualLat)
    const lng = Number(manualLng)
    if (isNaN(lat) || isNaN(lng)) {
      toast.error('Koordinat Latitude dan Longitude harus berupa angka yang valid.', 'Format Tidak Valid')
      return
    }

    updateStoreLocation(lat, lng)

    const storeConfig = {
      coords: { lat, lng },
      coverageRadius: coverageRadiusKm,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem('navika_store_location', JSON.stringify(storeConfig))
    
    // Update coverage circle radius
    if (coverageCircleRef.current) {
      coverageCircleRef.current.setRadius(coverageRadiusKm * 1000)
    }

    setSaveFeedback('Lokasi acuan toko & radius coverage berhasil disimpan!')
    toast.success('Titik acuan toko & radius jangkauan berhasil disimpan.')
    setTimeout(() => setSaveFeedback(''), 3000)
  }

  // Deteksi Lokasi GPS Asli Perangkat Admin
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      toast.warning('Perangkat Anda tidak mendukung deteksi lokasi otomatis.', 'GPS Tidak Tersedia')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateStoreLocation(pos.coords.latitude, pos.coords.longitude)
        toast.success('Titik toko berhasil disesuaikan dengan GPS Anda saat ini!')
      },
      (err) => {
        toast.info('Gagal mendeteksi lokasi GPS: ' + err.message + '. Menggunakan koordinat pusat Payakumbuh.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  // Ganti Layer Tile (Street / Satelit / Topo / Dark)
  const switchLayer = (layerKey) => {
    setCurrentLayer(layerKey)
    if (!mapInstanceRef.current) return

    try {
      if (activeTileLayerRef.current) {
        mapInstanceRef.current.removeLayer(activeTileLayerRef.current)
      }
      const tileConf = TILE_LAYERS[layerKey]
      const newLayer = L.tileLayer(tileConf.url, tileConf.options).addTo(mapInstanceRef.current)
      activeTileLayerRef.current = newLayer

      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize()
        }
      }, 100)
    } catch (e) {}
  }

  const copyCoordinates = () => {
    const text = `${customerCoords.lat.toFixed(6)}, ${customerCoords.lng.toFixed(6)}`
    navigator.clipboard.writeText(text)
    setCopiedCoords(true)
    setTimeout(() => setCopiedCoords(false), 2000)
  }

  return (
    <div className="space-y-3.5">
      {/* Control Bar: Layer Switcher & Tombol Buka Pengaturan Acuan Toko */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl glass-panel border border-slate-200 dark:border-white/10">
        {/* Layer View Tabs (Street, Satelit, Topo, Dark) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {Object.keys(TILE_LAYERS).map((key) => {
            const isSelected = currentLayer === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => switchLayer(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  isSelected 
                    ? 'border-brand-500 bg-brand-500/20 text-brand-700 dark:text-brand-300' 
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {TILE_LAYERS[key].name}
              </button>
            )
          })}
        </div>

        {/* Action Toggle Panel Admin */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdminPanel(!showAdminPanel)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              showAdminPanel 
                ? 'bg-brand-600 text-white border-brand-700 shadow-sm' 
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-brand-500'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Atur Lokasi Acuan Toko</span>
          </button>
        </div>
      </div>

      {/* ============================================================================== */}
      {/* PANEL INPUT ADMIN: KOORDINAT TOKO & COVERAGE RADIUS (ACUAN SUMATERA BARAT)    */}
      {/* ============================================================================== */}
      {showAdminPanel && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#18191c] border-2 border-brand-500/30 shadow-md space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Store className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>Pengaturan Lokasi Acuan Toko & Area Jangkauan (Sumatera Barat)</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih atau masukkan koordinat toko {tenant?.name || 'Anda'} di Payakumbuh / Batang Agam.
              </p>
            </div>
            {saveFeedback && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                {saveFeedback}
              </span>
            )}
          </div>

          {/* Preset Kawasan Sumatera Barat: Payakumbuh & Batang Agam */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
              Pilih Kawasan Acuan (Payakumbuh & Batang Agam):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PAYAKUMBUH_AREAS.map((area) => {
                const isSelected = Math.abs(storeCoords.lat - area.lat) < 0.001 && Math.abs(storeCoords.lng - area.lng) < 0.001
                return (
                  <button
                    key={area.name}
                    type="button"
                    onClick={() => updateStoreLocation(area.lat, area.lng)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                      isSelected 
                        ? 'border-brand-500 bg-brand-500/20 text-brand-700 dark:text-brand-300' 
                        : 'border-slate-200 dark:border-white/10 bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {area.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Form Input Koordinat Manual & Radius Jangkauan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-1">
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                Latitude Titik Toko:
              </label>
              <input
                type="text"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                placeholder="-0.2285"
                className="w-full text-xs font-mono font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                Longitude Titik Toko:
              </label>
              <input
                type="text"
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                placeholder="100.6345"
                className="w-full text-xs font-mono font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                Radius Jangkauan (KM):
              </label>
              <select
                value={coverageRadiusKm}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  setCoverageRadiusKm(val)
                  if (coverageCircleRef.current) {
                    coverageCircleRef.current.setRadius(val * 1000)
                  }
                }}
                className="w-full text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="2">2 KM (Area Terdekat Batang Agam)</option>
                <option value="3">3 KM (Kawasan Pusat Kota)</option>
                <option value="5">5 KM (Standar Seluruh Payakumbuh)</option>
                <option value="8">8 KM (Payakumbuh + Sekitarnya)</option>
                <option value="12">12 KM (Kab. 50 Kota Perbatasan)</option>
              </select>
            </div>
          </div>

          {/* Tombol Aksi Admin */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDetectGPS}
                className="px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-white/10"
              >
                <LocateFixed className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                <span>Gunakan GPS Perangkat</span>
              </button>

              <button
                type="button"
                onClick={() => setClickMode(clickMode === 'store' ? 'customer' : 'store')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  clickMode === 'store' 
                    ? 'border-brand-500 bg-brand-500 text-white' 
                    : 'border-slate-200 dark:border-white/10 bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300'
                }`}
              >
                {clickMode === 'store' ? '✓ Mode: Klik Peta Memindahkan Toko' : 'Klik Peta untuk Pindah Toko'}
              </button>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={Save}
              onClick={handleSaveStoreSettings}
            >
              Simpan Titik Acuan Toko
            </Button>
          </div>
        </div>
      )}

      {/* Map Container Leaflet */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-slate-300 dark:border-slate-800 shadow-xl">
        <div 
          ref={mapContainerRef} 
          style={{ height: height, width: '100%', minHeight: '420px' }}
          className="z-0"
        />

        {/* Floating Metrics Overlay on Map */}
        <div className="absolute top-4 left-4 z-10 space-y-2 pointer-events-none">
          <div className="p-3.5 rounded-2xl glass-panel border border-slate-200 dark:border-white/15 shadow-lg pointer-events-auto backdrop-blur-md max-w-xs space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {selectedOrder ? `Rute Aktif: ${selectedOrder.id}` : 'Navigasi Pengantaran'}
              </span>
              <Badge variant={selectedOrder ? (selectedOrder.status === 'On The Way' ? 'warning' : selectedOrder.status === 'Selesai' ? 'success' : 'info') : 'brand'} size="sm">
                {selectedOrder ? selectedOrder.status : 'Siaga Antar (Standby)'}
              </Badge>
            </div>

            {selectedOrder ? (
              <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-[11px] space-y-0.5">
                <span className="font-extrabold text-slate-900 dark:text-white block truncate">
                  {selectedOrder.recipient}
                </span>
                <span className="text-slate-500 dark:text-slate-400 block text-[10px] truncate">
                  {selectedOrder.address}
                </span>
              </div>
            ) : (
              <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-[11px] text-slate-500 dark:text-slate-400">
                Pilih atau buat tugas antar baru untuk melihat jalur rute navigasi kurir ke alamat pelanggan.
              </div>
            )}

            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span>Acuan Toko:</span>
              <span className="text-brand-700 dark:text-brand-300 font-extrabold truncate max-w-[140px] text-right">
                {tenant?.name || 'Toko Batang Agam'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span>Jarak ke Tujuan:</span>
              <span className="font-mono text-brand-700 dark:text-brand-300 font-black">{distanceKm} KM</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span>Estimasi Tiba:</span>
              <span className="font-mono text-amber-700 dark:text-amber-400 font-bold">
                ~{Math.max(5, Math.ceil(distanceKm * 4 + 4))} Menit
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span>Estimasi Ongkos Kirim:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-black">
                {formatRupiah(deliveryFee)}
              </span>
            </div>

            {/* Direct Google Maps Navigation Button for Real Couriers */}
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=${storeCoords.lat},${storeCoords.lng}&destination=${customerCoords.lat},${customerCoords.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 w-full py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              title="Buka panduan rute turn-by-turn navigasi Google Maps untuk kurir"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka Panduan Rute GPS Google</span>
            </a>
          </div>
        </div>

        {/* Floating Coordinate Pill on Map Bottom */}
        <div className="absolute bottom-4 right-4 z-10">
          <button
            onClick={copyCoordinates}
            className="px-3 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/15 shadow-lg text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-brand-500 transition-colors flex items-center gap-1.5 backdrop-blur-md"
            title="Klik untuk menyalin koordinat"
          >
            {copiedCoords ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="font-mono">{customerCoords.lat.toFixed(4)}, {customerCoords.lng.toFixed(4)}</span>
          </button>
        </div>
      </div>

      {/* Legend & Petunjuk Penggunaan */}
      <div className="p-3.5 rounded-2xl glass-panel border border-slate-200 dark:border-white/10 text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300 font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-800 inline-block" /> 🏪 Titik Toko ({tenant?.name || 'Toko'})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" /> 📍 Titik Pelanggan (Bisa Digeser)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> 🛵 Kurir Armada Payakumbuh
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
          *Acuan peta: Kawasan Batang Agam & Payakumbuh, Sumatera Barat. Klik atau geser pin hijau untuk hitung ongkir otomatis.
        </p>
      </div>
    </div>
  )
}

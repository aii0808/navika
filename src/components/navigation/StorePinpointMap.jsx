import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { LocateFixed, Layers, MapPin } from 'lucide-react'

const PINPOINT_LAYERS = {
  hybrid: {
    label: 'Satelit',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps'
  },
  street: {
    label: 'Jalan',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap'
  }
}

// Peta Leaflet ringan untuk menentukan atau menampilkan titik lokasi toko (Pinpoint)
export const StorePinpointMap = ({
  lat = -0.2285,
  lng = 100.6345,
  storeName = 'Lokasi Toko',
  onChange,
  height = '260px',
  interactive = true
}) => {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const tileRef = useRef(null)
  const [layerKey, setLayerKey] = useState('hybrid')
  const [locating, setLocating] = useState(false)

  const safeLat = Number(lat) || -0.2285
  const safeLng = Number(lng) || 100.6345

  useEffect(() => {
    const el = containerRef.current
    if (!el || mapRef.current) return

    if (el._leaflet_id) {
      delete el._leaflet_id
    }

    const map = L.map(el, {
      center: [safeLat, safeLng],
      zoom: interactive ? 15 : 14,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      attributionControl: false
    })

    const initialLayer = PINPOINT_LAYERS[layerKey] || PINPOINT_LAYERS.hybrid
    tileRef.current = L.tileLayer(initialLayer.url, {
      maxZoom: 20,
      attribution: initialLayer.attribution
    }).addTo(map)

    const pinIcon = L.divIcon({
      className: 'navika-store-pin',
      html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;">
        <div style="width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:var(--brand-primary,#1d4ed8);border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;">
          <div style="width:10px;height:10px;border-radius:50%;background:#ffffff;transform:rotate(45deg);"></div>
        </div>
      </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32]
    })

    const marker = L.marker([safeLat, safeLng], {
      icon: pinIcon,
      draggable: interactive
    }).addTo(map)

    if (storeName) {
      marker.bindTooltip(storeName, { direction: 'top', offset: [0, -30] })
    }

    if (interactive) {
      marker.on('dragend', () => {
        const pos = marker.getLatLng()
        if (onChange) {
          onChange({
            lat: Number(pos.lat.toFixed(6)),
            lng: Number(pos.lng.toFixed(6))
          })
        }
      })

      map.on('click', (e) => {
        const nextLat = Number(e.latlng.lat.toFixed(6))
        const nextLng = Number(e.latlng.lng.toFixed(6))
        marker.setLatLng([nextLat, nextLng])
        if (onChange) {
          onChange({ lat: nextLat, lng: nextLng })
        }
      })
    }

    mapRef.current = map
    markerRef.current = marker

    // Pastikan ukuran tile dihitung ulang setelah modal selesai animasi
    const t1 = setTimeout(() => map.invalidateSize(), 150)
    const t2 = setTimeout(() => map.invalidateSize(), 450)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      try {
        map.remove()
      } catch (e) {}
      mapRef.current = null
      markerRef.current = null
      tileRef.current = null
      if (el._leaflet_id) delete el._leaflet_id
    }
  }, [])

  // Sinkronkan posisi marker bila koordinat props berubah
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return
    markerRef.current.setLatLng([safeLat, safeLng])
    mapRef.current.panTo([safeLat, safeLng], { animate: true })
  }, [safeLat, safeLng])

  // Ganti tile layer Satelit / Jalan
  const handleToggleLayer = () => {
    const next = layerKey === 'hybrid' ? 'street' : 'hybrid'
    setLayerKey(next)
    if (mapRef.current && tileRef.current) {
      mapRef.current.removeLayer(tileRef.current)
      const cfg = PINPOINT_LAYERS[next]
      tileRef.current = L.tileLayer(cfg.url, {
        maxZoom: 20,
        attribution: cfg.attribution
      }).addTo(mapRef.current)
    }
  }

  // Ambil koordinat GPS perangkat
  const handleUseGPS = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6))
        const nextLng = Number(pos.coords.longitude.toFixed(6))
        if (markerRef.current) markerRef.current.setLatLng([nextLat, nextLng])
        if (mapRef.current) mapRef.current.setView([nextLat, nextLng], 16)
        if (onChange) onChange({ lat: nextLat, lng: nextLng })
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border-2 border-slate-300 dark:border-slate-700 bg-slate-900 shadow-sm">
      <div ref={containerRef} style={{ height, width: '100%' }} className="z-0" />

      {interactive && (
        <div className="absolute top-2.5 right-2.5 z-[400] flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLayer}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 border border-white/15 backdrop-blur-md shadow"
            title="Ganti tampilan peta"
          >
            <Layers className="w-3.5 h-3.5 text-brand-400" />
            <span>{layerKey === 'hybrid' ? 'Satelit' : 'Jalan'}</span>
          </button>

          <button
            type="button"
            onClick={handleUseGPS}
            disabled={locating}
            className="px-2.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold flex items-center gap-1 border border-white/20 shadow"
            title="Gunakan GPS perangkat saat ini"
          >
            <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? 'Mencari...' : 'GPS Saya'}</span>
          </button>
        </div>
      )}

      <div className="absolute bottom-2 left-2.5 z-[400] px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-[10px] font-mono font-bold flex items-center gap-1.5 border border-white/15 backdrop-blur-md">
        <MapPin className="w-3 h-3 text-brand-400" />
        <span>
          {safeLat.toFixed(5)}, {safeLng.toFixed(5)}
        </span>
      </div>
    </div>
  )
}

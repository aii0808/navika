import React from 'react'
import { 
  Cake, 
  Croissant, 
  Coffee, 
  CupSoda, 
  Utensils, 
  Shirt, 
  Wrench, 
  Sparkles, 
  Cpu, 
  Smartphone, 
  Package,
  Soup,
  Pizza
} from 'lucide-react'

// Deteksi Jenis Kategori & Kembalikan Konfigurasi Icon & Style
export const getCategoryConfig = (category = '', name = '') => {
  const text = `${category} ${name}`.toLowerCase()

  // 1. Kue / Bakery / Roti / Pastry
  if (
    text.includes('kue') || 
    text.includes('bakery') || 
    text.includes('roti') || 
    text.includes('croissant') || 
    text.includes('pastry') || 
    text.includes('cake') ||
    text.includes('snack') ||
    text.includes('toast')
  ) {
    return {
      type: 'kue',
      label: 'Kue & Bakery',
      icon: text.includes('croissant') ? Croissant : Cake,
      bg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      badgeBg: 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40',
      color: '#b45309'
    }
  }

  // 2. Minuman / Coffee / Latte / Tea / Jus / Boba
  if (
    text.includes('minum') || 
    text.includes('kopi') || 
    text.includes('coffee') || 
    text.includes('latte') || 
    text.includes('tea') || 
    text.includes('teh') || 
    text.includes('brew') || 
    text.includes('jus') || 
    text.includes('juice') || 
    text.includes('beverage') ||
    text.includes('drink')
  ) {
    return {
      type: 'minuman',
      label: 'Minuman',
      icon: text.includes('kopi') || text.includes('coffee') || text.includes('latte') ? Coffee : CupSoda,
      bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      badgeBg: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40',
      color: '#188038'
    }
  }

  // 3. Makanan / Kuliner / Nasi / Mie / Makanan Berat
  if (
    text.includes('makan') || 
    text.includes('food') || 
    text.includes('nasi') || 
    text.includes('mie') || 
    text.includes('ayam') || 
    text.includes('burger') || 
    text.includes('pizza') ||
    text.includes('resto') ||
    text.includes('kuliner')
  ) {
    return {
      type: 'makanan',
      label: 'Makanan',
      icon: text.includes('pizza') ? Pizza : text.includes('mie') || text.includes('soup') ? Soup : Utensils,
      bg: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
      badgeBg: 'bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-500/40',
      color: '#9f1239'
    }
  }

  // 4. Baju / Pakaian / Fashion / Retail / Kaos / Celana
  if (
    text.includes('baju') || 
    text.includes('pakaian') || 
    text.includes('kaos') || 
    text.includes('kemeja') || 
    text.includes('celana') || 
    text.includes('jaket') || 
    text.includes('fashion') || 
    text.includes('retail') ||
    text.includes('busana')
  ) {
    return {
      type: 'baju',
      label: 'Baju & Fashion',
      icon: Shirt,
      bg: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
      badgeBg: 'bg-slate-500/20 text-slate-800 dark:text-slate-200 border border-slate-500/40',
      color: '#3c4043'
    }
  }

  // 5. Jasa / Servis / Bengkel / Laundry / Salon / Layanan
  if (
    text.includes('jasa') || 
    text.includes('servis') || 
    text.includes('service') || 
    text.includes('bengkel') || 
    text.includes('laundry') || 
    text.includes('salon') || 
    text.includes('sewa') ||
    text.includes('layanan')
  ) {
    return {
      type: 'jasa',
      label: 'Layanan & Jasa',
      icon: text.includes('servis') || text.includes('bengkel') ? Wrench : Sparkles,
      bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      badgeBg: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40',
      color: '#0d652d'
    }
  }

  // 6. Elektronik / Gadget / Perangkat
  if (
    text.includes('elektronik') || 
    text.includes('gadget') || 
    text.includes('hp') || 
    text.includes('ponsel') || 
    text.includes('kabel') || 
    text.includes('laptop') || 
    text.includes('aksesoris')
  ) {
    return {
      type: 'elektronik',
      label: 'Elektronik',
      icon: text.includes('hp') || text.includes('ponsel') ? Smartphone : Cpu,
      bg: 'bg-amber-600/15 text-amber-700 dark:text-amber-300 border-amber-600/30',
      badgeBg: 'bg-amber-600/20 text-amber-800 dark:text-amber-300 border border-amber-600/40',
      color: '#d97706'
    }
  }

  // Default / Umum
  return {
    type: 'umum',
    label: category || 'Produk',
    icon: Package,
    bg: 'bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
    badgeBg: 'bg-black/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700',
    color: '#64748b'
  }
}

export const CategoryIcon = ({ category, name, size = 'md', showLabel = false, className = '' }) => {
  const config = getCategoryConfig(category, name)
  const Icon = config.icon

  const sizeClasses = {
    xs: 'w-5 h-5 p-1',
    sm: 'w-6 h-6 p-1 text-xs',
    md: 'w-8 h-8 p-1.5 text-sm',
    lg: 'w-10 h-10 p-2 text-base'
  }

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  }

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div 
        className={`rounded-xl flex items-center justify-center border ${sizeClasses[size] || sizeClasses.md} ${config.bg}`}
        title={config.label}
      >
        <Icon className={iconSizes[size] || iconSizes.md} />
      </div>
      {showLabel && (
        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          {config.label}
        </span>
      )}
    </div>
  )
}

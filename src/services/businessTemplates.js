// ==============================================================================
// TEMPLATE MASTER DATA PER JENIS USAHA (F&B, RETAIL, LAUNDRY, BAKERY, SERVICE)
// Solusi Realistis Multi-Tenant Universal Micro-ERP NAVIKA by Ari Suandi Putra
// ==============================================================================

export const BUSINESS_PRESETS = {
  fnb: {
    id: 'toko-fnb',
    name: 'Kopi & Kuliner Batang Agam',
    category: 'fnb',
    categoryLabel: 'F&B (Kafe & Resto)',
    tagline: 'Cita Rasa Kopi & Kuliner Tradisi Payakumbuh',
    phone: '081267894321',
    address: 'Kawasan Wisata RTH Batang Agam, Payakumbuh Barat',
    lat: -0.2285,
    lng: 100.6345,
    theme: 'emerald',
    badge: 'F&B Kuliner',
    products: [
      {
        id: 'fnb-1',
        name: 'Kopi Susu Gula Aren Asli',
        type: 'physical',
        price: 18000,
        stock: 50,
        category: 'Minuman Kopi',
        sku: 'KPS-001',
        unit: 'Cup',
        icon: 'Coffee'
      },
      {
        id: 'fnb-2',
        name: 'Matcha Latte Artisan Blend',
        type: 'physical',
        price: 24000,
        stock: 35,
        category: 'Minuman Non-Kopi',
        sku: 'MTC-002',
        unit: 'Cup',
        icon: 'CupSoda'
      },
      {
        id: 'fnb-3',
        name: 'Croissant Butter Paris Renyah',
        type: 'physical',
        price: 22000,
        stock: 25,
        category: 'Pastry & Roti',
        sku: 'CRS-003',
        unit: 'Pcs',
        icon: 'Croissant'
      },
      {
        id: 'fnb-4',
        name: 'Mie Pedas Batang Agam Komplit',
        type: 'physical',
        price: 16000,
        stock: 40,
        category: 'Makanan Utama',
        sku: 'MIE-004',
        unit: 'Porsi',
        icon: 'Utensils'
      },
      {
        id: 'fnb-5',
        name: 'Cold Brew Signature 250ml',
        type: 'physical',
        price: 28000,
        stock: 20,
        category: 'Minuman Kopi',
        sku: 'CLD-005',
        unit: 'Botol',
        icon: 'Coffee'
      },
      {
        id: 'fnb-6',
        name: 'Toast Roti Panggang Kaya Butter',
        type: 'physical',
        price: 15000,
        stock: 30,
        category: 'Snack & Cemilan',
        sku: 'TST-006',
        unit: 'Porsi',
        icon: 'Utensils'
      }
    ]
  },

  retail: {
    id: 'toko-retail',
    name: 'Navika Butik Fashion & Pakaian',
    category: 'retail',
    categoryLabel: 'Retail (Pakaian & Fashion)',
    tagline: 'Gaya Modern, Nyaman, dan Berkualitas di Ranah Minang',
    phone: '081267891122',
    address: 'Jl. Sudirman No. 45, Pusat Niaga Payakumbuh',
    lat: -0.2248,
    lng: 100.6315,
    theme: 'burgundy',
    badge: 'Fashion & Retail',
    products: [
      {
        id: 'rtl-1',
        name: 'Kemeja Katun Oxford Slim Pria (Navy/White)',
        type: 'physical',
        price: 135000,
        stock: 18,
        category: 'Pakaian Pria',
        sku: 'BJU-OXF-01',
        unit: 'Pcs',
        icon: 'Shirt'
      },
      {
        id: 'rtl-2',
        name: 'Gamis Rayon Twill Premium Muslimah',
        type: 'physical',
        price: 175000,
        stock: 12,
        category: 'Pakaian Wanita',
        sku: 'GMS-RYN-02',
        unit: 'Pcs',
        icon: 'Sparkles'
      },
      {
        id: 'rtl-3',
        name: 'Celana Chino Stretch Kasual',
        type: 'physical',
        price: 145000,
        stock: 15,
        category: 'Pakaian Pria',
        sku: 'CHN-STR-03',
        unit: 'Pcs',
        icon: 'Package'
      },
      {
        id: 'rtl-4',
        name: 'Kaos Polos Heavyweight Cotton 24s',
        type: 'physical',
        price: 65000,
        stock: 45,
        category: 'Kaos & Kasual',
        sku: 'KOS-HVY-04',
        unit: 'Pcs',
        icon: 'Shirt'
      },
      {
        id: 'rtl-5',
        name: 'Jilbab Segi Empat Voal Ultrafine',
        type: 'physical',
        price: 45000,
        stock: 30,
        category: 'Hijab & Aksesoris',
        sku: 'HJB-VOL-05',
        unit: 'Pcs',
        icon: 'Sparkles'
      },
      {
        id: 'rtl-6',
        name: 'Tote Bag Kanvas Premium Waterproof',
        type: 'physical',
        price: 75000,
        stock: 20,
        category: 'Aksesoris & Tas',
        sku: 'BAG-KNV-06',
        unit: 'Pcs',
        icon: 'ShoppingBag'
      }
    ]
  },

  laundry: {
    id: 'toko-laundry',
    name: 'Batang Agam Express Laundry',
    category: 'laundry',
    categoryLabel: 'Jasa Laundry (Kiloan & Satuan)',
    tagline: 'Bersih Higienis, Harum Tahan Lama, Antar-Jemput Cepat',
    phone: '081267895566',
    address: 'Jl. Riau No. 12, Batang Agam, Payakumbuh',
    lat: -0.2310,
    lng: 100.6380,
    theme: 'gold',
    badge: 'Jasa Cuci',
    products: [
      {
        id: 'lnd-1',
        name: 'Cuci Kering Lipat Komplit (Reguler 2 Hari)',
        type: 'service',
        price: 7000,
        stock: 999,
        category: 'Laundry Kiloan',
        sku: 'LND-KILO-01',
        unit: 'Kg',
        icon: 'Sparkles'
      },
      {
        id: 'lnd-2',
        name: 'Cuci Kilat Express 4 Jam Selesai',
        type: 'service',
        price: 14000,
        stock: 999,
        category: 'Laundry Kiloan',
        sku: 'LND-EXPR-02',
        unit: 'Kg',
        icon: 'Clock'
      },
      {
        id: 'lnd-3',
        name: 'Cuci Bed Cover King Size + Wangi Lembut',
        type: 'service',
        price: 30000,
        stock: 999,
        category: 'Laundry Satuan',
        sku: 'LND-BED-03',
        unit: 'Pcs',
        icon: 'Layers'
      },
      {
        id: 'lnd-4',
        name: 'Dry Cleaning Jas & Blazer Resmi',
        type: 'service',
        price: 35000,
        stock: 999,
        category: 'Dry Cleaning',
        sku: 'LND-JAS-04',
        unit: 'Pcs',
        icon: 'Shirt'
      },
      {
        id: 'lnd-5',
        name: 'Cuci Bersih Sepatu Sneaker & Canvas',
        type: 'service',
        price: 25000,
        stock: 999,
        category: 'Perawatan Sepatu',
        sku: 'LND-SHO-05',
        unit: 'Pasang',
        icon: 'Sparkles'
      },
      {
        id: 'lnd-6',
        name: 'Cuci Boneka Besar & Bantal',
        type: 'service',
        price: 20000,
        stock: 999,
        category: 'Laundry Satuan',
        sku: 'LND-BNK-06',
        unit: 'Pcs',
        icon: 'Package'
      }
    ]
  },

  bakery: {
    id: 'toko-bakery',
    name: 'Dapur Kue & Roti Minang Pastry',
    category: 'bakery',
    categoryLabel: 'Toko Roti & Kue (Bakery)',
    tagline: 'Kehangatan Roti Segar Setiap Pagi & Aneka Kue Spesial',
    phone: '081267897788',
    address: 'Jl. Ahmad Yani No. 88, Payakumbuh',
    lat: -0.2260,
    lng: 100.6330,
    theme: 'gold',
    badge: 'Toko Roti & Kue',
    products: [
      {
        id: 'bkr-1',
        name: 'Bolu Gulung Pandan Keju Melimpah',
        type: 'physical',
        price: 45000,
        stock: 15,
        category: 'Bolu & Roll Cake',
        sku: 'BKR-BOLU-01',
        unit: 'Box',
        icon: 'Package'
      },
      {
        id: 'bkr-2',
        name: 'Brownies Fudgy Panggang Sekat Aneka Topping',
        type: 'physical',
        price: 55000,
        stock: 20,
        category: 'Kue Panggang',
        sku: 'BKR-BRW-02',
        unit: 'Box',
        icon: 'Package'
      },
      {
        id: 'bkr-3',
        name: 'Roti Sobek Butter Cokelat Lumer',
        type: 'physical',
        price: 18000,
        stock: 25,
        category: 'Roti Manis',
        sku: 'BKR-RTI-03',
        unit: 'Pcs',
        icon: 'Croissant'
      },
      {
        id: 'bkr-4',
        name: 'Donat Kentang Gula Halus Artisan (Isi 6)',
        type: 'physical',
        price: 24000,
        stock: 30,
        category: 'Donat & Pastry',
        sku: 'BKR-DNT-04',
        unit: 'Box',
        icon: 'Croissant'
      },
      {
        id: 'bkr-5',
        name: 'Nastar Wisman Nanas Lumer Toples 500g',
        type: 'physical',
        price: 85000,
        stock: 10,
        category: 'Kue Kering',
        sku: 'BKR-NSTR-05',
        unit: 'Toples',
        icon: 'Package'
      }
    ]
  },

  service: {
    id: 'toko-service',
    name: 'Navika Auto & Tech Service Hub',
    category: 'service',
    categoryLabel: 'Jasa Servis & Bengkel',
    tagline: 'Perawatan Berkala, Suku Cadang Terpercaya & Panggilan ke Rumah',
    phone: '081267899900',
    address: 'Jl. Soekarno-Hatta KM 3, Payakumbuh',
    lat: -0.2295,
    lng: 100.6395,
    theme: 'emerald',
    badge: 'Jasa & Servis',
    products: [
      {
        id: 'srv-1',
        name: 'Servis Cuci AC Split 1/2 - 1 PK (Rumah/Kantor)',
        type: 'service',
        price: 65000,
        stock: 999,
        category: 'Servis Pendingin (AC)',
        sku: 'SRV-AC-01',
        unit: 'Unit',
        icon: 'Wrench'
      },
      {
        id: 'srv-2',
        name: 'Ganti Oli Mesin + Tune Up Motor Matic',
        type: 'service',
        price: 75000,
        stock: 999,
        category: 'Bengkel Motor',
        sku: 'SRV-MTR-02',
        unit: 'Paket',
        icon: 'Wrench'
      },
      {
        id: 'srv-3',
        name: 'Ganti LCD / Layar Smartphone Android/iPhone',
        type: 'service',
        price: 185000,
        stock: 999,
        category: 'Servis Gadget',
        sku: 'SRV-HP-03',
        unit: 'Unit',
        icon: 'Sparkles'
      },
      {
        id: 'srv-4',
        name: 'Instal Ulang OS & Pembersihan Kipas Laptop',
        type: 'service',
        price: 90000,
        stock: 999,
        category: 'Servis Komputer',
        sku: 'SRV-PC-04',
        unit: 'Unit',
        icon: 'Wrench'
      }
    ]
  }
}

// Akun Pengguna Bawaan Berdasarkan Role & Usaha
export const DEFAULT_ACCOUNTS = [
  {
    id: 'usr-admin-01',
    toko_id: 'toko-fnb',
    role: 'owner',
    full_name: 'Ari Suandi Putra (Super Admin)',
    email: 'navika@gmail.com'
  },
  {
    id: 'usr-fnb-owner',
    toko_id: 'toko-fnb',
    role: 'owner',
    full_name: 'Arya Pratama (Owner F&B)',
    email: 'owner.fnb@navika.id'
  },
  {
    id: 'usr-fnb-kasir',
    toko_id: 'toko-fnb',
    role: 'kasir',
    full_name: 'Siti Rahma (Kasir F&B)',
    email: 'kasir.fnb@navika.id'
  },
  {
    id: 'usr-retail-owner',
    toko_id: 'toko-retail',
    role: 'owner',
    full_name: 'Dinda Permata (Owner Butik Fashion)',
    email: 'owner.retail@navika.id'
  },
  {
    id: 'usr-retail-kasir',
    toko_id: 'toko-retail',
    role: 'kasir',
    full_name: 'Budi Santoso (Kasir Fashion)',
    email: 'kasir.retail@navika.id'
  },
  {
    id: 'usr-jasa-owner',
    toko_id: 'toko-laundry',
    role: 'owner',
    full_name: 'Hendra Saputra (Owner Laundry & Servis)',
    email: 'owner.jasa@navika.id'
  },
  {
    id: 'usr-courier',
    toko_id: 'toko-fnb',
    role: 'kurir',
    full_name: 'Rian Antar (Kurir Logistik Payakumbuh)',
    email: 'kurir.logistik@navika.id'
  }
]

// Helper untuk mengambil daftar produk starter pack berdasarkan kategori
export const getStarterProductsByCategory = (category = 'fnb', tenantId = 'toko-01') => {
  const normalizedCat = category.toLowerCase()
  const preset = BUSINESS_PRESETS[normalizedCat] || BUSINESS_PRESETS.fnb
  return preset.products.map(p => ({
    ...p,
    id: `${tenantId}-${p.id}`,
    tenant_id: tenantId,
    metadata: {
      category: p.category,
      sku: p.sku,
      unit: p.unit,
      icon: p.icon
    }
  }))
}

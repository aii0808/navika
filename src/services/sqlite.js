import initSqlJs from 'sql.js'
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { BUSINESS_PRESETS, DEFAULT_ACCOUNTS } from './businessTemplates'

let dbInstance = null
let sqlModule = null

const DB_STORE_NAME = 'navika_sqlite_storage'
const DB_KEY_NAME = 'navika_sqlite_binary'

// IndexedDB Helper untuk persistensi binary SQLite
const openIndexedDB = () => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null)
      return
    }
    const request = window.indexedDB.open(DB_STORE_NAME, 1)
    request.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files')
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => resolve(null)
  })
}

export const saveSQLiteToStorage = async (db) => {
  if (!db) return
  try {
    const binary = db.export()
    const idb = await openIndexedDB()
    if (idb) {
      const tx = idb.transaction('files', 'readwrite')
      const store = tx.objectStore('files')
      store.put(binary, DB_KEY_NAME)
    }
  } catch (err) {
    console.warn('Gagal menyimpan binary SQLite:', err)
  }
}

export const loadSQLiteFromStorage = async () => {
  try {
    const idb = await openIndexedDB()
    if (!idb) return null
    return new Promise((resolve) => {
      const tx = idb.transaction('files', 'readonly')
      const store = tx.objectStore('files')
      const req = store.get(DB_KEY_NAME)
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = () => resolve(null)
    })
  } catch (err) {
    return null
  }
}

// Inisialisasi Database SQLite WebAssembly
export const getSqliteDB = async () => {
  if (dbInstance) return dbInstance

  try {
    if (!sqlModule) {
      sqlModule = await initSqlJs({
        locateFile: (file) => {
          if (file.endsWith('.wasm')) return sqlWasmUrl
          return `./${file}`
        }
      })
    }

    const savedBinary = await loadSQLiteFromStorage()
    if (savedBinary) {
      try {
        dbInstance = new sqlModule.Database(savedBinary)
      } catch (err) {
        dbInstance = new sqlModule.Database()
        initSchema(dbInstance)
      }
    } else {
      dbInstance = new sqlModule.Database()
      initSchema(dbInstance)
    }

    return dbInstance
  } catch (e) {
    try {
      const response = await fetch(sqlWasmUrl)
      const wasmBinary = await response.arrayBuffer()
      if (!sqlModule) {
        sqlModule = await initSqlJs({ wasmBinary })
      }
      dbInstance = new sqlModule.Database()
      initSchema(dbInstance)
      return dbInstance
    } catch (retryErr) {
      throw new Error(`Inisialisasi SQLite WebAssembly gagal: ${e.message}`)
    }
  }
}

// Inisialisasi Skema DDL dan Data Awal
export const initSchema = (db) => {
  const schemaSQL = `
    CREATE TABLE IF NOT EXISTS toko (
      id TEXT PRIMARY KEY,
      nama_usaha TEXT NOT NULL,
      kategori_usaha TEXT DEFAULT 'fnb',
      warna_tema TEXT DEFAULT 'burgundy',
      mode_gelap INTEGER DEFAULT 1,
      mata_uang TEXT DEFAULT 'IDR',
      alamat TEXT,
      telepon TEXT,
      tagline TEXT,
      catatan_struk TEXT,
      teks_promo TEXT,
      logo_url TEXT,
      koordinat_lat REAL DEFAULT -0.2285,
      koordinat_lng REAL DEFAULT 100.6345,
      radius_km REAL DEFAULT 5,
      nama_bank TEXT,
      no_rekening TEXT,
      pemilik_rekening TEXT,
      ewallet_name TEXT,
      ewallet_number TEXT,
      qris_image TEXT,
      diperbarui_pada TEXT
    );

    CREATE TABLE IF NOT EXISTS pengguna (
      id TEXT PRIMARY KEY,
      toko_id TEXT,
      role TEXT NOT NULL,
      nama_lengkap TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT DEFAULT '123456',
      dibuat_pada TEXT
    );

    CREATE TABLE IF NOT EXISTS produk (
      id TEXT PRIMARY KEY,
      toko_id TEXT,
      nama TEXT NOT NULL,
      tipe TEXT DEFAULT 'physical',
      harga REAL NOT NULL DEFAULT 0,
      stok REAL DEFAULT 0,
      kategori TEXT,
      sku TEXT,
      unit TEXT DEFAULT 'Pcs',
      ikon TEXT DEFAULT 'Package',
      gambar TEXT,
      promo TEXT,
      deskripsi TEXT,
      dibuat_pada TEXT
    );

    CREATE TABLE IF NOT EXISTS transaksi (
      id TEXT PRIMARY KEY,
      toko_id TEXT,
      kasir_id TEXT,
      nama_kasir TEXT,
      laci_id TEXT,
      nama_pelanggan TEXT,
      no_meja TEXT,
      mode_pesanan TEXT,
      metode_bayar TEXT,
      subtotal REAL DEFAULT 0,
      diskon REAL DEFAULT 0,
      pajak REAL DEFAULT 0,
      ongkir REAL DEFAULT 0,
      total REAL NOT NULL,
      bayar REAL,
      kembalian REAL DEFAULT 0,
      status TEXT DEFAULT 'Paid',
      rincian_json TEXT,
      dibuat_pada TEXT
    );

    CREATE TABLE IF NOT EXISTS rincian_transaksi (
      id TEXT PRIMARY KEY,
      transaksi_id TEXT NOT NULL,
      produk_id TEXT,
      nama_produk TEXT,
      harga REAL,
      jumlah REAL,
      subtotal REAL
    );

    CREATE TABLE IF NOT EXISTS laci_kasir (
      id TEXT PRIMARY KEY,
      toko_id TEXT,
      kasir_id TEXT,
      nama_kasir TEXT,
      status TEXT DEFAULT 'open',
      modal_awal REAL DEFAULT 0,
      total_penjualan REAL DEFAULT 0,
      total_pengeluaran REAL DEFAULT 0,
      kas_akhir REAL DEFAULT 0,
      selisih REAL DEFAULT 0,
      pengeluaran_json TEXT,
      dibuka_pada TEXT,
      ditutup_pada TEXT
    );

    CREATE TABLE IF NOT EXISTS pengiriman (
      id TEXT PRIMARY KEY,
      toko_id TEXT,
      nama_penerima TEXT NOT NULL,
      telepon TEXT,
      alamat TEXT,
      kategori TEXT DEFAULT 'fnb',
      rincian_barang TEXT,
      nama_kurir TEXT,
      status TEXT DEFAULT 'Siap Kirim',
      jarak_km REAL DEFAULT 1.5,
      lat REAL,
      lng REAL,
      dibuat_pada TEXT
    );
  `
  db.run(schemaSQL)

  // Seed Data Usaha & Pengguna Bawaan
  try {
    const storeStmt = db.prepare(`
      INSERT OR REPLACE INTO toko (
        id, nama_usaha, kategori_usaha, warna_tema, mode_gelap,
        alamat, telepon, tagline, catatan_struk,
        koordinat_lat, koordinat_lng, radius_km, diperbarui_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    Object.values(BUSINESS_PRESETS).forEach((store) => {
      storeStmt.run([
        store.id,
        store.name,
        store.category,
        store.theme || 'burgundy',
        1,
        store.address,
        store.phone,
        store.tagline,
        'Terima kasih telah berbelanja di ' + store.name,
        store.lat,
        store.lng,
        5,
        new Date().toISOString()
      ])
    })
    storeStmt.free()

    const userStmt = db.prepare(`
      INSERT OR REPLACE INTO pengguna (id, toko_id, role, nama_lengkap, email, password, dibuat_pada)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    DEFAULT_ACCOUNTS.forEach((usr) => {
      userStmt.run([
        usr.id,
        usr.toko_id || 'toko-fnb',
        usr.role,
        usr.full_name,
        usr.email,
        '123456',
        new Date().toISOString()
      ])
    })
    userStmt.free()

    const prodStmt = db.prepare(`
      INSERT OR REPLACE INTO produk (id, toko_id, nama, tipe, harga, stok, kategori, sku, unit, ikon, dibuat_pada)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    Object.values(BUSINESS_PRESETS).forEach((store) => {
      store.products.forEach((p) => {
        prodStmt.run([
          p.id,
          store.id,
          p.name,
          p.type,
          p.price,
          p.stock,
          p.category,
          p.sku,
          p.unit,
          p.icon,
          new Date().toISOString()
        ])
      })
    })
    prodStmt.free()

    saveSQLiteToStorage(db)
  } catch (err) {
    console.warn('Seed SQLite notice:', err.message)
  }
}

// Sinkronisasi data localStorage ke database SQLite
export const syncLocalDataToSQLite = (db) => {
  if (!db) return
  try {
    const rawTenant = localStorage.getItem('navika_tenant')
    const tenant = rawTenant ? JSON.parse(rawTenant) : null
    const rawPay = localStorage.getItem('navika_payment_settings')
    const pay = rawPay ? JSON.parse(rawPay) : {}

    if (tenant) {
      db.run(
        `INSERT OR REPLACE INTO toko (
          id, nama_usaha, kategori_usaha, warna_tema, mode_gelap, 
          alamat, telepon, tagline, catatan_struk, 
          nama_bank, no_rekening, pemilik_rekening, qris_image, diperbarui_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tenant.id || 'toko-fnb',
          tenant.name || 'Navika Hub',
          tenant.business_category || 'fnb',
          tenant.theme_color || 'burgundy',
          tenant.is_dark_mode ? 1 : 0,
          tenant.metadata?.address || 'Kawasan Batang Agam, Payakumbuh',
          tenant.metadata?.phone || '081267894321',
          tenant.metadata?.tagline || 'Navigasi • Niaga • Karya',
          tenant.metadata?.receipt_footer || 'Terima kasih atas kunjungan Anda!',
          pay?.bank_name || 'Bank Nagari',
          pay?.bank_account_number || '',
          pay?.bank_account_holder || '',
          pay?.qrisImage || '',
          new Date().toISOString()
        ]
      )
    }

    const rawProducts = localStorage.getItem('navika_products')
    const products = rawProducts ? JSON.parse(rawProducts) : []
    if (products.length > 0) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO produk (id, toko_id, nama, tipe, harga, stok, kategori, sku, unit, ikon, dibuat_pada)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      products.forEach((p) => {
        stmt.run([
          p.id,
          p.tenant_id || tenant?.id || 'toko-fnb',
          p.name,
          p.type || 'physical',
          p.price || 0,
          p.stock || 0,
          p.metadata?.category || p.category || 'Umum',
          p.metadata?.sku || p.sku || 'SKU-001',
          p.metadata?.unit || p.unit || 'Pcs',
          p.metadata?.icon || p.icon || 'Package',
          p.created_at || new Date().toISOString()
        ])
      })
      stmt.free()
    }

    const rawTx = localStorage.getItem('navika_transactions')
    const transactions = rawTx ? JSON.parse(rawTx) : []
    if (transactions.length > 0) {
      const txStmt = db.prepare(`
        INSERT OR REPLACE INTO transaksi (
          id, toko_id, nama_pelanggan, no_meja, mode_pesanan, nama_kasir, 
          metode_bayar, subtotal, diskon, pajak, ongkir, total, bayar, kembalian, rincian_json, dibuat_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      transactions.forEach((tx) => {
        txStmt.run([
          tx.id,
          tx.tenant_id || tenant?.id || 'toko-fnb',
          tx.customerName || 'Pelanggan Umum',
          tx.tableNumber || '-',
          tx.orderType || 'takeaway',
          tx.cashier_name || 'Kasir',
          tx.payment_method || 'cash',
          tx.subtotal || tx.total_amount || 0,
          tx.discount || 0,
          tx.tax || 0,
          tx.deliveryFee || 0,
          tx.total_amount || 0,
          tx.paid_amount || tx.total_amount || 0,
          tx.change_amount || 0,
          JSON.stringify(tx.items || []),
          tx.created_at || new Date().toISOString()
        ])
      })
      txStmt.free()
    }

    saveSQLiteToStorage(db)
  } catch (err) {
    console.warn('Sync to SQLite warning:', err)
  }
}

// Operasi Toko
export const saveStoreToSQLite = async (store) => {
  try {
    const db = await getSqliteDB()
    const meta = store.metadata || {}
    const pay = meta.payment || {}
    db.run(
      `INSERT OR REPLACE INTO toko (
        id, nama_usaha, kategori_usaha, warna_tema, mode_gelap, 
        alamat, telepon, tagline, catatan_struk, teks_promo, logo_url,
        koordinat_lat, koordinat_lng, radius_km, 
        nama_bank, no_rekening, pemilik_rekening, ewallet_name, ewallet_number, qris_image, diperbarui_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        store.id || 'toko-fnb',
        store.name || store.nama_usaha || 'Navika Store',
        store.business_category || store.kategori_usaha || 'fnb',
        store.theme_color || 'burgundy',
        store.is_dark_mode ? 1 : 0,
        meta.address || store.address || 'Kawasan Batang Agam, Payakumbuh',
        meta.phone || store.phone || '081267894321',
        meta.tagline || store.tagline || 'Navigasi • Niaga • Karya',
        meta.receipt_footer || 'Terima kasih atas kunjungan Anda!',
        meta.promo_banner || store.teks_promo || '',
        meta.logo_url || store.logo_url || '',
        store.lat || meta.lat || -0.2285,
        store.lng || meta.lng || 100.6345,
        store.radius_km || 5,
        pay.bank_name || store.bank_name || 'Bank Nagari',
        pay.bank_account_number || store.no_rekening || '',
        pay.bank_account_holder || store.pemilik_rekening || '',
        pay.ewallet_name || store.ewallet_name || '',
        pay.ewallet_number || store.ewallet_number || '',
        pay.qrisImage || store.qris_image || '',
        new Date().toISOString()
      ]
    )
    saveSQLiteToStorage(db)
  } catch (e) {
    console.warn('Gagal simpan toko ke SQLite:', e)
  }
}

// Operasi Pengguna & Autentikasi SQLite
export const saveUserToSQLite = async (user) => {
  try {
    const db = await getSqliteDB()
    db.run(
      `INSERT OR REPLACE INTO pengguna (id, toko_id, role, nama_lengkap, email, password, dibuat_pada) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.toko_id || user.tenant_id || 'toko-fnb',
        user.role || 'owner',
        user.full_name,
        user.email,
        user.password || '123456',
        user.created_at || new Date().toISOString()
      ]
    )
    saveSQLiteToStorage(db)
  } catch (e) {
    console.warn('Gagal simpan user ke SQLite:', e)
  }
}

export const authenticateUserSQLite = async (email, password) => {
  const db = await getSqliteDB()
  const res = db.exec(`SELECT * FROM pengguna WHERE LOWER(email) = LOWER(?)`, [email])
  if (res && res.length > 0 && res[0].values.length > 0) {
    const cols = res[0].columns
    const row = res[0].values[0]
    const user = {}
    cols.forEach((c, idx) => { user[c] = row[idx] })
    if (password && user.password && user.password !== password) {
      throw new Error('Kata sandi yang Anda masukkan tidak sesuai.')
    }
    return user
  }
  return null
}

// Operasi Produk
export const getProductsFromSQLite = async (tenantId) => {
  const db = await getSqliteDB()
  let sql = 'SELECT * FROM produk'
  let params = []
  if (tenantId) {
    sql += ' WHERE toko_id = ?'
    params = [tenantId]
  }
  sql += ' ORDER BY dibuat_pada DESC'

  const res = db.exec(sql, params)
  if (!res || res.length === 0) return []

  const cols = res[0].columns
  return res[0].values.map((row) => {
    const p = {}
    cols.forEach((c, idx) => { p[c] = row[idx] })
    return {
      id: p.id,
      tenant_id: p.toko_id,
      name: p.nama,
      type: p.tipe,
      price: Number(p.harga),
      stock: Number(p.stok),
      metadata: {
        category: p.kategori,
        sku: p.sku,
        unit: p.unit,
        icon: p.ikon,
        image: p.gambar,
        promo: p.promo,
        description: p.deskripsi
      },
      created_at: p.dibuat_pada
    }
  })
}

export const saveProductToSQLite = async (product) => {
  try {
    const db = await getSqliteDB()
    const meta = product.metadata || {}
    db.run(
      `INSERT OR REPLACE INTO produk (
        id, toko_id, nama, tipe, harga, stok, kategori, sku, unit, ikon, gambar, promo, deskripsi, dibuat_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.id,
        product.tenant_id || product.toko_id || 'toko-fnb',
        product.name,
        product.type || 'physical',
        product.price || 0,
        product.stock || 0,
        meta.category || product.category || 'Umum',
        meta.sku || product.sku || 'SKU-001',
        meta.unit || product.unit || 'Pcs',
        meta.icon || product.icon || 'Package',
        meta.image || product.image || '',
        meta.promo || product.promo || '',
        meta.description || product.description || '',
        product.created_at || new Date().toISOString()
      ]
    )
    saveSQLiteToStorage(db)
  } catch (e) {
    console.warn('Gagal simpan produk ke SQLite:', e)
  }
}

export const deleteProductFromSQLite = async (productId) => {
  try {
    const db = await getSqliteDB()
    db.run(`DELETE FROM produk WHERE id = ?`, [productId])
    saveSQLiteToStorage(db)
  } catch (e) {
    console.warn('Gagal hapus produk dari SQLite:', e)
  }
}

// Operasi Shift Kasir
export const getActiveShiftFromSQLite = async (cashierId) => {
  const db = await getSqliteDB()
  const res = db.exec(
    `SELECT * FROM laci_kasir WHERE kasir_id = ? AND status = 'open' ORDER BY dibuka_pada DESC LIMIT 1`,
    [cashierId]
  )
  if (!res || res.length === 0 || res[0].values.length === 0) return null

  const cols = res[0].columns
  const row = res[0].values[0]
  const s = {}
  cols.forEach((c, idx) => { s[c] = row[idx] })

  return {
    id: s.id,
    tenant_id: s.toko_id,
    cashier_id: s.kasir_id,
    cashier_name: s.nama_kasir,
    status: s.status,
    start_cash: Number(s.modal_awal),
    total_sales: Number(s.total_penjualan),
    total_expenses: Number(s.total_pengeluaran),
    end_cash: s.kas_akhir ? Number(s.kas_akhir) : null,
    difference: Number(s.selisih || 0),
    expenses: s.pengeluaran_json ? JSON.parse(s.pengeluaran_json) : [],
    opened_at: s.dibuka_pada,
    closed_at: s.ditutup_pada
  }
}

export const getAllShiftsFromSQLite = async () => {
  const db = await getSqliteDB()
  const res = db.exec(`SELECT * FROM laci_kasir ORDER BY dibuka_pada DESC`)
  if (!res || res.length === 0) return []

  const cols = res[0].columns
  return res[0].values.map((row) => {
    const s = {}
    cols.forEach((c, idx) => { s[c] = row[idx] })
    return {
      id: s.id,
      tenant_id: s.toko_id,
      cashier_id: s.kasir_id,
      cashier_name: s.nama_kasir,
      status: s.status,
      start_cash: Number(s.modal_awal),
      total_sales: Number(s.total_penjualan),
      total_expenses: Number(s.total_pengeluaran),
      end_cash: s.kas_akhir ? Number(s.kas_akhir) : null,
      difference: Number(s.selisih || 0),
      expenses: s.pengeluaran_json ? JSON.parse(s.pengeluaran_json) : [],
      opened_at: s.dibuka_pada,
      closed_at: s.ditutup_pada
    }
  })
}

export const openShiftInSQLite = async (shift) => {
  const db = await getSqliteDB()
  db.run(
    `INSERT OR REPLACE INTO laci_kasir (
      id, toko_id, kasir_id, nama_kasir, status, modal_awal, total_penjualan, total_pengeluaran, kas_akhir, selisih, pengeluaran_json, dibuka_pada, ditutup_pada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shift.id,
      shift.tenant_id,
      shift.cashier_id,
      shift.cashier_name,
      'open',
      shift.start_cash || 0,
      0,
      0,
      0,
      0,
      JSON.stringify([]),
      shift.opened_at || new Date().toISOString(),
      null
    ]
  )
  saveSQLiteToStorage(db)
}

export const updateShiftExpenseInSQLite = async (shiftId, totalExpenses, expensesList) => {
  const db = await getSqliteDB()
  db.run(
    `UPDATE laci_kasir SET total_pengeluaran = ?, pengeluaran_json = ? WHERE id = ?`,
    [totalExpenses, JSON.stringify(expensesList), shiftId]
  )
  saveSQLiteToStorage(db)
}

export const closeShiftInSQLite = async (shiftId, endCash, expectedCash, difference) => {
  const db = await getSqliteDB()
  db.run(
    `UPDATE laci_kasir SET status = 'closed', kas_akhir = ?, selisih = ?, ditutup_pada = ? WHERE id = ?`,
    [endCash, difference, new Date().toISOString(), shiftId]
  )
  saveSQLiteToStorage(db)
}

// Operasi Transaksi Penjualan
export const createTransactionInSQLite = async (tx) => {
  const db = await getSqliteDB()

  db.run(
    `INSERT OR REPLACE INTO transaksi (
      id, toko_id, kasir_id, nama_kasir, laci_id, nama_pelanggan, no_meja, mode_pesanan,
      metode_bayar, subtotal, diskon, pajak, ongkir, total, bayar, kembalian, status, rincian_json, dibuat_pada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tx.id,
      tx.tenant_id,
      tx.cashier_id,
      tx.cashier_name,
      tx.shift_id,
      tx.customerName || 'Pelanggan Umum',
      tx.tableNumber || '-',
      tx.orderType || 'dine_in',
      tx.payment_method || 'cash',
      tx.subtotal || tx.total_amount,
      tx.discount || 0,
      tx.tax || 0,
      tx.deliveryFee || 0,
      tx.total_amount,
      tx.paid_amount,
      tx.change_amount || 0,
      tx.status || 'Paid',
      JSON.stringify(tx.items || []),
      tx.created_at || new Date().toISOString()
    ]
  )

  if (tx.items && Array.isArray(tx.items)) {
    const itemStmt = db.prepare(`
      INSERT OR REPLACE INTO rincian_transaksi (id, transaksi_id, produk_id, nama_produk, harga, jumlah, subtotal)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    tx.items.forEach((item, idx) => {
      itemStmt.run([
        `${tx.id}-item-${idx}`,
        tx.id,
        item.id || `prod-${idx}`,
        item.name || 'Produk',
        item.price || 0,
        item.qty || 1,
        (item.price || 0) * (item.qty || 1)
      ])

      // Kurangi stok produk fisik
      if (item.type === 'physical') {
        db.run(`UPDATE produk SET stok = MAX(0, stok - ?) WHERE id = ?`, [item.qty || 1, item.id])
      }
    })
    itemStmt.free()
  }

  // Update total penjualan di shift aktif
  if (tx.shift_id) {
    db.run(
      `UPDATE laci_kasir SET total_penjualan = total_penjualan + ? WHERE id = ?`,
      [Number(tx.total_amount), tx.shift_id]
    )
  }

  saveSQLiteToStorage(db)
}

export const getTransactionsFromSQLite = async () => {
  const db = await getSqliteDB()
  const res = db.exec(`SELECT * FROM transaksi ORDER BY dibuat_pada DESC`)
  if (!res || res.length === 0) return []

  const cols = res[0].columns
  return res[0].values.map((row) => {
    const t = {}
    cols.forEach((c, idx) => { t[c] = row[idx] })
    return {
      id: t.id,
      tenant_id: t.toko_id,
      cashier_id: t.kasir_id,
      cashier_name: t.nama_kasir,
      shift_id: t.laci_id,
      customerName: t.nama_pelanggan,
      tableNumber: t.no_meja,
      orderType: t.mode_pesanan,
      payment_method: t.metode_bayar,
      subtotal: Number(t.subtotal),
      discount: Number(t.diskon),
      tax: Number(t.pajak),
      deliveryFee: Number(t.ongkir),
      total_amount: Number(t.total),
      paid_amount: Number(t.bayar),
      change_amount: Number(t.kembalian),
      status: t.status,
      items: t.rincian_json ? JSON.parse(t.rincian_json) : [],
      created_at: t.dibuat_pada
    }
  })
}

// Operasi Pengiriman / Logistik
export const getDeliveriesFromSQLite = async () => {
  const db = await getSqliteDB()
  const res = db.exec(`SELECT * FROM pengiriman ORDER BY dibuat_pada DESC`)
  if (!res || res.length === 0) return []

  const cols = res[0].columns
  return res[0].values.map((row) => {
    const d = {}
    cols.forEach((c, idx) => { d[c] = row[idx] })
    return {
      id: d.id,
      recipient: d.nama_penerima,
      phone: d.telepon,
      address: d.alamat,
      category: d.kategori,
      items: d.rincian_barang,
      courier: d.nama_kurir,
      status: d.status,
      distance: `${d.jarak_km || 1.5} KM`,
      coords: { lat: d.lat || -0.2285, lng: d.lng || 100.6345 },
      created_at: d.dibuat_pada
    }
  })
}

export const saveDeliveryToSQLite = async (order) => {
  const db = await getSqliteDB()
  db.run(
    `INSERT OR REPLACE INTO pengiriman (
      id, toko_id, nama_penerima, telepon, alamat, kategori, rincian_barang, nama_kurir, status, jarak_km, lat, lng, dibuat_pada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      order.toko_id || 'toko-fnb',
      order.recipient,
      order.phone || '',
      order.address || '',
      order.category || 'fnb',
      order.items || '',
      order.courier || '',
      order.status || 'Siap Kirim',
      parseFloat(order.distance) || 1.5,
      order.coords?.lat || -0.2285,
      order.coords?.lng || 100.6345,
      order.created_at || new Date().toISOString()
    ]
  )
  saveSQLiteToStorage(db)
}

export const updateDeliveryStatusInSQLite = async (orderId, newStatus) => {
  const db = await getSqliteDB()
  db.run(`UPDATE pengiriman SET status = ? WHERE id = ?`, [newStatus, orderId])
  saveSQLiteToStorage(db)
}

export const clearDeliveriesInSQLite = async () => {
  const db = await getSqliteDB()
  db.run(`DELETE FROM pengiriman`)
  saveSQLiteToStorage(db)
}

// Reset Transaksi & Laci Kasir (Financial Report Reset)
export const resetFinancialDataInSQLite = async () => {
  const db = await getSqliteDB()
  db.run(`DELETE FROM rincian_transaksi`)
  db.run(`DELETE FROM transaksi`)
  db.run(`DELETE FROM laci_kasir`)
  saveSQLiteToStorage(db)
}

// Statistik Baris Tabel SQLite
export const getSQLiteStats = async () => {
  const db = await getSqliteDB()
  const stats = {}
  const tables = ['toko', 'pengguna', 'produk', 'transaksi', 'rincian_transaksi', 'laci_kasir', 'pengiriman']

  tables.forEach((tbl) => {
    try {
      const res = db.exec(`SELECT COUNT(*) as total FROM ${tbl}`)
      stats[tbl] = res[0]?.values[0][0] || 0
    } catch (e) {
      stats[tbl] = 0
    }
  })

  return stats
}

// Eksekusi Query Bebas
export const querySQLite = async (sqlString) => {
  const db = await getSqliteDB()
  try {
    const res = db.exec(sqlString)
    if (!res || res.length === 0) return []
    const cols = res[0].columns
    const rows = res[0].values
    return rows.map((row) => {
      const obj = {}
      cols.forEach((c, idx) => {
        obj[c] = row[idx]
      })
      return obj
    })
  } catch (e) {
    throw new Error(e.message)
  }
}

// Ekspor Binary (.sqlite)
export const exportSQLiteBinaryFile = async () => {
  const db = await getSqliteDB()
  syncLocalDataToSQLite(db)
  const binary = db.export()
  const blob = new Blob([binary], { type: 'application/x-sqlite3' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `navika_database_${Date.now()}.sqlite`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// Ekspor Script SQL Dump (.sql)
export const exportSQLiteDump = async () => {
  const db = await getSqliteDB()
  syncLocalDataToSQLite(db)

  const tables = ['toko', 'pengguna', 'produk', 'transaksi', 'rincian_transaksi', 'laci_kasir', 'pengiriman']
  let dump = `-- =====================================================================\n`
  dump += `-- NAVIKA MICRO-ERP & POS DATABASE DUMP (SQLITE STANDAR)\n`
  dump += `-- Pengembang & Hak Cipta: Ari Suandi Putra (2026)\n`
  dump += `-- Waktu Ekspor: ${new Date().toLocaleString('id-ID')}\n`
  dump += `-- Standar Open Source: Kompatibel dengan DB Browser for SQLite\n`
  dump += `-- =====================================================================\n\n`
  dump += `PRAGMA foreign_keys = OFF;\nBEGIN TRANSACTION;\n\n`

  tables.forEach((tbl) => {
    try {
      const res = db.exec(`SELECT * FROM ${tbl}`)
      if (res && res.length > 0) {
        const cols = res[0].columns
        const rows = res[0].values
        dump += `-- Tabel ${tbl} (${rows.length} baris)\n`
        rows.forEach((row) => {
          const vals = row.map((v) => {
            if (v === null || v === undefined) return 'NULL'
            if (typeof v === 'number') return v
            return `'${String(v).replace(/'/g, "''")}'`
          })
          dump += `INSERT OR REPLACE INTO ${tbl} (${cols.join(', ')}) VALUES (${vals.join(', ')});\n`
        })
        dump += `\n`
      }
    } catch (e) {}
  })

  dump += `COMMIT;\n`

  const blob = new Blob([dump], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `navika_sqlite_backup_${Date.now()}.sql`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// Impor File Binary SQLite
export const importSQLiteBinaryFile = async (file) => {
  if (!sqlModule) {
    sqlModule = await initSqlJs({
      locateFile: (f) => {
        if (f.endsWith('.wasm')) return sqlWasmUrl
        return `./${f}`
      }
    })
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const u8 = new Uint8Array(reader.result)
        dbInstance = new sqlModule.Database(u8)
        await saveSQLiteToStorage(dbInstance)

        try {
          const prods = await getProductsFromSQLite()
          if (prods && prods.length > 0) {
            localStorage.setItem('navika_products', JSON.stringify(prods))
          }
        } catch (e) {}

        resolve(dbInstance)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

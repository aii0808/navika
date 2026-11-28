import React, { useState, useEffect, useRef } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  AlertCircle, 
  Check, 
  Layers, 
  Tag,
  DollarSign,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Sparkles
} from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import { getProducts, addProduct, updateProduct, deleteProduct } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { CategoryIcon } from '../../components/ui/CategoryIcon'
import { formatRupiah } from '../../utils/format'

const ProductSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, 'Nama produk minimal 3 karakter')
    .required('Nama produk wajib diisi'),
  type: Yup.string()
    .oneOf(['physical', 'service'], 'Tipe tidak valid')
    .required('Tipe produk wajib dipilih'),
  price: Yup.number()
    .typeError('Harga harus berupa angka')
    .min(0, 'Harga minimal Rp 0')
    .required('Harga wajib diisi'),
  stock: Yup.number()
    .typeError('Stok harus angka')
    .min(0, 'Stok minimal 0')
    .required('Jumlah stok wajib diisi'),
  category: Yup.string()
    .required('Kategori produk wajib diisi'),
  sku: Yup.string()
    .required('Kode SKU / Barcode wajib diisi'),
  unit: Yup.string()
    .default('Pcs')
})

export const Products = () => {
  const { tenant } = useAuth()
  const { toast, confirm } = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')

  // Modal & Stable SKU State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [defaultSku, setDefaultSku] = useState('SKU-1001')
  const [productImage, setProductImage] = useState('')
  const productImageRef = useRef(null)

  const handleProductImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.warning('Pilih format file gambar yang valid (JPG, PNG, WEBP).')
      return
    }
    const reader = new FileReader()
    reader.onload = (uploadEvent) => {
      setProductImage(uploadEvent.target.result)
      toast.success('Foto produk berhasil dimuat.')
    }
    reader.readAsDataURL(file)
  }

  const loadProductList = async () => {
    setLoading(true)
    try {
      const data = await getProducts(tenant?.id)
      setProducts(data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProductList()
  }, [tenant])

  const formik = useFormik({
    initialValues: {
      name: editingProduct?.name || '',
      type: editingProduct?.type || 'physical',
      price: editingProduct?.price || '',
      stock: editingProduct?.stock || 10,
      category: editingProduct?.metadata?.category || 'Makanan & Minuman',
      sku: editingProduct?.metadata?.sku || defaultSku,
      unit: editingProduct?.metadata?.unit || 'Pcs',
      promo: editingProduct?.metadata?.promo || '',
      description: editingProduct?.metadata?.description || '',
    },
    enableReinitialize: true,
    validationSchema: ProductSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = {
          name: values.name,
          type: values.type,
          price: Number(values.price),
          stock: values.type === 'service' ? 999 : Number(values.stock),
          metadata: {
            category: values.category,
            sku: values.sku,
            unit: values.unit,
            icon: values.type === 'service' ? 'Sparkles' : 'Package',
            image: productImage,
            promo: values.promo,
            description: values.description
          }
        }

        if (editingProduct) {
          await updateProduct(editingProduct.id, payload)
          toast.success(`Produk "${values.name}" berhasil diperbarui.`)
        } else {
          await addProduct(payload)
          toast.success(`Produk "${values.name}" berhasil ditambahkan ke katalog.`)
        }

        setIsModalOpen(false)
        setEditingProduct(null)
        resetForm()
        loadProductList()
      } catch (err) {
        toast.error(`Gagal menyimpan produk: ${err.message}`)
      } finally {
        setSubmitting(false)
      }
    },
  })

  const handleDelete = (id, name) => {
    confirm({
      title: 'Hapus Produk',
      message: `Apakah Anda yakin ingin menghapus produk "${name}" dari katalog toko? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Hapus Produk',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteProduct(id)
          toast.success(`Produk "${name}" berhasil dihapus.`)
          loadProductList()
        } catch (err) {
          toast.error(`Gagal menghapus produk: ${err.message}`)
        }
      }
    })
  }

  const handleOpenAdd = () => {
    const generated = `SKU-${Math.floor(1000 + Math.random() * 9000)}`
    setDefaultSku(generated)
    setEditingProduct(null)
    setProductImage('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod)
    setProductImage(prod.metadata?.image || prod.image || '')
    setIsModalOpen(true)
  }

  const handleRegenerateSku = () => {
    const newSku = `SKU-${Math.floor(1000 + Math.random() * 9000)}`
    setDefaultSku(newSku)
    formik.setFieldValue('sku', newSku)
    toast.info(`Kode SKU baru di-generate: ${newSku}`)
  }

  const categories = ['ALL', ...new Set(products.map(p => p.metadata?.category || 'Umum'))]

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.metadata?.sku?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'ALL' || (p.metadata?.category || 'Umum') === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-5">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-[#18191c] border-2 border-slate-300 dark:border-slate-800 shadow-google-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Produk & Inventori</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Kelola katalog barang fisik, stok laci, dan layanan jasa usaha Anda.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={Plus}
          onClick={handleOpenAdd}
        >
          Tambah Produk Baru
        </Button>
      </div>

      {/* Filter & Search */}
      <GlassCard className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau kode SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? 'border-brand-500 bg-brand-500/20 text-brand-700 dark:text-brand-300'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat === 'ALL' ? 'Semua Kategori' : cat}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Product Table */}
      <GlassCard className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-black/5 dark:bg-white/5 animate-shimmer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-1.5">
                    <div className="w-40 h-4 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="w-24 h-3 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-5 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="w-16 h-5 bg-slate-200 dark:bg-slate-800 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs p-6">
            Tidak ada produk yang sesuai dengan pencarian atau filter Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/5 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Nama Produk & SKU</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Tipe</th>
                  <th className="py-3 px-4 text-right">Harga Satuan</th>
                  <th className="py-3 px-4 text-center">Status Stok</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredProducts.map((p) => {
                  const isOutOfStock = p.type === 'physical' && p.stock <= 0
                  const isLowStock = p.type === 'physical' && p.stock > 0 && p.stock <= 5

                  return (
                    <tr key={p.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {p.metadata?.image ? (
                            <img 
                              src={p.metadata.image} 
                              alt={p.name} 
                              className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-white/10 flex-shrink-0 shadow-xs" 
                            />
                          ) : (
                            <CategoryIcon 
                              category={p.metadata?.category} 
                              name={p.name} 
                              size="sm" 
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 dark:text-white text-sm">{p.name}</span>
                              {p.metadata?.promo && (
                                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30">
                                  {p.metadata.promo}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              {p.metadata?.sku || 'TANPA-SKU'} • {p.metadata?.unit || 'Pcs'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                          {p.metadata?.category || 'Umum'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {p.type === 'service' ? (
                          <Badge variant="info" size="sm">Layanan/Jasa</Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">Fisik</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-black text-brand-700 dark:text-brand-300 font-mono text-sm">
                        {formatRupiah(p.price)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {p.type === 'service' ? (
                          <span className="text-[11px] text-brand-700 dark:text-brand-300 font-bold">Tak Terbatas (Jasa)</span>
                        ) : (
                          <Badge variant={isOutOfStock ? 'danger' : isLowStock ? 'warning' : 'success'} size="sm">
                            {isOutOfStock ? 'Habis (0)' : isLowStock ? `Sisa ${p.stock}` : `${p.stock} Tersedia`}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            title="Edit Produk"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Hapus Produk"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* MODAL TAMBAH & EDIT PRODUK */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Informasi Produk' : 'Tambah Produk Baru'}
        subtitle="Formulir validasi Formik & Yup untuk master data produk"
      >
        <form onSubmit={formik.handleSubmit} className="space-y-3.5">
          <Input
            label="Nama Produk"
            name="name"
            placeholder="Contoh: Kopi Susu Aren"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.name}
            touched={formik.touched.name}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                Tipe Produk <span className="text-rose-500">*</span>
              </label>
              <select
                name="type"
                value={formik.values.type}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full rounded-xl text-sm bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-semibold"
              >
                <option value="physical">Barang Fisik (Stok Dihitung)</option>
                <option value="service">Layanan / Jasa (Tanpa Stok)</option>
              </select>
            </div>

            <Input
              label="Kategori"
              name="category"
              placeholder="Contoh: Beverage, Bakery, Snack"
              value={formik.values.category}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.category}
              touched={formik.touched.category}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Harga Jual"
              name="price"
              type="number"
              prefix="Rp"
              placeholder="25000"
              value={formik.values.price}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.price}
              touched={formik.touched.price}
              required
            />

            {formik.values.type === 'physical' && (
              <Input
                label="Jumlah Stok"
                name="stock"
                type="number"
                placeholder="50"
                value={formik.values.stock}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.stock}
                touched={formik.touched.stock}
                required
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="relative">
              <Input
                label="Kode SKU / Barcode"
                name="sku"
                placeholder="SKU-001"
                value={formik.values.sku}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.sku}
                touched={formik.touched.sku}
                required
              />
              <button
                type="button"
                onClick={handleRegenerateSku}
                className="absolute right-2.5 top-8 p-1.5 rounded-lg text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                title="Acak / Generate SKU Baru"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <Input
              label="Satuan Unit"
              name="unit"
              placeholder="Pcs, Cup, Botol, Jam"
              value={formik.values.unit}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.unit}
              touched={formik.touched.unit}
            />
          </div>

          {/* Upload Foto Produk */}
          <div className="p-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-black/5 dark:bg-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Foto / Gambar Produk
              </span>
              <span className="text-[11px] text-slate-400 font-normal">PNG / JPG / WEBP</span>
            </div>

            <div className="flex items-center gap-3">
              {productImage ? (
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-brand-500 flex-shrink-0 shadow-sm">
                  <img src={productImage} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setProductImage('')}
                    className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-600 text-white"
                    title="Hapus Foto"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 dark:border-white/20 flex flex-col items-center justify-center text-slate-400 flex-shrink-0">
                  <ImageIcon className="w-5 h-5" />
                  <span className="text-[9px] mt-0.5 font-bold">No Foto</span>
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <input
                  type="file"
                  ref={productImageRef}
                  accept="image/*"
                  onChange={handleProductImageUpload}
                  className="hidden"
                  id="product-photo-upload"
                />
                <label
                  htmlFor="product-photo-upload"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer hover:border-brand-500 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  <span>{productImage ? 'Ganti Foto' : 'Unggah Foto Produk'}</span>
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Foto produk langsung tampil di web katalog publik pelanggan.
                </p>
              </div>
            </div>
          </div>

          {/* Label Promo & Deskripsi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Label Promo / Diskon (Opsional)"
              name="promo"
              placeholder="Contoh: Diskon 10%, Best Seller"
              value={formik.values.promo}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />

            <Input
              label="Deskripsi Singkat untuk Katalog"
              name="description"
              placeholder="Contoh: Bahan katun adem, ukuran M-XL"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </div>

          <div className="pt-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-bold"
              isLoading={formik.isSubmitting}
            >
              {editingProduct ? 'Simpan Perubahan Produk' : 'Tambahkan ke Katalog Toko'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

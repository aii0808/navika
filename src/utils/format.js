// Formatter mata uang Rupiah (Rp) dengan pemisah ribuan titik (.)
export const formatRupiah = (val) => {
  const num = Number(val) || 0
  const formatted = Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `Rp ${formatted}`
}

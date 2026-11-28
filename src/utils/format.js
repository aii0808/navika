// ==============================================================================
// UTILITY PEMISAH RIBUAN DENGAN TITIK (.) & SIMBOL RUPIAH (Rp)
// ==============================================================================

/**
 * Format angka ke format mata uang Rupiah Indonesia dengan pemisah titik (.)
 * Contoh: 15000 -> "Rp 15.000", 1250000 -> "Rp 1.250.000"
 */
export const formatRupiah = (val) => {
  const num = Number(val) || 0
  const formatted = Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `Rp ${formatted}`
}

/**
 * Format angka dengan pemisah ribuan titik (.) tanpa prefix Rp
 * Contoh: 15000 -> "15.000"
 */
export const formatRibuan = (val) => {
  const num = Number(val) || 0
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

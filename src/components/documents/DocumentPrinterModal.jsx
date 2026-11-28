import React, { useRef } from 'react'
import { Printer, Download, X, FileText, CheckCircle, Store, Truck, Stamp } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { formatRupiah } from '../../utils/format'

// Helper Konversi Angka ke Huruf Terbilang Bahasa Indonesia
const angkaKeTerbilang = (angka) => {
  const bilangan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas']
  const n = Math.floor(Math.abs(Number(angka)))

  if (n < 12) return bilangan[n]
  if (n < 20) return angkaKeTerbilang(n - 10) + ' Belas'
  if (n < 100) return angkaKeTerbilang(Math.floor(n / 10)) + ' Puluh ' + bilangan[n % 10]
  if (n < 200) return 'Seratus ' + angkaKeTerbilang(n - 100)
  if (n < 1000) return angkaKeTerbilang(Math.floor(n / 100)) + ' Ratus ' + angkaKeTerbilang(n % 100)
  if (n < 2000) return 'Seribu ' + angkaKeTerbilang(n - 1000)
  if (n < 1000000) return angkaKeTerbilang(Math.floor(n / 1000)) + ' Ribu ' + angkaKeTerbilang(n % 1000)
  if (n < 1000000000) return angkaKeTerbilang(Math.floor(n / 1000000)) + ' Juta ' + angkaKeTerbilang(n % 1000000)
  return angka.toString()
}

export const DocumentPrinterModal = ({
  isOpen,
  onClose,
  documentType = 'receipt', // 'receipt', 'invoice', 'delivery_order'
  data = {}
}) => {
  const { tenant } = useAuth()
  const printRef = useRef(null)

  const handlePrint = () => {
    window.print()
  }

  const currentDateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const totalNominal = Number(data?.total_amount || data?.total || 150000)
  const terbilangText = angkaKeTerbilang(totalNominal) + ' Rupiah'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        documentType === 'delivery_order' 
          ? 'Surat Jalan Pengiriman Barang' 
          : documentType === 'invoice' 
          ? 'Kwitansi Pembayaran Resmi' 
          : 'Struk Kasir Penjualan'
      }
      subtitle="Pratinjau cetak dokumen bisnis otomatis siap cetak printer"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Printable Paper Canvas */}
        <div 
          ref={printRef}
          className={`printable-area ${documentType === 'receipt' ? 'thermal-receipt' : 'full-page'} p-6 sm:p-8 rounded-2xl bg-white text-slate-900 border border-slate-300 shadow-md font-sans text-xs sm:text-sm overflow-hidden`}
        >
          {/* ======================================================== */}
          {/* TIPE 1: SURAT JALAN PENGIRIMAN / LOGISTIK (Retail & Antar)*/}
          {/* ======================================================== */}
          {documentType === 'delivery_order' && (
            <div className="space-y-5">
              {/* Kop Dokumen */}
              <div className="flex justify-between items-start pb-4 border-b-2 border-slate-900">
                <div>
                  <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase">
                    {tenant?.name || 'NAVIKA STORE & LOGISTIK'}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Universal Micro-ERP & POS System (Navigasi • Niaga • Karya)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Karya: Ari Suandi Putra • Hub Operasional Terpadu
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 font-black text-sm uppercase bg-slate-900 text-white rounded">
                    SURAT JALAN
                  </span>
                  <p className="font-mono text-xs font-bold mt-1">NO: SJ-{Date.now().toString().slice(-6)}</p>
                  <p className="text-xs text-slate-600">{currentDateStr}</p>
                </div>
              </div>

              {/* Data Pengiriman & Penerima */}
              <div className="grid grid-cols-2 gap-4 py-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <div>
                  <p className="font-bold text-slate-500 uppercase text-[10px]">Alamat Tujuan Penerima:</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">{data?.recipient || 'Budi Santoso'}</p>
                  <p className="text-slate-600 mt-0.5">{data?.address || 'Jl. Senopati No. 42, Kebayoran Baru'}</p>
                  <p className="text-slate-600 font-mono mt-0.5">Telp: {data?.phone || '0812-3456-7890'}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-500 uppercase text-[10px]">Data Armada & Kurir:</p>
                  <p className="font-bold text-slate-900 mt-0.5">{data?.courier || 'Andi Saputra (Armada 01)'}</p>
                  <p className="text-slate-600">Kendaraan: Motor Roda Dua / Mobil Box</p>
                  <p className="text-slate-600 font-mono">Estimasi Jarak: {data?.distance || '2.4 KM'}</p>
                </div>
              </div>

              {/* Tabel Daftar Barang */}
              <table className="w-full text-left border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 font-bold">
                    <th className="p-2 border border-slate-300 w-10 text-center">No</th>
                    <th className="p-2 border border-slate-300">Deskripsi Barang / Produk</th>
                    <th className="p-2 border border-slate-300 w-20 text-center">Jumlah</th>
                    <th className="p-2 border border-slate-300 w-24">Satuan</th>
                    <th className="p-2 border border-slate-300">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.items ? (
                    typeof data.items === 'string' ? (
                      <tr>
                        <td className="p-2 border border-slate-300 text-center">1</td>
                        <td className="p-2 border border-slate-300 font-semibold">{data.items}</td>
                        <td className="p-2 border border-slate-300 text-center font-bold">1</td>
                        <td className="p-2 border border-slate-300">Paket</td>
                        <td className="p-2 border border-slate-300 text-slate-500">Kondisi Baik & Segel</td>
                      </tr>
                    ) : (
                      data.items.map((item, i) => (
                        <tr key={i}>
                          <td className="p-2 border border-slate-300 text-center">{i + 1}</td>
                          <td className="p-2 border border-slate-300 font-semibold">{item.name}</td>
                          <td className="p-2 border border-slate-300 text-center font-bold">{item.qty}</td>
                          <td className="p-2 border border-slate-300">Pcs</td>
                          <td className="p-2 border border-slate-300 text-slate-500">Baik / Sesuai PO</td>
                        </tr>
                      ))
                    )
                  ) : (
                    <tr>
                      <td className="p-2 border border-slate-300 text-center">1</td>
                      <td className="p-2 border border-slate-300 font-semibold">Pesanan Niaga Navika</td>
                      <td className="p-2 border border-slate-300 text-center font-bold">1</td>
                      <td className="p-2 border border-slate-300">Paket</td>
                      <td className="p-2 border border-slate-300 text-slate-500">Segel Aman</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Tanda Tangan Tripartit */}
              <div className="grid grid-cols-3 gap-4 pt-6 text-center text-xs">
                <div>
                  <p className="font-semibold text-slate-600">Pengirim / Gudang</p>
                  <div className="h-14 flex items-end justify-center font-bold text-slate-900 border-b border-slate-400">
                    ( {tenant?.name || 'Staff Navika'} )
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-slate-600">Sopir / Kurir Antar</p>
                  <div className="h-14 flex items-end justify-center font-bold text-slate-900 border-b border-slate-400">
                    ( {data?.courier?.split('(')[0] || 'Kurir Ekspedisi'} )
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-slate-600">Penerima Barang</p>
                  <div className="h-14 flex items-end justify-center font-bold text-slate-900 border-b border-slate-400">
                    ( {data?.recipient || 'Pelanggan'} )
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TIPE 2: KWITANSI RESMI (Jasa, Layanan, Grosir)           */}
          {/* ======================================================== */}
          {documentType === 'invoice' && (
            <div className="space-y-4">
              {/* Header Kwitansi */}
              <div className="flex justify-between items-center pb-3 border-b-2 border-slate-800">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    {tenant?.name || 'NAVIKA NIAGA'}
                  </h2>
                  <p className="text-[11px] text-slate-600">Bukti Pembayaran & Kwitansi Sah</p>
                </div>
                <div className="text-right">
                  <span className="font-black text-base uppercase bg-emerald-800 text-white px-3 py-1 rounded">
                    KWITANSI RESMI
                  </span>
                  <p className="font-mono text-xs font-bold mt-1">NO: KW-{Date.now().toString().slice(-6)}</p>
                </div>
              </div>

              {/* Isi Kwitansi Form Style */}
              <div className="space-y-3 py-2 text-xs sm:text-sm">
                <div className="flex border-b border-slate-200 pb-2">
                  <span className="w-36 text-slate-500 font-semibold">Telah Diterima Dari:</span>
                  <span className="font-bold text-slate-900 flex-1 uppercase">
                    {data?.recipient || data?.customerName || 'Bapak / Ibu Pelanggan Setia'}
                  </span>
                </div>

                <div className="flex border-b border-slate-200 pb-2 bg-slate-50 p-2 rounded-lg">
                  <span className="w-36 text-slate-500 font-semibold">Uang Sejumlah:</span>
                  <span className="font-bold text-slate-900 flex-1 italic text-emerald-800">
                    # {terbilangText} #
                  </span>
                </div>

                <div className="flex border-b border-slate-200 pb-2">
                  <span className="w-36 text-slate-500 font-semibold">Untuk Pembayaran:</span>
                  <span className="font-semibold text-slate-800 flex-1">
                    Pelunasan Transaksi Penjualan Produk & Jasa ({data?.id || 'POS-NAVIKA'})
                  </span>
                </div>
              </div>

              {/* Nominal Angka & Tanda Tangan */}
              <div className="flex justify-between items-end pt-4">
                <div className="p-3 bg-slate-100 rounded-xl border border-slate-300">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Jumlah Nominal:</span>
                  <span className="text-xl font-black font-mono text-slate-900">
                    {formatRupiah(totalNominal)}
                  </span>
                </div>

                <div className="text-center text-xs">
                  <p className="text-slate-600">{currentDateStr}</p>
                  <p className="text-slate-500 text-[10px]">Tanda Tangan Kasir / Kas:</p>
                  <div className="h-14 flex items-end justify-center font-bold text-slate-900 border-b border-slate-400 min-w-[150px]">
                    ( {data?.cashier_name || 'Kasir Navika'} )
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TIPE 3: STRUK KASIR THERMAL (POS & F&B Kafe)              */}
          {/* ======================================================== */}
          {documentType === 'receipt' && (
            <div className="max-w-xs mx-auto font-mono text-xs space-y-3 text-slate-800">
              <div className="text-center border-b border-dashed border-slate-400 pb-2">
                <h4 className="font-black text-sm text-slate-900 uppercase">{tenant?.name || 'NAVIKA STORE'}</h4>
                <p className="text-[10px] text-slate-600">Sistem Micro-ERP & POS Terpadu</p>
                <p className="text-[10px] text-slate-500 mt-1">{currentDateStr} • {new Date().toLocaleTimeString('id-ID')}</p>
              </div>

              <div className="space-y-1 border-b border-dashed border-slate-400 py-2">
                {data?.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.qty}x {item.name}</span>
                    <span className="font-bold">{formatRupiah(item.price * item.qty)}</span>
                  </div>
                )) || (
                  <div className="flex justify-between">
                    <span>1x Transaksi Penjualan</span>
                    <span className="font-bold">{formatRupiah(totalNominal)}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1 font-bold pt-1">
                <div className="flex justify-between text-slate-900 text-sm">
                  <span>TOTAL:</span>
                  <span>{formatRupiah(totalNominal)}</span>
                </div>
                <div className="flex justify-between text-slate-600 text-xs font-normal">
                  <span>METODE:</span>
                  <span>{data?.payment_method?.toUpperCase() || 'CASH'}</span>
                </div>
              </div>

              <div className="text-center border-t border-dashed border-slate-400 pt-2 text-[10px] text-slate-500">
                <p>Terima Kasih atas Kunjungan Anda!</p>
                <p className="text-[9px] mt-0.5">NAVIKA by Ari Suandi Putra</p>
              </div>
            </div>
          )}

          {/* Copyright Stamp Footer */}
          <div className="mt-6 pt-3 border-t border-slate-200 text-center text-[10px] text-slate-400 font-semibold">
            Dokumen Sah Diterbitkan oleh NAVIKA Platform (Navigasi • Niaga • Karya) &copy; 2026 Ari Suandi Putra.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            className="font-bold"
          >
            Tutup
          </Button>
          <Button
            variant="primary"
            icon={Printer}
            onClick={handlePrint}
            className="font-bold"
          >
            Cetak Dokumen Sekarang (Print)
          </Button>
        </div>
      </div>
    </Modal>
  )
}

window.NadevConfig = {
  appName: "Nadev POS",
  currency: "IDR",
  nav: [
    { label: "MENU UTAMA", items: [
      { id: "dashboard", label: "Dashboard", icon: "⌂", href: "../dashboard.html" },
      { id: "kasir", label: "Kasir", icon: "▣", href: "kasir.html" },
      { id: "transaksi", label: "Transaksi", icon: "↗", href: "transaksi.html" },
      { id: "pembayaran", label: "Pembayaran", icon: "▤", href: "pembayaran.html" }
    ] },
    { label: "INVENTARIS", items: [
      { id: "produk", label: "Produk", icon: "◈", href: "produk.html" },
      { id: "kategori", label: "Kategori", icon: "▦", href: "kategori.html" },
      { id: "stok", label: "Stok barang", icon: "▥", href: "stok.html" },
      { id: "pelanggan", label: "Pelanggan", icon: "♙", href: "pelanggan.html" },
      { id: "supplier", label: "Supplier", icon: "♧", href: "supplier.html" }
    ] },
    { label: "LAINNYA", items: [
      { id: "laporan", label: "Laporan", icon: "▧", href: "laporan.html" },
      { id: "pengguna", label: "Pengguna", icon: "♧", href: "pengguna.html" },
      { id: "pengaturan", label: "Pengaturan", icon: "⚙", href: "pengaturan.html" }
    ] }
  ],
  pages: {
    dashboard: { title: "Dashboard", subtitle: "Ringkasan performa toko Anda hari ini." },
    kasir: { title: "Kasir", subtitle: "Pilih produk, atur jumlah, lalu selesaikan pembayaran." },
    transaksi: { title: "Transaksi", subtitle: "Pantau dan telusuri semua transaksi toko." },
    "detail-transaksi": { title: "Detail transaksi", subtitle: "Informasi lengkap transaksi yang dipilih." },
    pembayaran: { title: "Pembayaran", subtitle: "Riwayat metode dan status pembayaran." },
    produk: { title: "Produk", subtitle: "Kelola katalog dan harga produk." },
    kategori: { title: "Kategori", subtitle: "Atur kelompok produk toko Anda." },
    stok: { title: "Stok barang", subtitle: "Pantau persediaan dan lakukan penyesuaian stok." },
    pelanggan: { title: "Pelanggan", subtitle: "Kelola nomor telepon dan poin member pelanggan." },
    supplier: { title: "Supplier", subtitle: "Kelola data pemasok barang." },
    laporan: { title: "Laporan", subtitle: "Ikhtisar penjualan dan produk terlaris." },
    pengguna: { title: "Pengguna", subtitle: "Kelola akun pengguna aplikasi." },
    pengaturan: { title: "Pengaturan", subtitle: "Sesuaikan informasi dan preferensi toko." }
  }
};

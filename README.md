# Nadev POS

Prototipe aplikasi kasir front-end menggunakan HTML, CSS, dan JavaScript tanpa framework atau dependensi tambahan.

## Menjalankan aplikasi

1. Buka folder proyek menggunakan VS Code.
2. Jalankan `index.html` dengan ekstensi server lokal seperti Live Server, atau sajikan folder ini melalui web server lokal.
3. Masuk dengan akun demo **admin** dan kata sandi **admin123**.
4. Buka halaman **Kasir** untuk membuat transaksi. Data awal contoh akan dibuat otomatis saat pertama kali dibutuhkan.

Penggunaan server lokal disarankan agar navigasi ant halaman bekerja konsisten. Font DM Sans dan Manrope dimuat dari Google Fonts; bila tidak tersedia, font sistem digunakan.

## Fitur prototipe

- Dashboard dengan ringkasan penjualan, transaksi terbaru, dan stok menipis.
- Kasir dengan pencarian produk, scan barcode/SKU menggunakan scanner USB/Bluetooth yang berfungsi seperti keyboard, keranjang, dan pembayaran tunai/non-tunai.
- Pesanan kasir dapat ditahan, dipulihkan, atau dihapus; keranjang aktif otomatis ditahan dahulu saat pengguna melanjutkan pesanan lain.
- Retur parsial dari detail transaksi; nilai refund memakai harga jual transaksi awal, barang retur kembali ke stok dan tercatat pada riwayat pembayaran.
- Pengurangan stok otomatis setelah pembayaran dan penyesuaian stok manual dengan riwayat.
- Pengelolaan produk, kategori, pelanggan, supplier, dan pengguna.
- Profil member menyimpan nomor telepon dan poin; transaksi member menambah 1 poin per Rp1.000 (dibulatkan ke bawah), retur menyesuaikan poin, dan poin belum dapat ditukar.
- Ringkasan stok keseluruhan menampilkan jumlah unit semua produk di halaman Stok barang.
- Riwayat transaksi dan pembayaran, detail struk yang dapat dicetak, serta laporan produk terlaris dalam CSV.
- Filter tanggal awal/akhir pada riwayat transaksi, pembayaran, dan laporan; ringkasan serta ekspor CSV laporan mengikuti rentang yang dipilih.
- Riwayat transaksi dan pembayaran menampilkan semua tanggal secara default; laporan memulai dari tanggal hari ini, dengan pintasan bulan ini/bulan lalu dan pengaturan rentang manual.
- Pengaturan dasar toko dan reset data demo.
- Penyimpanan data pada `localStorage` browser.

## Struktur

- `config/app.js`: konfigurasi nama halaman dan navigasi.
- `includes/`: fragmen HTML untuk acuan bagian layout bersama.
- `js/storage.js`: penyimpanan lokal dan data contoh.
- `js/app.js`: shell navigasi, format data, tabel generik, dan helper UI.
- `js/`: logika fitur tiap halaman.
- `assets/css/`: gaya dasar, layout, halaman, tabel, dan responsivitas.

## Batasan dan keamanan

Ini adalah **prototipe sisi-klien**, bukan sistem kasir siap produksi. Data hanya ada di browser/perangkat yang digunakan dan dapat diubah melalui developer tools. Login demo hanya simulasi, bukan autentikasi aman. Sebelum digunakan untuk operasional, hubungkan aplikasi ke backend dan database, implementasikan autentikasi serta otorisasi server, validasi transaksi di server, audit log, backup, dan kebijakan pajak/struk sesuai kebutuhan bisnis.

Scanner barcode yang didukung pada prototipe ini adalah scanner USB/Bluetooth mode keyboard (keyboard wedge): fokuskan kolom scan, lalu scanner mengirim kode dan tombol Enter. Kode barcode diatur di data produk; SKU juga dapat dipakai untuk scan. Retur hanya dicatat sebagai transaksi demo dan **tidak** mengirim dana/refund sungguhan ke bank atau penyedia pembayaran.

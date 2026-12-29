# PTC Engage

Jalankan `python serve.py` di folder proyek, lalu buka
[localhost:8000](http://localhost:8000/). ES modules memerlukan server HTTP.
Tidak ada langkah build atau instalasi npm.

## Panduan edit

| Lokasi | Isi |
| --- | --- |
| `index.html` | Titik masuk, urutan CSS dan modul utama |
| `js/main.js`, `js/app.js` | Inisialisasi dan kerangka aplikasi |
| `js/router.js` | Pembacaan URL, navigasi, tombol kembali dan maju |
| `js/routes.js` | Pemetaan halaman admin dan booth ke komponen |
| `js/core/menu.js` | Nama menu, ikon, dan grup sidebar |
| `js/pages/` | Halaman dashboard, event, peserta, laporan, dan lainnya |
| `js/components/` | Sidebar, navbar, tabel, dialog, formulir, grafik, dan kartu |
| `js/core/state.js` | Event aktif, booth, dan sesi pengguna |
| `js/data/` | Data contoh, referensi gambar, dan penyimpanan IndexedDB |
| `js/i18n/` | Kamus Indonesia–Inggris dan fungsi penerjemah |
| `css/` | CSS per bagian. Gaya dashboard ada di analytics.css |
| `assets/` | Gambar dan font lokal |
| `vendor/runtime.js` | Pustaka React, MUI, editor bawaan dan dependensi dari bundle lama |

Untuk menambah menu admin, buat komponen di `js/pages/`, masukkan kunci menu
di `js/core/menu.js`, lalu daftarkan komponen dengan kunci yang sama di
`js/routes.js`. Halaman yang berbagi alur seperti create dan edit memakai
komponen yang sama. Portal peserta menggunakan `js/pages/portal.js` sebagai kerangka.

Vercel dan server lokal menyajikan `index.html` untuk URL halaman saat dibuka langsung atau di-refresh. Navigasi di aplikasi menggunakan History API. Tautan lama dengan tanda pagar otomatis beralih ke URL baru.

## Contoh URL

- `/home` membuka dashboard admin.
- `/events` membuka daftar event.
- `/workspace?event=2` membuka dashboard event dengan indeks 2.
- `/edit?event=1&section=event-modules` membuka bagian modul event.
- `/queue?event=1&booth=1` membuka antrean booth.
- `/portal` membuka portal peserta.

Indeks event dan booth dimulai dari nol. Data demo tersimpan di browser
masing-masing. Tiket dan antrean pribadi memerlukan pilihan aktif dalam sesi.
URL tidak menyertakan data pribadi. Bila pilihan tidak tersedia, aplikasi
mengarahkan pengguna ke portal atau detail event.

# PTC Engage

Jalankan `python serve.py` di folder proyek, lalu buka
[localhost:8000](http://localhost:8000/). ES modules memerlukan server HTTP.
Halaman statis dapat dijalankan tanpa npm. Endpoint tes SMTP memerlukan Node.js dan Vercel.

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

## Pengaturan

- `/settings` mengelola profil dan penghapusan akun lokal. Menghapus pemilik membuat pemilik demo pengganti agar acara masih bisa dibuka. Log dan data acara tetap tersimpan.
- `/security` mengubah kata sandi demo dan menampilkan riwayat peramban lokal. Pratinjau role, kode pemulihan demo dan penyimpanan lokal tidak menyediakan autentikasi produksi. Gunakan data fiktif.
- `/preferences` dan `/inbox` mengelola preferensi dan daftar notifikasi.
- `/legal` mengelola draf, versi terbit dan lampiran PDF untuk syarat dan privasi.
- `/smtp` mengelola konfigurasi tampilan di browser. Jalankan `npm ci` dan `vercel dev` untuk menguji fungsi server secara lokal. Tes koneksi memeriksa sambungan TLS tanpa mengirim pesan.

## Pengiriman email uji

Pilih penyedia dan isi alamat pengirim di /smtp. Google, Microsoft 365, SendGrid dan Postmark dapat diuji dengan kredensial sendiri. Mode ini hanya mengirim ke alamat pengirim. Kunci dikirim ke fungsi Vercel untuk satu pengujian lalu dikosongkan di formulir. Tombol simpan hanya menyimpan preferensi nonrahasia secara lokal. Jangan memasukkan kredensial ke repositori atau data demo.

Mode Vercel memakai variabel lingkungan berikut. Untuk menggunakan host kustom dengan kredensial sekali pakai, atur SMTP_HOST dan SMTP_TEST_TOKEN serta SMTP_PORT bila memakai port selain 465 atau 587.

| Variabel | Fungsi |
| --- | --- |
| SMTP_HOST | Host penyedia yang sama dengan pilihan di halaman SMTP |
| SMTP_PORT | Port tambahan yang diizinkan pada host kustom |
| SMTP_USER | Nama pengguna SMTP. Untuk SendGrid gunakan apikey |
| SMTP_PASS | Kata sandi atau kunci SMTP. Untuk OAuth2 gunakan SMTP_ACCESS_TOKEN sebagai gantinya |
| SMTP_FROM | Alamat pengirim terverifikasi yang harus sama dengan formulir |
| SMTP_TEST_TO | Alamat penerima untuk mode Vercel |
| SMTP_TEST_TOKEN | Token akses pengujian server, berbeda dari kata sandi SMTP |

Port 465 menggunakan TLS sejak koneksi dibuka. Port lain mewajibkan STARTTLS. Subjek dan isi uji tetap. Status diterima berarti penyedia menerima pesan untuk diproses. Periksa kotak masuk untuk memastikan pengantaran.

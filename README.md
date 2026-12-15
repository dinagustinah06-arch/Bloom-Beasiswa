# Bloom Beasiswa - Website Informasi Beasiswa Mahasiswa

![Logo Bloom Beasiswa](img/logo-penuh.jpg)

Project UAS Pemrograman Web 1 (Paket G), Program Studi Sistem Informasi, Universitas Pamulang Kampus Serang, Semester Ganjil TA 2026/2027.

## Identitas Mahasiswa
| Keterangan | Isi |
|---|---|
| Nama | **(isi nama lengkap)** |
| NIM | **(isi NIM)** |
| Nomor Absensi | 6 |
| Tema Proyek | Tema 6 - Website Informasi Beasiswa Mahasiswa |

## Deskripsi dan Tujuan
Bloom Beasiswa adalah website informasi beasiswa untuk mahasiswa. Isinya jenis beasiswa, persyaratan, jadwal, dokumen yang dibutuhkan, dan formulir pendaftaran. Tujuannya agar mahasiswa tidak ketinggalan deadline dan tahu syarat sebelum mendaftar. Seluruh data adalah **data simulasi** untuk keperluan tugas.

**Inovasi: Jalur Desain.** Banyak beasiswa bidang kreatif meminta karya, bukan hanya nilai. Website ini menyediakan:
1. **Brief tantangan desain**: tema, karya yang diminta, format, ukuran, dan kriteria penilaian tiap beasiswa desain.
2. **Cek kesiapan portofolio**: checklist dengan progress bar dan pesan yang berubah sesuai progres.
3. **Kolom portofolio dinamis**: pada formulir, kolom tautan portofolio muncul dan wajib diisi hanya jika beasiswa yang dipilih berjalur desain.

## Fitur Utama
- Beranda dengan ringkasan dan kartu deadline terdekat.
- Daftar beasiswa dari file JSON (AJAX) dengan pencarian, filter jenis, dan filter bidang.
- Rincian persyaratan yang bisa dibuka-tutup.
- Jadwal pendaftaran diurutkan berdasarkan deadline.
- Formulir pendaftaran dengan validasi (nama, kampus, email, telepon, semester, IPK, beasiswa, portofolio, alasan), cek IPK minimal, dan pencegahan pendaftaran ganda.
- Tabel pendaftar: tambah, hapus satu, hapus semua, disimpan di localStorage.
- Tampilan responsif untuk komputer dan smartphone.

## Teknologi
HTML5 (semantik), CSS3 (variabel, grid, flexbox, media query), JavaScript (DOM, event, array, perulangan, localStorage), jQuery 3.7.1 (selector, manipulasi elemen, efek, event, `.on()`), dan AJAX (`$.ajax()` mengambil `data/beasiswa.json`).

## Struktur Folder
```
bloom-beasiswa/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── script.js        (JavaScript murni: form, validasi, tabel, checklist)
│   └── jquery-app.js    (jQuery dan AJAX)
├── data/
│   └── beasiswa.json
└── img/
    ├── logo.png, logo-penuh.jpg, favicon.png
    ├── hero.jpg
    ├── card-pemerintah.jpg, card-swasta.jpg, card-lembaga.jpg, card-desain.jpg
    └── banner-desain.jpg
```

## Petunjuk Menjalankan
Karena memakai AJAX, website harus dijalankan lewat server, bukan klik dua kali `index.html`.
1. Clone atau unduh repository ini.
2. Buka folder di VS Code, klik kanan `index.html`, pilih **Open with Live Server**.
3. Atau buka versi online lewat GitHub Pages.

## Tautan Website
- GitHub Pages: **(isi tautan)**

## Screenshot
| Komputer | Smartphone |
|---|---|
| ![Desktop](img/screenshot-desktop.png) | ![Mobile](img/screenshot-mobile.png) |

## Video Tutorial
- Tautan video: **(isi tautan)**

## Sumber Gambar
- Logo Bloom Beasiswa: **(isi: dibuat sendiri / dengan bantuan alat desain apa)**
- Foto dan ilustrasi pada kartu, hero, dan banner: **(isi sumber masing-masing, misalnya koleksi pribadi / Pinterest / Unsplash)**

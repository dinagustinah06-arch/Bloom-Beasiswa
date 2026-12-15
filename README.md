# Bloom Beasiswa - Website Informasi Beasiswa Mahasiswa

![Logo Bloom Beasiswa](img/logo-penuh.jpg)

Project UAS Pemrograman Web 1 (Paket G), Program Studi Sistem Informasi, Universitas Pamulang Kampus Serang, Semester Ganjil TA 2026/2027.

## Identitas Mahasiswa
| Keterangan | Isi |
|---|---|
| Nama | Dina Gustinah |
| NIM | 241091700218|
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
    ├── screenshot-Desktop.png, screenshot-Mobile.png
    ├── card-pemerintah.jpg, card-swasta.jpg, card-lembaga.jpg, card-desain.jpg
    └── banner-desain.jpg
```

## Tautan Website
- GitHub Pages: https://dinagustinah06-arch.github.io/Bloom-Beasiswa/

## Screenshot
| Komputer | Smartphone |
|---|---|
| ![Desktop](img/screenshot-Desktop.png) | ![Mobile](img/screenshot-Mobile.png) |

## Video Tutorial
- Tautan video: **(isi tautan)**

## Sumber Gambar
- Foto dan ilustrasi pada kartu, hero, dan banner: pinterest

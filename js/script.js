"use strict";

// ---------- data utama ----------
const KUNCI_STORAGE = "bloom_pendaftar";
const MAKS_ALASAN = 300;
let daftarBeasiswa = [];   // diisi dari AJAX (lihat jquery-app.js)
let pendaftar = [];        // data pendaftar, disimpan di localStorage
let timerToast = null;

// ---------- fungsi kecil yang dipakai di mana-mana ----------

// selisih hari antara hari ini dan tanggal deadline (negatif = sudah lewat)
function hitungSisaHari(tanggal) {
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  const batas = new Date(tanggal + "T00:00:00");
  return Math.ceil((batas - hariIni) / 86400000);
}

function formatTanggal(tanggal) {
  return new Date(tanggal + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  });
}

function tampilToast(pesan, tipe) {
  const toast = document.getElementById("toast");
  toast.textContent = pesan;
  toast.className = "toast " + (tipe || "info") + " tampil";
  clearTimeout(timerToast);
  timerToast = setTimeout(function () {
    toast.classList.remove("tampil");
  }, 4000);
}

// cari satu beasiswa berdasarkan id, kalau tidak ketemu balikin null
function cariBeasiswa(id) {
  for (const b of daftarBeasiswa) {
    if (String(b.id) === String(id)) {
      return b;
    }
  }
  return null;
}

// dibuat global supaya bisa dipakai juga oleh jquery-app.js
window.hitungSisaHari = hitungSisaHari;
window.formatTanggal = formatTanggal;
window.tampilToast = tampilToast;

// ---------- localStorage ----------
function muatPendaftar() {
  try {
    const teks = localStorage.getItem(KUNCI_STORAGE);
    const data = teks ? JSON.parse(teks) : [];
    pendaftar = Array.isArray(data) ? data : [];
  } catch (e) {
    pendaftar = [];
  }
}

function simpanPendaftar() {
  try {
    localStorage.setItem(KUNCI_STORAGE, JSON.stringify(pendaftar));
  } catch (e) {
    tampilToast("Data tidak bisa disimpan permanen di browser ini.", "galat");
  }
}

// ---------- ringkasan di beranda ----------
function hitungRingkasan() {
  let dibuka = 0;
  let desainDibuka = 0;

  for (const b of daftarBeasiswa) {
    if (hitungSisaHari(b.deadline) < 0) {
      continue; // sudah tutup, lewati
    }
    dibuka++;
    if (b.bidang === "Desain") {
      desainDibuka++;
    }
  }

  document.getElementById("statTotal").textContent = daftarBeasiswa.length;
  document.getElementById("statBuka").textContent = dibuka;
  document.getElementById("statDesain").textContent = desainDibuka;

  // urutkan dari deadline paling dekat, ambil yang pertama masih buka
  const urut = daftarBeasiswa.slice().sort(function (a, b) {
    return a.deadline.localeCompare(b.deadline);
  });

  let terdekat = null;
  for (let i = 0; i < urut.length; i++) {
    if (hitungSisaHari(urut[i].deadline) >= 0) {
      terdekat = urut[i];
      break; // ketemu, berhenti
    }
  }

  const elNama = document.getElementById("deadlineNama");
  const elSisa = document.getElementById("deadlineSisa");
  const elTgl = document.getElementById("deadlineTgl");

  if (terdekat) {
    const sisa = hitungSisaHari(terdekat.deadline);
    elNama.textContent = terdekat.nama;
    elSisa.textContent = sisa === 0 ? "Ditutup hari ini" : "Sisa " + sisa + " hari";
    // kalau tinggal seminggu atau kurang, warnanya jadi merah
    elSisa.style.color = sisa <= 7 ? "#b3382a" : "#c2477a";
    elTgl.textContent = "Batas pendaftaran: " + formatTanggal(terdekat.deadline);
  } else {
    elNama.textContent = "Semua pendaftaran sudah ditutup";
    elSisa.textContent = "";
    elTgl.textContent = "";
  }
}

// ---------- pilihan beasiswa di form ----------
function isiPilihanBeasiswa() {
  const select = document.getElementById("beasiswa-pilih");
  select.length = 1; // sisakan opsi pertama saja

  for (const b of daftarBeasiswa) {
    if (hitungSisaHari(b.deadline) < 0) {
      continue; // beasiswa yang sudah tutup tidak ditampilkan
    }
    const opsi = document.createElement("option");
    opsi.value = String(b.id);
    opsi.textContent = b.bidang === "Desain" ? b.nama + " (Jalur Desain)" : b.nama;
    select.appendChild(opsi);
  }
}

// kolom portofolio cuma muncul kalau beasiswa yang dipilih butuh portofolio
function aturKolomPortofolio() {
  const b = cariBeasiswa(document.getElementById("beasiswa-pilih").value);
  const wadah = document.getElementById("wadahPortofolio");

  if (b && b.butuh_portofolio) {
    wadah.classList.remove("sembunyi");
  } else {
    wadah.classList.add("sembunyi");
    document.getElementById("portofolio").value = "";
    bersihkanGalat("portofolio");
  }
}

// dipanggil dari jquery-app.js setelah data JSON berhasil diambil
document.addEventListener("beasiswa:dimuat", function (e) {
  daftarBeasiswa = e.detail;
  isiPilihanBeasiswa();
  hitungRingkasan();
});

// ---------- validasi form ----------
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEPON = /^(\+62|62|0)8[1-9][0-9]{7,10}$/;
const REGEX_NAMA = /^[A-Za-z .'-]+$/;
const REGEX_URL = /^https?:\/\/[^\s/$.?#]+\.[^\s]{2,}$/i;
const DAFTAR_FIELD = ["nama", "kampus", "email", "telepon", "semester", "ipk", "beasiswa", "portofolio", "alasan"];

// beasiswa itu id-nya "beasiswa-pilih", sisanya sama dengan nama field
function idInput(field) {
  return field === "beasiswa" ? "beasiswa-pilih" : field;
}

function ambilData() {
  return {
    nama: document.getElementById("nama").value.trim(),
    kampus: document.getElementById("kampus").value.trim(),
    email: document.getElementById("email").value.trim(),
    telepon: document.getElementById("telepon").value.replace(/[\s-]/g, ""),
    semester: document.getElementById("semester").value.trim(),
    ipk: document.getElementById("ipk").value.trim().replace(",", "."),
    beasiswaId: document.getElementById("beasiswa-pilih").value,
    portofolio: document.getElementById("portofolio").value.trim(),
    alasan: document.getElementById("alasan").value.trim()
  };
}

// balikin objek galat: kalau kosong berarti semua isian valid
function validasi(data) {
  const galat = {};

  if (data.nama === "") {
    galat.nama = "Nama lengkap wajib diisi.";
  } else if (data.nama.length < 3) {
    galat.nama = "Nama minimal 3 karakter.";
  } else if (!REGEX_NAMA.test(data.nama)) {
    galat.nama = "Nama hanya boleh berisi huruf dan spasi.";
  }

  if (data.kampus === "") {
    galat.kampus = "Asal kampus wajib diisi.";
  } else if (data.kampus.length < 3) {
    galat.kampus = "Nama kampus minimal 3 karakter.";
  }

  if (data.email === "") {
    galat.email = "Email wajib diisi.";
  } else if (!REGEX_EMAIL.test(data.email)) {
    galat.email = "Format email tidak valid. Contoh: nama@gmail.com";
  }

  if (data.telepon === "") {
    galat.telepon = "Nomor telepon wajib diisi.";
  } else if (!REGEX_TELEPON.test(data.telepon)) {
    galat.telepon = "Nomor tidak valid. Awali dengan 08, 62, atau +62 dan gunakan 10-13 digit.";
  }

  const semester = Number(data.semester);
  if (data.semester === "") {
    galat.semester = "Semester wajib diisi.";
  } else if (!Number.isInteger(semester) || semester < 1 || semester > 14) {
    galat.semester = "Semester harus angka bulat antara 1 sampai 14.";
  }

  const ipk = parseFloat(data.ipk);
  if (data.ipk === "") {
    galat.ipk = "IPK wajib diisi.";
  } else if (isNaN(ipk) || ipk < 0 || ipk > 4) {
    galat.ipk = "IPK harus berupa angka antara 0,00 sampai 4,00.";
  }

  // pengecekan yang bergantung pada beasiswa yang dipilih
  let beasiswa = null;
  if (data.beasiswaId === "") {
    galat.beasiswa = "Pilih salah satu beasiswa.";
  } else {
    beasiswa = cariBeasiswa(data.beasiswaId);

    if (beasiswa === null) {
      galat.beasiswa = "Beasiswa tidak ditemukan. Muat ulang data lalu coba lagi.";
    } else {
      // syarat IPK minimal
      if (!galat.ipk && ipk < beasiswa.ipk_min) {
        galat.ipk = "IPK " + ipk.toFixed(2) + " belum memenuhi syarat minimal " +
          beasiswa.ipk_min.toFixed(2) + " untuk beasiswa ini.";
      }

      // portofolio wajib kalau jalur desain
      if (beasiswa.butuh_portofolio) {
        if (data.portofolio === "") {
          galat.portofolio = "Beasiswa jalur desain wajib melampirkan tautan portofolio.";
        } else if (!REGEX_URL.test(data.portofolio)) {
          galat.portofolio = "Tautan tidak valid. Awali dengan https://, contoh: https://www.behance.net/namamu";
        }
      }

      // jangan sampai orang yang sama daftar dua kali di beasiswa yang sama
      for (let i = 0; i < pendaftar.length; i++) {
        if (pendaftar[i].email === data.email && String(pendaftar[i].beasiswaId) === data.beasiswaId) {
          galat.beasiswa = "Email ini sudah terdaftar pada beasiswa tersebut.";
          break;
        }
      }
    }
  }

  if (data.alasan === "") {
    galat.alasan = "Alasan mengajukan wajib diisi.";
  } else if (data.alasan.length < 20) {
    galat.alasan = "Alasan minimal 20 karakter agar jelas (sekarang " + data.alasan.length + ").";
  }

  return { galat: galat, beasiswa: beasiswa };
}

function tampilkanGalat(galat) {
  let pertama = null;

  for (const field of DAFTAR_FIELD) {
    const elGalat = document.getElementById("err-" + field);
    const elInput = document.getElementById(idInput(field));
    const pesan = galat[field] || "";

    elGalat.textContent = pesan;
    if (pesan) {
      elInput.setAttribute("aria-invalid", "true");
      elInput.classList.add("tidak-valid");
      if (pertama === null) {
        pertama = elInput; // simpan kolom salah yang paling atas
      }
    } else {
      elInput.removeAttribute("aria-invalid");
      elInput.classList.remove("tidak-valid");
    }
  }

  if (pertama) {
    pertama.focus();
  }
}

function bersihkanGalat(field) {
  document.getElementById("err-" + field).textContent = "";
  const elInput = document.getElementById(idInput(field));
  elInput.removeAttribute("aria-invalid");
  elInput.classList.remove("tidak-valid");
}

// ---------- tabel pendaftar ----------
function renderPendaftar() {
  const tbody = document.getElementById("isiTabel");
  while (tbody.firstChild) {
    tbody.removeChild(tbody.firstChild);
  }

  if (pendaftar.length === 0) {
    const tr = document.createElement("tr");
    tr.className = "baris-kosong";
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = "Belum ada pendaftar. Isi formulir di atas untuk menambah data.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  } else {
    for (let i = 0; i < pendaftar.length; i++) {
      const p = pendaftar[i];
      const tr = document.createElement("tr");
      const isi = [i + 1, p.nama, p.kampus, p.beasiswaNama, Number(p.ipk).toFixed(2), p.tanggal];

      for (const nilai of isi) {
        const td = document.createElement("td");
        td.textContent = nilai; // pakai textContent biar aman dari injeksi HTML
        tr.appendChild(td);
      }

      const tdAksi = document.createElement("td");
      const tombol = document.createElement("button");
      tombol.type = "button";
      tombol.className = "btn btn-kecil btn-bahaya";
      tombol.textContent = "Hapus";
      tombol.setAttribute("data-id", p.id);
      tombol.setAttribute("aria-label", "Hapus pendaftar " + p.nama);
      tdAksi.appendChild(tombol);
      tr.appendChild(tdAksi);

      tbody.appendChild(tr);
    }
  }

  document.getElementById("jumlahPendaftar").textContent = pendaftar.length;
}

function hapusPendaftar(id) {
  const sebelum = pendaftar.length;
  pendaftar = pendaftar.filter(function (p) {
    return String(p.id) !== String(id);
  });

  if (pendaftar.length < sebelum) {
    simpanPendaftar();
    renderPendaftar();
    tampilToast("Data pendaftar berhasil dihapus.", "sukses");
  }
}

// ---------- checklist portofolio ----------
function perbaruiPortofolio() {
  const kotak = document.querySelectorAll("#daftarPortofolio input[type='checkbox']");
  let siap = 0;
  for (const k of kotak) {
    if (k.checked) {
      siap++;
    }
  }

  const persen = Math.round((siap / kotak.length) * 100);
  const isi = document.getElementById("isiPorto");
  isi.style.width = persen + "%";
  document.getElementById("teksPorto").textContent = siap + " dari " + kotak.length + " siap";
  document.querySelector("#desain .progres").setAttribute("aria-valuenow", persen);

  // pesan dan warna bar berubah sesuai progres
  let pesan;
  let warna;
  if (persen === 0) {
    pesan = "Belum mulai. Yuk kumpulkan karya terbaikmu dulu.";
    warna = "#f7b8ce";
  } else if (persen < 50) {
    pesan = "Awal yang bagus. Lengkapi karya dan studi kasusnya dulu.";
    warna = "#f29dbd";
  } else if (persen < 100) {
    pesan = "Hampir siap. Cek lagi format dan ukuran sesuai brief.";
    warna = "#c2477a";
  } else {
    pesan = "Portofolio siap! Kamu bisa lanjut ke formulir pendaftaran.";
    warna = "#2f7d5b";
  }
  document.getElementById("pesanPorto").textContent = pesan;
  isi.style.backgroundColor = warna;
}

// ---------- pasang semua event setelah halaman siap ----------
document.addEventListener("DOMContentLoaded", function () {
  muatPendaftar();
  renderPendaftar();

  const form = document.getElementById("formDaftar");
  const selectBeasiswa = document.getElementById("beasiswa-pilih");

  // submit form
  form.addEventListener("submit", function (e) {
    e.preventDefault(); // cegah halaman reload

    const data = ambilData();
    const hasil = validasi(data);
    tampilkanGalat(hasil.galat);

    if (Object.keys(hasil.galat).length > 0) {
      tampilToast("Pendaftaran belum terkirim. Periksa kolom yang ditandai merah.", "galat");
      return;
    }

    pendaftar.push({
      id: Date.now(),
      nama: data.nama,
      kampus: data.kampus,
      email: data.email,
      telepon: data.telepon,
      semester: Number(data.semester),
      ipk: parseFloat(data.ipk),
      beasiswaId: data.beasiswaId,
      beasiswaNama: hasil.beasiswa.nama,
      portofolio: data.portofolio,
      alasan: data.alasan,
      tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    });

    simpanPendaftar();
    renderPendaftar();
    form.reset();
    aturKolomPortofolio();
    document.getElementById("hitung-alasan").textContent = "0 / " + MAKS_ALASAN + " karakter (minimal 20)";
    tampilToast("Pendaftaran " + data.nama + " berhasil dikirim.", "sukses");
  });

  // error hilang sendiri waktu orangnya mulai memperbaiki isian
  for (const field of DAFTAR_FIELD) {
    const elInput = document.getElementById(idInput(field));
    const jenisEvent = elInput.tagName === "SELECT" ? "change" : "input";
    elInput.addEventListener(jenisEvent, function () {
      bersihkanGalat(field);
    });
  }

  // ganti beasiswa -> cek perlu kolom portofolio atau tidak
  selectBeasiswa.addEventListener("change", aturKolomPortofolio);

  // tombol "Kosongkan form"
  form.addEventListener("reset", function () {
    for (const field of DAFTAR_FIELD) {
      bersihkanGalat(field);
    }
    document.getElementById("hitung-alasan").textContent = "0 / " + MAKS_ALASAN + " karakter (minimal 20)";
    // reset browser baru selesai setelah event ini, jadi cek kolom portofolio sesudahnya
    setTimeout(aturKolomPortofolio, 0);
  });

  // penghitung karakter alasan
  document.getElementById("alasan").addEventListener("input", function () {
    document.getElementById("hitung-alasan").textContent =
      this.value.length + " / " + MAKS_ALASAN + " karakter (minimal 20)";
  });

  // hapus 1 data: listener dipasang di tbody (event delegation) karena barisnya dibuat dinamis
  document.getElementById("isiTabel").addEventListener("click", function (e) {
    const tombol = e.target.closest("button[data-id]");
    if (!tombol) {
      return;
    }
    if (confirm("Hapus data pendaftar ini?")) {
      hapusPendaftar(tombol.getAttribute("data-id"));
    }
  });

  document.getElementById("hapusSemua").addEventListener("click", function () {
    if (pendaftar.length === 0) {
      tampilToast("Belum ada data yang bisa dihapus.", "info");
      return;
    }
    if (confirm("Hapus SEMUA data pendaftar?")) {
      pendaftar = [];
      simpanPendaftar();
      renderPendaftar();
      tampilToast("Semua data pendaftar dihapus.", "sukses");
    }
  });

  // menu di HP
  const tombolMenu = document.getElementById("tombolMenu");
  const nav = document.getElementById("navUtama");
  tombolMenu.addEventListener("click", function () {
    const terbuka = nav.classList.toggle("buka");
    tombolMenu.setAttribute("aria-expanded", String(terbuka));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("buka");
      tombolMenu.setAttribute("aria-expanded", "false");
    }
  });

  // checklist portofolio
  for (const k of document.querySelectorAll("#daftarPortofolio input[type='checkbox']")) {
    k.addEventListener("change", perbaruiPortofolio);
  }
});

// Bagian jQuery dan AJAX.
// script.js urus form dan tabel, file ini urus daftar beasiswa yang diambil dari JSON.
$(function () {
  "use strict";

  var URL_DATA = "data/beasiswa.json";
  var semua = [];   // isi JSON disimpan di sini setelah AJAX berhasil

  // ---------- bikin elemen ----------
  function fakta(label, nilai) {
    return $("<div>").append($("<dt>").text(label), $("<dd>").text(nilai));
  }

  function daftarItem(items) {
    var $ul = $("<ul>");
    $.each(items, function (i, teks) {
      $ul.append($("<li>").text(teks));
    });
    return $ul;
  }

  function teksStatus(sisa) {
    if (sisa < 0) {
      return "Pendaftaran ditutup";
    }
    if (sisa === 0) {
      return "Ditutup hari ini";
    }
    return "Dibuka, sisa " + sisa + " hari";
  }

  // kartu beasiswa untuk bagian "Daftar beasiswa"
  function buatKartu(b) {
    var sisa = window.hitungSisaHari(b.deadline);
    var buka = sisa >= 0;
    var desain = b.bidang === "Desain";

    var $kartu = $("<article>", {
      "class": "kartu" + (desain ? " bidang-desain" : "") + (buka ? "" : " tutup"),
      "data-id": b.id
    });

    // gambar mengikuti jenis beasiswa, khusus jalur desain pakai gambar sendiri
    var kunci = desain ? "desain" : b.jenis.toLowerCase();
    $kartu.append($("<img>", {
      src: "img/card-" + kunci + ".svg",
      alt: "",
      "class": "kartu-gambar",
      width: 320,
      height: 140,
      loading: "lazy"
    }));

    var $label = $("<div>", { "class": "label-baris" }).append(
      $("<span>", { "class": "label" }).text(b.jenis)
    );
    if (desain) {
      $label.append($("<span>", { "class": "label desain" }).text("Jalur Desain"));
    }
    $kartu.append($label);

    $kartu.append($("<h3>").text(b.nama));
    $kartu.append($("<p>", { "class": "penyelenggara" }).text(b.penyelenggara));
    $kartu.append($("<p>").text(b.deskripsi));

    $kartu.append(
      $("<dl>", { "class": "fakta" }).append(
        fakta("Kuota", b.kuota + " orang"),
        fakta("IPK minimal", b.ipk_min.toFixed(2)),
        fakta("Batas daftar", window.formatTanggal(b.deadline))
      )
    );

    $kartu.append($("<p>", { "class": "status " + (buka ? "buka" : "tutup") }).text(teksStatus(sisa)));

    // rincian disembunyikan dulu, dibuka pakai slideToggle
    var $detail = $("<div>", { "class": "detail" }).hide();
    $detail.append($("<h4>").text("Tunjangan"), $("<p>").text(b.tunjangan));
    $detail.append($("<h4>").text("Persyaratan"), daftarItem(b.persyaratan));
    $detail.append($("<h4>").text("Dokumen"), daftarItem(b.dokumen));
    $kartu.append($detail);

    var $aksi = $("<div>", { "class": "kartu-aksi" });
    $aksi.append($("<button>", {
      type: "button",
      "class": "btn btn-kecil btn-garis btn-detail",
      "aria-expanded": "false",
      text: "Lihat persyaratan"
    }));
    if (buka) {
      $aksi.append($("<a>", {
        href: "#daftar",
        "class": "btn btn-kecil btn-utama btn-pilih",
        "data-id": b.id,
        text: "Pilih beasiswa ini"
      }));
    }
    $kartu.append($aksi);

    return $kartu;
  }

  // kartu brief tantangan untuk bagian "Jalur Desain"
  function buatBrief(b) {
    var sisa = window.hitungSisaHari(b.deadline);
    var buka = sisa >= 0;

    var $brief = $("<article>", { "class": "brief" + (buka ? "" : " tutup") });
    $brief.append($("<h4>").text(b.nama));
    $brief.append($("<p>", { "class": "tema" }).text("Tema: " + b.brief.tema));
    $brief.append($("<p>", { "class": "status " + (buka ? "buka" : "tutup") }).text(
      teksStatus(sisa) + " (batas " + window.formatTanggal(b.deadline) + ")"
    ));

    var $detail = $("<div>", { "class": "detail" }).hide();
    $detail.append(
      $("<dl>").append(
        $("<div>").append($("<dt>").text("Karya yang diminta"), $("<dd>").text(b.brief.karya)),
        $("<div>").append($("<dt>").text("Format file"), $("<dd>").text(b.brief.format)),
        $("<div>").append($("<dt>").text("Ukuran"), $("<dd>").text(b.brief.ukuran)),
        $("<div>").append($("<dt>").text("Kriteria penilaian"), $("<dd>").append(daftarItem(b.brief.kriteria)))
      )
    );
    $brief.append($detail);

    var $aksi = $("<div>", { "class": "kartu-aksi" });
    $aksi.append($("<button>", {
      type: "button",
      "class": "btn btn-kecil btn-garis btn-brief",
      "aria-expanded": "false",
      text: "Lihat detail brief"
    }));
    if (buka) {
      $aksi.append($("<a>", {
        href: "#daftar",
        "class": "btn btn-kecil btn-utama btn-pilih",
        "data-id": b.id,
        text: "Daftar jalur ini"
      }));
    }
    $brief.append($aksi);

    return $brief;
  }

  // ---------- tampilkan data ----------
  function render() {
    var kata = $("#cariBeasiswa").val().trim().toLowerCase();
    var jenis = $("#filterJenis").val();
    var bidang = $("#filterBidang").val();
    var $daftar = $("#daftarBeasiswa").empty();
    var tampil = 0;

    $.each(semua, function (i, b) {
      // di $.each, "return true" artinya continue (lanjut ke data berikutnya)
      if (jenis && b.jenis !== jenis) {
        return true;
      }
      if (bidang && b.bidang !== bidang) {
        return true;
      }
      var gabungan = (b.nama + " " + b.penyelenggara + " " + b.deskripsi).toLowerCase();
      if (kata && gabungan.indexOf(kata) === -1) {
        return true;
      }
      $daftar.append(buatKartu(b));
      tampil++;
    });

    $("#jumlahTampil").text("Menampilkan " + tampil + " dari " + semua.length + " beasiswa");

    if (tampil === 0) {
      $daftar.html('<p class="kosong">Tidak ada beasiswa yang cocok. Coba kata kunci lain atau ubah filter.</p>');
    }
  }

  function renderBrief() {
    var $wadah = $("#daftarBrief").empty();
    var jumlah = 0;

    $.each(semua, function (i, b) {
      if (!b.brief) {
        return true; // beasiswa umum tidak punya brief, lewati
      }
      $wadah.append(buatBrief(b));
      jumlah++;
    });

    if (jumlah === 0) {
      $wadah.html('<p class="kosong">Belum ada brief tantangan desain.</p>');
    }
  }

  function renderJadwal() {
    var urut = semua.slice().sort(function (a, b) {
      return a.deadline.localeCompare(b.deadline);
    });
    var $ol = $("#jadwalBeasiswa").empty();

    $.each(urut, function (i, b) {
      var buka = window.hitungSisaHari(b.deadline) >= 0;
      var $li = $("<li>", { "class": buka ? "buka" : "tutup" });
      $li.append($("<time>", { datetime: b.deadline }).text(window.formatTanggal(b.deadline)));
      $li.append($("<strong>").text(b.nama));
      $li.append($("<span>", { "class": "chip " + (buka ? "buka" : "tutup") }).text(buka ? "Dibuka" : "Ditutup"));
      $li.append($("<small>").text("Mulai daftar: " + window.formatTanggal(b.mulai)));
      $ol.append($li);
    });
  }

  // ---------- AJAX ----------
  function setStatus(tipe, pesan) {
    $("#statusAjax")
      .stop(true, true)
      .removeClass("memuat sukses galat")
      .addClass(tipe)
      .text(pesan)
      .fadeIn(200);
  }

  function muatData() {
    setStatus("memuat", "Memuat data beasiswa...");
    $("#muatUlang").prop("disabled", true);

    $.ajax({
      url: URL_DATA,
      method: "GET",
      dataType: "json",
      cache: false,
      success: function (data) {
        if (!$.isArray(data) || data.length === 0) {
          setStatus("galat", "Data beasiswa kosong atau formatnya tidak sesuai.");
          return;
        }
        semua = data;

        // kasih tahu script.js kalau data sudah siap (isi dropdown form + ringkasan beranda)
        document.dispatchEvent(new CustomEvent("beasiswa:dimuat", { detail: semua }));

        $(".memuat-awal").remove();
        render();
        renderBrief();
        renderJadwal();

        setStatus("sukses", "Berhasil memuat " + semua.length + " beasiswa dari file JSON.");
        $("#statusAjax").delay(3000).fadeOut(400);
      },
      error: function (xhr, status) {
        $(".memuat-awal").remove();
        setStatus("galat",
          "Gagal memuat data (" + status + "). Jalankan lewat Live Server atau GitHub Pages, " +
          "jangan buka file index.html langsung.");
        $("#daftarBeasiswa").html('<p class="kosong">Data beasiswa belum bisa ditampilkan. Klik "Muat ulang data" setelah masalahnya diperbaiki.</p>');
      },
      complete: function () {
        $("#muatUlang").prop("disabled", false);
      }
    });
  }

  // ---------- event ----------
  // kartu dibuat ulang tiap render, jadi pakai .on() dengan delegasi dari wadahnya
  $("#daftarBeasiswa")
    .on("click", ".btn-detail", function () {
      var $tombol = $(this);
      var terbuka = $tombol.attr("aria-expanded") === "true";
      $tombol.closest(".kartu").find(".detail").slideToggle(250);
      $tombol.attr("aria-expanded", String(!terbuka))
             .text(terbuka ? "Lihat persyaratan" : "Tutup persyaratan");
    })
    .on("mouseenter", ".kartu", function () {
      $(this).addClass("sorot");
    })
    .on("mouseleave", ".kartu", function () {
      $(this).removeClass("sorot");
    });

  // brief desain: sama polanya
  $("#daftarBrief").on("click", ".btn-brief", function () {
    var $tombol = $(this);
    var terbuka = $tombol.attr("aria-expanded") === "true";
    $tombol.closest(".brief").find(".detail").slideToggle(250);
    $tombol.attr("aria-expanded", String(!terbuka))
           .text(terbuka ? "Lihat detail brief" : "Tutup detail brief");
  });

  // tombol "Pilih beasiswa ini" / "Daftar jalur ini": isi dropdown form otomatis
  $("#daftarBeasiswa, #daftarBrief").on("click", ".btn-pilih", function () {
    var select = $("#beasiswa-pilih").val($(this).data("id"))[0];
    // pakai event asli supaya listener di script.js ikut jalan (munculkan kolom portofolio)
    select.dispatchEvent(new Event("change"));
  });

  // pencarian: keyup untuk cari, focus dan blur untuk petunjuk
  $("#cariBeasiswa")
    .on("keyup", render)
    .on("focus", function () { $("#petunjukCari").slideDown(150); })
    .on("blur", function () { $("#petunjukCari").slideUp(150); });

  $("#filterJenis, #filterBidang").on("change", render);
  $("#muatUlang").on("click", muatData);

  // mulai ambil data pas halaman dibuka
  muatData();
});

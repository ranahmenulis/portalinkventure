/**
 * ============================================================================
 * PUSAT KONFIGURASI ADMIN — PORTAL INFORMASI PENULIS INKVENTURE S01
 * Penyelenggara & Penerbit: Ranah Menulis
 * ============================================================================
 * Admin dapat memperbarui tautan eksternal, spesifikasi teknis naskah,
 * dan jadwal timeline melalui file ini tanpa perlu mengubah HTML utama.
 */

window.PORTAL_CONFIG = {
  // 1. IDENTITAS PROGRAM
  program: {
    name: "INKVENTURE S01",
    theme: "Selamat Tinggal Luka, Halaman Baru di 2027",
    organizer: "Ranah Menulis",
    publisher: "Ranah Menulis",
    deadlineNaskah: "27 Januari 2027",
    bookPrice: 84900,
    dpAmount: 35000
  },

  // 2. MANAJEMEN TAUTAN EKSTERNAL
  links: {
    googleDriveProgram: "https://drive.google.com/drive/folders/1k1JM42uslILL9TwBYyUI0s9hgCxxAlAM?usp=sharing",
    contohNaskah: "https://drive.google.com/drive/folders/13Cfz74tBLfMupqzviq4UcRxurm1mywjA?usp=sharing",
    templateNaskah: "https://drive.google.com/drive/folders/1gMjOSj_LxtsqE8d3VgOPw0jltTBcUGfd?usp=sharing",
    leaderboardPenjualan: "https://leaderboard-inkventure-s01.example.com",
    webAppRanahMenulis: "https://ranahmenulis.com",
    kumpulkanTulisan: "https://drive.google.com/drive/folders/1orQdfe1aVpl1q3QvDgeXkjOmkL-ScDg-?usp=sharing",
    kontakAdmin: "https://wa.link/uvmgde",
    kontakTeknis: "https://wa.link/yogner"
  },

  // 3. SPESIFIKASI TEKNIS DOKUMEN (Dapat diperbarui admin sewaktu-waktu)
  manuscriptSpecs: {
    fileNamingFormat: "NAMA PENULIS_JUDUL NASKAH.docx",
    additionalTechnicalNotes: [
      { label: "Panjang Tulisan", value: "3–10 halaman" },
      { label: "Jenis Huruf (Font)", value: "Times New Roman" },
      { label: "Ukuran Huruf", value: "12 pt" },
      { label: "Spasi Baris", value: "1,5" },
      { label: "Format Dokumen", value: "Wajib DOCX (.docx), tidak boleh PDF" },
      { label: "Status & Orisinalitas", value: "Wajib final (Submit = Final) & 100% karya orisinal" },
      { label: "Bagian Tentang Penulis", value: "Dilengkapi pada akhir naskah (boleh nama asli atau nama pena)" }
    ]
  },

  // 4. TIMELINE PROGRAM INKVENTURE S01
  // Status tahapan: "active" | "upcoming" | "completed"
  timeline: [
    {
      step: "01",
      title: "PENDAFTARAN",
      date: "1–12 Januari 2027",
      status: "completed",
      description: "Peserta mendaftar kuota penulis dan melakukan pembayaran DP Rp35.000."
    },
    {
      step: "02",
      title: "PENULISAN NASKAH",
      date: "1–27 Januari 2027",
      status: "active",
      description: "Peserta menyiapkan naskah 3–10 halaman bertema “Selamat Tinggal Luka, Halaman Baru di 2027”."
    },
    {
      step: "03",
      title: "PENGUMPULAN NASKAH",
      date: "27 Januari 2027",
      status: "upcoming",
      highlight: true,
      description: "Naskah dikirimkan sesuai ketentuan paling lambat pada batas waktu pengumpulan."
    },
    {
      step: "04",
      title: "EDITORIAL & LAYOUT",
      date: "1–28 Februari 2027",
      status: "upcoming",
      description: "Naskah diproses oleh tim editorial untuk penyuntingan dan tata letak."
    },
    {
      step: "05",
      title: "PENERBITAN",
      date: "1–20 Maret 2027",
      status: "upcoming",
      description: "Buku INKVENTURE S01 diproses cetak dan diterbitkan secara resmi."
    },
    {
      step: "06",
      title: "PENGIRIMAN",
      date: "20–30 Maret 2027",
      status: "upcoming",
      description: "Buku dikirimkan langsung ke alamat masing-masing penulis."
    }
  ]
};

# MultiMuse — Manajer Multi-Akun Asisten AI (Edisi Bahasa Indonesia)

[![GitHub Releases](https://img.shields.io/github/v/release/ssukahisyam/multimuse?style=flat-square&label=Unduh%20Rilis)](https://github.com/ssukahisyam/multimuse/releases)
[![Lisensi](https://img.shields.io/badge/Lisensi-Apache%202.0-blue?style=flat-square)](LICENSE)

Aplikasi lintas platform (**Windows / macOS / Android / iOS**) berbasis **Tauri 2** untuk isolasi sesi, pengelolaan kuota, kolaborasi obrolan grup multi-agen, dan perpindahan cepat banyak akun asisten AI — sepenuhnya dalam **Bahasa Indonesia**.

> Edisi Bahasa Indonesia penuh dengan branding **MultiMuse**, diadaptasi dari proyek sumber terbuka [ldjx7/multi-agent-account-manager](https://github.com/ldjx7/multi-agent-account-manager).

---

## Layanan yang Didukung & Fitur Utama

| Layanan | Status | Keterangan |
| --- | --- | --- |
| **Muse · Meta** | Aktif | Isolasi sesi mandiri, jalur protokol asli Noise/Protobuf (termasuk media kaya), deteksi email, sinkronisasi rincian kuota & kuota ekstra, pratinjau Space |
| **Hark** | Aktif | Isolasi sesi mandiri, pengiriman protokol asli & masuk PKCE lewat peramban sistem tanpa tempel manual, deteksi email, sinkronisasi kuota harian & bulanan |
| **Cue (`cue.im`)** | Aktif | Protokol streaming RPC + Socket.IO asli, masuk Google OAuth otomatis, multi-peran (sinkron Agen resmi + peran kustom dengan sesi & grup terpisah), sinkron poin harian/ekstra |
| **Xiaodou (Doubao)** | Aktif | Jalur protokol streaming murni untuk obrolan pribadi & grup; mendukung masuk via kode OTP nomor HP, pindai QR, atau impor Cookie tanpa membuka web |
| **ChatGPT · Dot** | Aktif | OAuth PKCE resmi OpenAI (callback otomatis `localhost:1455`), koneksi langsung protokol `aeon` untuk obrolan pribadi/grup, sinkronisasi kuota 5 jam/mingguan & saldo Credits |
| **API Eksternal / CLI / Situs Kustom** | Tersedia | API kompatibel OpenAI & CLI lokal mendukung kolaborasi grup; tambahkan ChatGPT / Claude / Gemini atau situs AI HTTPS apa pun dalam wadah web terisolasi |

### Sorotan Fitur

- **Tata Letak Tiga Kolom Modern & Pemantauan Kuota Ringkas (Desktop)**:
  - Tombol lipat mandiri **Nav** dan **Daftar**, ditambah penggeser lebar panel yang dapat ditarik.
  - Bilah progres kuota ringkas dengan hitung mundur waktu reset di setiap baris akun; arahkan kursor untuk melihat kartu rincian kuota utama, ekstra, dan Credits.
  - Bilah alat atas dilengkapi **Pindah Cerdas** (beralih sekali klik ke akun dengan sisa kuota tertinggi di platform yang sama), **Urut Kuota**, **Cek Kuota**, **Ringkasan**, dan **+ Situs Kustom**.
- **Isolasi Multi-Akun Tingkat Sistem**:
  - **Windows**: Direktori profil mandiri WebView2 `UserDataFolder` per akun.
  - **macOS & iOS (iOS 17+)**: UUID mandiri `WKWebsiteDataStore` per akun.
  - **Android**: Wadah mandiri WebView `MULTI_PROFILE` per akun.
- **Obrolan Ringan & Protokol Langsung Lintas Platform**:
  - **Muse**: Koneksi langsung WebSocket terenkripsi `Noise_XX_25519_AESGCM_SHA256` + Protobuf dengan pengalihan otomatis ke WebView jika dibatasi.
  - **Hark**: Protokol asli `/api/conversations/main`, `/api/sync/poll`, dan `/api/messages/send` serta otorisasi PKCE + Loopback OAuth otomatis.
  - **Cue (`cue.im`)**: Streaming RPC + Socket.IO asli dengan bilah peran (**Sinkron Agen** resmi maupun **+ Peran** lokal dengan riwayat terpisah).
  - **Xiaodou / ChatGPT Dot**: Koneksi protokol asli penuh tanpa perlu memuat halaman web di latar belakang.
  - **Kartu Obrolan Ringan (`⚡`)**: Aktifkan pada akun Hark / Muse untuk menghemat memori WebView, dilengkapi kartu konfirmasi izin interaktif, ekspor Markdown, dan pencarian pesan.
- **Skala Antarmuka & Tema**:
  - Antarmuka **100% Bahasa Indonesia** (termasuk zona waktu **WIB / WITA / WIT**, templat prompt `/`, preset keahlian grup, notifikasi sistem, dan aplikasi mobile).
  - Pengaturan **Ukuran Font & Skala Antarmuka** (`70%–150%`, preset `80% / 90% / 100% / 110% / 125%`) yang tersinkron mulus dengan halaman web tertanam (`Ctrl + +/-/0` dan `Ctrl + Scroll`).
- **Notifikasi Pesan & Nada Dering**:
  - Notifikasi sistem & pemutaran suara saat AI membalas di obrolan langsung maupun grup, dengan opsi hanya berbunyi saat jendela di latar belakang.
  - 4 suara bawaan bebas hak cipta (**Kristal Jernih / Gelembung Ceria / Marimba Hangat / Piano Lembut**) serta dukungan unggah audio kustom `MP3 / WAV / M4A / OGG` (`≤ 2 MB`).
- **Tata Letak Mobile Imersif (Android / iOS)**:
  - Navigasi bawah tiga tab (**Pesan**, **Kontak**, **Saya**), grup lipat per platform, pencarian instan, serta manajemen sinkronisasi, pool proksi, dan pembaruan terpadu.
- **Kolaborasi Grup Multi-Akun (Semua Platform)**:
  - Gabungkan akun web, akun protokol asli, API kompatibel OpenAI, dan CLI lokal dalam satu ruang obrolan grup.
  - Mendukung 3 mode kolaborasi: **Paralel**, **Tinjauan** (draf awal → tinjauan silang → hasil akhir), dan **Estafet A2A**, serta penyebutan `@anggota`, `@platform`, atau `@semua`.
  - Dilengkapi **Konteks Bersama & Keahlian (Skills)**, pembagian peran anggota, penyimpanan kesimpulan otomatis, dan topik baru.
- **Sinkronisasi Terenkripsi Ujung-ke-Ujung (`AES-256-GCM`)**:
  - **Kode QR / LAN Langsung**: Menyaring antarmuka virtual/TUN secara otomatis dan membagikan sesi terenkripsi di jaringan lokal (otomatis berakhir setelah 3 menit atau 3 kali unduhan).
  - **Relai Terenkripsi Zero-Knowledge Cloudflare (Opsional)**: Untuk sinkronisasi lintas jaringan/proksi menggunakan kunci sekali pakai 256-bit yang hanya ada di kode QR/string sinkron.
  - **Sinkron Cloud Otomatis Multi-Backend**: Mendukung **WebDAV** (Nextcloud/AList/NAS), **GitHub Gist Rahasia**, **Cloudflare Worker Self-Hosted**, dan **Endpoint HTTP Kustom** (S3/R2 presigned `GET/PUT`), lengkap dengan tautan cepat via QR `maam-cloud-cfg://`.
  - **File Cadangan `.maam`**: Ekspor dan impor akun, proksi, zona waktu, obrolan grup, dan Cookie sesi secara inkremental (tanpa menghapus data lokal yang sudah ada).
- **Pool Proksi Router & Relai Depan Global 2-Lapis**:
  - Proksi HTTP / SOCKS5 khusus per akun maupun **Pool Proksi Router** (mendukung langganan Clash YAML / Base64 dan node `vmess / vless / ss / trojan / hysteria2 / tuic`, filter wilayah, uji kecepatan nyata ke platform tujuan, lewati TUN sistem, serta templat sesi lekat Resin `{account}`).
  - **Proksi Relai Depan Global (Desktop)**: Rantai proksi 2-lapis `Relai Depan → IP Tujuan` secara otomatis di dalam aplikasi tanpa perlu menyalakan proksi sistem Clash/Shadowrocket.

---

## Panduan Penggunaan Fitur Utama

### 1. Pengaturan Aplikasi (Desktop & Mobile)

Buka **Pengaturan** di pojok kiri bawah (desktop) atau **Saya → Pengaturan Aplikasi** (mobile):

| Pengaturan | Bawaan / Opsi | Penjelasan |
| --- | --- | --- |
| **Ukuran Font & Skala Antarmuka** | `70%–150%` (`100%`) | Menyesuaikan ukuran teks antarmuka & halaman web bawaan secara serempak (`Ctrl + +/-/0` di desktop). |
| **Minimalkan ke baki sistem** (Desktop) | Aktif | Menutup jendela utama tidak menghentikan proses latar belakang; keluar penuh melalui ikon baki sistem (system tray). |
| **Setujui otomatis permintaan izin** | Aktif | Menyetujui otomatis izin baca/tulis yang aman dan memblokir tindakan berisiko tinggi (hapus, keluar akun, pembayaran). |
| **Pertahankan 1 akun per proksi** (Desktop) | Aktif | Membebaskan jendela lama saat berpindah akun yang memakai proksi sama guna mencegah pembatasan IP. |
| **Akselerasi protokol langsung** | Aktif | Mengaktifkan jalur protokol cepat untuk Hark / Muse / Cue / Xiaodou (otomatis beralih ke WebView bila terkendala). |
| **Notifikasi & nada dering** | Aktif + `Kristal Jernih` (`85%`) | Mengatur notifikasi balasan AI, pilihan suara bawaan/kustom, volume, dan uji coba langsung. |
| **Interval cek kuota latar belakang** (Desktop) | `15 menit` (`0–120`) | Mengatur frekuensi penyegaran sesi & pemeriksaan kuota otomatis (`0` untuk manual saja). |
| **Pintasan global tampil/sembunyi** (Desktop) | `CommandOrControl+Shift+M` | Menampilkan atau menyembunyikan jendela MultiMuse dari aplikasi mana pun. |

### 2. Pool Proksi, Uji Kecepatan Langganan & Relai Berantai 2-Lapis

#### Cara 1: Pool Proksi Router Bawaan (Direkomendasikan)

1. Buka menu **Proksi** di bilah kiri lalu klik **+ Pool Baru**:
   - **Node Langganan (Desktop)**: Tempel tautan langganan (Clash YAML / Base64) atau tautan `vmess://`, `vless://`, `ss://`, `trojan://`, `hysteria2://`, `tuic://` lalu klik **Ambil & urai**.
   - **Node Manual**: Masukkan daftar HTTP / SOCKS5 per baris, rentang port, atau templat sesi lekat [Resin](https://github.com/Resinat/Resin):

     ```text
     http://{account}:TOKEN@127.0.0.1:2260
     http://127.0.0.1:17891-17895
     socks5://user:pass@1.2.3.4:1080
     ```

2. Klik **Uji kecepatan** untuk mengukur latensi nyata ke layanan tujuan, aktifkan **Lewati TUN sistem langsung ke node** bila memakai VPN/Clash di komputer, lalu tautkan akun di panel kanan.

#### Cara 2: Multi-Port Clash Verge per Akun (Windows / macOS)

Jika menggunakan **Clash Verge**, Anda dapat membuat port lokal terpisah untuk tiap akun melalui *Global Extend Script*:

```js
function main(config) {
  const count = 5;          // Jumlah port akun yang ingin dibuat
  const startPort = 17891;  // Port awal lokal
  const allNames = (config.proxies || []).map(p => p.name);

  const accGroups = [];
  const accListeners = [];
  for (let i = 1; i <= count; i++) {
    const name = `Akun-${i}`;
    accGroups.push({ name, type: "select", proxies: [...allNames] });
    accListeners.push({
      name: `acc${i}`,
      type: "http",
      port: startPort + i - 1,
      listen: "127.0.0.1",
      proxy: name,
    });
  }

  config["proxy-groups"] = [...accGroups, ...(config["proxy-groups"] || [])];
  config.listeners = [...(config.listeners || []), ...accListeners];
  return config;
}
```

Setelah diaktifkan, pilih node berbeda pada grup `Akun-1` s/d `Akun-5`, lalu masukkan `http://127.0.0.1:17891` s/d `http://127.0.0.1:17895` di **Pengaturan Akun → Proksi khusus**.

### 3. Ambil & Impor Semua Cookie di Android, iOS, dan PC (MultiMuse Cookie Studio)

MultiMuse dilengkapi **2 alat resmi** untuk mengambil dan mengonversi **seluruh Cookie (termasuk `HttpOnly` & multi-domain)**:

1. **Browser Pengambil Semua Cookie Bawaan Aplikasi (Android & iOS — v0.5.2+)**:
   - Buka **+ Tambah Akun → Ambil Semua Cookie (Browser)** (atau tab **Saya → Browser Pengambil Semua Cookie**).
   - Login ke situs tujuan (bisa membuka beberapa situs sekaligus seperti `muse.ai` dan `accountscenter.meta.com`), lalu ketuk **Pakai Semua Cookie** atau **Salin Semua JSON**.
2. **MultiMuse Cookie Studio — Web Tool & Ekstensi Resmi Tanpa Iklan**:
   - Buka langsung di browser HP Android / iPhone / PC: **[https://ssukahisyam.github.io/multimuse/](https://ssukahisyam.github.io/multimuse/)**
   - **Ekstrak & Konversi Semua Format**: Mendukung file **`.har`** (dari aplikasi gratis *Stream* di iOS / Safari / DevTools), backup **Hotcleaner v2**, **Cookie-Editor JSON**, **Netscape `cookies.txt`**, perintah **`cURL`**, maupun **Raw HTTP Header**.
   - **Ekstensi Resmi `multimuse-cookie-grabber.zip` (Android Mise/Lemur/Kiwi & PC Chrome/Edge)**: Tersedia untuk diunduh langsung di halaman Cookie Studio guna menyalin seluruh Cookie (`HttpOnly` & domain terkait) dalam 1 klik untuk situs Google OAuth tanpa iklan.

---

## Unduh & Pemasangan

Unduh paket pemasang terbaru melalui halaman [**GitHub Releases**](https://github.com/ssukahisyam/multimuse/releases):

| Platform | Nama File | Arsitektur / Sistem Operasi |
| --- | --- | --- |
| **Windows** | `account-manager-windows-x64-setup.exe` | x64 (Windows 10 / 11) |
| **Android** | `account-manager-android-universal-release.apk` | Universal ABI (Android 7.0+) |
| **macOS** | `account-manager-macos-universal.dmg` | Apple Silicon & Intel (macOS 14.0+) |
| **iOS** | `account-manager-ios-unsigned.ipa` | arm64 belum ditandatangani (iOS 17.0+, sideload via SideStore/AltStore/Sideloadly) |

### Catatan Pemasangan

- **Windows**:
  - Jika muncul peringatan Microsoft Defender SmartScreen (*"Windows protected your PC"*), klik **More info** lalu **Run anyway**.
  - Membutuhkan Microsoft Edge WebView2 Runtime (sudah terpasang bawaan di Windows 11 dan mayoritas Windows 10).
  - Seluruh data akun & profil WebView2 tersimpan aman di `%APPDATA%\com.ldjx.accountmanager\`.
- **Android**:
  - Izinkan pemasangan dari sumber tidak dikenal saat pertama kali memasang `.apk`.
  - Fitur isolasi multi-akun membutuhkan **Android System WebView** terbaru yang mendukung `MULTI_PROFILE`.
- **macOS**:
  - Seret `MultiMuse.app` ke dalam folder `/Applications`. Jika diblokir Gatekeeper, jalankan:
    ```bash
    xattr -rd com.apple.quarantine /Applications/MultiMuse.app
    ```

---

## Pengembangan Lokal

Prasyarat: **Node.js 22+**, **Rust 1.85+** (serta Android SDK + NDK 26+ untuk Android, atau Xcode di macOS untuk iOS).

```bash
npm ci
npm run build
npm run tauri -- dev
npm run tauri -- build
```

---

## Kredit & Lisensi

- Proyek hulu (upstream): [ldjx7/multi-agent-account-manager](https://github.com/ldjx7/multi-agent-account-manager)
- Referensi protokol & arsitektur: [qybaihe/botark](https://github.com/qybaihe/botark) dan [Resinat/Resin](https://github.com/Resinat/Resin)
- Dirilis di bawah lisensi [Apache-2.0](LICENSE).

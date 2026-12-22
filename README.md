# CuacaApp

Aplikasi informasi cuaca mobile berbasis **Expo** dan **React Native** yang menampilkan cuaca saat ini, prakiraan 24 jam ke depan, serta prakiraan 7 hari menggunakan data dari **Open-Meteo API** (tanpa perlu API key).

## Fitur

- **Pencarian Kota** — Cari nama kota di seluruh dunia melalui Open-Meteo Geocoding API (maksimal 8 hasil, berbahasa Indonesia). Kota yang sudah disimpan ditandai ikon bintang (`★`).
- **Kota Favorit** — Simpan dan hapus daftar kota favorit secara lokal di perangkat menggunakan `AsyncStorage` (kunci `@cuaca_favorit`). Daftar otomatis diperbarui setiap kali kembali ke layar utama.
- **Cuaca Saat Ini** — Menampilkan suhu, kondisi cuaca (kode WMO diterjemahkan ke Bahasa Indonesia: Cerah, Berawan, Berkabut, Gerimis, Hujan, Salju, Hujan lebat, Badai petir), kelembapan (%), dan kecepatan angin (km/jam).
- **Konversi Satuan Suhu (°C / °F)** — Ganti tampilan suhu antara Celsius dan Fahrenheit secara instan untuk cuaca saat ini, prakiraan per jam, dan prakiraan 7 hari.
- **Prakiraan per Jam** — Daftar horizontal 24 jam ke depan sesuai zona waktu lokal kota (`timezone=auto`), dengan penanda `Skrg` untuk jam saat ini.
- **Prakiraan 7 Hari** — Ringkasan harian berisi hari (`Min`–`Sab`), kondisi cuaca, serta suhu minimum dan maksimum.
- **Tarik untuk Refresh** — Tarik layar cuaca ke bawah (`RefreshControl`) untuk memuat ulang data, baik saat data tampil maupun saat terjadi error koneksi.

## Teknologi

| Kategori | Pustaka / Layanan |
| --- | --- |
| Framework | Expo (`~58.1.4`), React Native (`0.88.2`), React (`19.3.0`) |
| Navigasi | `@react-navigation/native` (`^7.5.5`), `@react-navigation/native-stack` (`^7.22.0`) |
| Penyimpanan Lokal | `@react-native-async-storage/async-storage` (`2.2.0`) |
| UI & Utilitas | `expo-status-bar`, `react-native-safe-area-context`, `react-native-screens` |
| Sumber Data | [Open-Meteo](https://open-meteo.com/) Geocoding API & Weather Forecast API |

## Struktur Proyek

```text
cuaca/
├── assets/              # Ikon aplikasi, adaptive icon Android, splash icon, dan favicon
├── screens/
│   ├── CariKota.js      # Layar pencarian kota dan daftar kota favorit
│   └── Cuaca.js         # Layar detail cuaca, toggle °C/°F, prakiraan per jam & 7 hari
├── utils/
│   └── favorit.js       # Helper CRUD kota favorit dengan AsyncStorage
├── App.js               # Konfigurasi Stack Navigator (CariKota & Cuaca)
├── app.json             # Konfigurasi Expo (CuacaApp)
├── index.js             # Entry point aplikasi
├── package.json         # Dependensi dan skrip proyek
└── LICENSE              # Lisensi MIT
```

## Prasyarat

- [Node.js](https://nodejs.org/) (LTS direkomendasikan)
- Aplikasi **Expo Go** di perangkat Android/iOS, emulator Android/iOS, atau browser web
- Koneksi internet untuk mengambil data dari Open-Meteo API

## Instalasi & Menjalankan

1. **Clone repository**

   ```bash
   git clone https://github.com/farell930/cuaca.git
   cd cuaca
   ```

2. **Pasang dependensi**

   ```bash
   npm install
   ```

3. **Jalankan server pengembangan Expo**

   ```bash
   npm start
   ```

   Atau langsung ke platform tertentu:

   ```bash
   npm run android   # Android
   npm run ios       # iOS
   npm run web       # Web
   ```

   Pindai kode QR yang muncul di terminal menggunakan aplikasi **Expo Go** (atau tekan `a` / `i` / `w` di CLI Expo) untuk membuka aplikasi.

## API yang Digunakan

Aplikasi ini menggunakan endpoint publik **Open-Meteo** tanpa autentikasi:

- **Geocoding (Pencarian Kota)**

  ```text
  https://geocoding-api.open-meteo.com/v1/search?name=<nama_kota>&count=8&language=id
  ```

- **Forecast (Data Cuaca)**

  ```text
  https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&forecast_hours=24&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto
  ```

## Penggunaan

1. Di layar **Cari Kota**, ketik nama kota (misalnya `Kuningan`) lalu tekan **Cari** atau tombol *search* pada keyboard.
2. Pilih salah satu kota dari hasil pencarian untuk membuka layar **Cuaca**.
3. Gunakan tombol **°C / °F** untuk mengganti satuan suhu.
4. Tekan **☆ Simpan ke Favorit** untuk menyimpan kota agar mudah diakses kembali dari layar utama.
5. Tarik layar ke bawah untuk memperbarui data cuaca terbaru.
6. Di layar **Cari Kota**, tekan **Hapus** untuk menghapus kota dari daftar favorit, atau tekan **Tutup** untuk menutup hasil pencarian dan kembali melihat daftar favorit.

## Lisensi

Proyek ini menggunakan lisensi [MIT](LICENSE) (bawaan template Expo).

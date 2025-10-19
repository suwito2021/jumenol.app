<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Aplikasi Jumenol - Jurnal Mengajar Online

Aplikasi web untuk mengelola jurnal mengajar online, absensi guru, dan absensi siswa dengan integrasi Google Sheets.

## ✨ Fitur

- **Jurnal Mengajar Online**: Guru dapat mencatat kegiatan mengajar harian
- **Absensi Guru**: Sistem absensi dengan validasi lokasi GPS
- **Absensi Siswa**: Pencatatan kehadiran siswa per kelas
- **Dashboard Admin**: Monitoring dan manajemen data secara real-time
- **Integrasi Google Sheets**: Penyimpanan data otomatis ke spreadsheet
- **Peta Lokasi**: Visualisasi lokasi absensi dengan Leaflet maps

## 🚀 Demo

Aplikasi dapat diakses di: [GitHub Pages Link]

## 🛠️ Teknologi

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Maps**: Leaflet, React-Leaflet
- **Build Tool**: Vite
- **Backend**: Google Apps Script (untuk Google Sheets integration)

## 📋 Prasyarat

- Node.js (versi 16 atau lebih baru)
- NPM atau Yarn

## 🏃‍♂️ Menjalankan Lokal

1. **Clone repository:**
   ```bash
   git clone https://github.com/username/jumenol-app.git
   cd jumenol-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup environment variables:**
   - Copy `.env.example` ke `.env.local`
   - Konfigurasi Google Sheets URLs di `constants.ts`

4. **Jalankan development server:**
   ```bash
   npm run dev
   ```

5. **Buka browser:**
   ```
   http://localhost:5173
   ```

## 📦 Build untuk Production

```bash
npm run build
```

File build akan tersimpan di folder `dist/`.

## 🚀 Deploy ke GitHub Pages

1. **Build aplikasi:**
   ```bash
   npm run build
   ```

2. **Commit dan push ke GitHub:**
   ```bash
   git add .
   git commit -m "Deploy to GitHub Pages"
   git push origin main
   ```

3. **Aktifkan GitHub Pages** di repository settings

## 📊 Konfigurasi Google Sheets

### Sheet yang Dibutuhkan:

1. **data_guru**: Data guru dan kredensial login
2. **data_siswa**: Data siswa per kelas
3. **data_jadwal**: Jadwal mengajar guru
4. **data_mapel**: Daftar mata pelajaran
5. **Seting**: Pengaturan lokasi sekolah

### Format URL Google Sheets:
```
https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/pub?gid=[SHEET_GID]&single=true&output=csv
```

## 📱 Penggunaan

### Untuk Guru:
1. Login dengan NIP dan PIN
2. Isi jurnal mengajar harian
3. Lakukan absensi masuk/keluar
4. Ambil foto selfie untuk validasi

### Untuk Admin:
1. Login sebagai admin
2. Monitor semua aktivitas guru
3. Kelola data absensi dan jurnal
4. Export laporan ke CSV

## 🤝 Kontribusi

1. Fork repository
2. Buat branch fitur baru (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📄 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Kontak

- **Developer**: [Nama Anda]
- **Email**: [email@example.com]
- **Project Link**: [https://github.com/username/jumenol-app](https://github.com/username/jumenol-app)

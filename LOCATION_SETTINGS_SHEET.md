# Struktur Sheet "Seting" untuk Pengaturan Lokasi

## Deskripsi
Sheet ini digunakan untuk mengelola pengaturan lokasi sekolah secara dinamis melalui Google Sheets. Sistem akan membaca data dari sheet ini untuk menentukan lokasi sekolah yang valid.

## URL Sheet
```
https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit#gid=[SHEET_GID]
```

## Struktur Kolom

| Kolom | Nama Kolom | Tipe Data | Deskripsi | Contoh | Formula (jika ada) |
|-------|------------|-----------|-----------|--------|-------------------|
| A | id | NUMBER | ID unik untuk setiap lokasi | 1 | `=ROW()-1` |
| B | nama_lokasi | TEXT | Nama lokasi/sekolah | "SMA Negeri 1 Jakarta" | - |
| C | latitude | NUMBER | Koordinat latitude | -6.208763 | - |
| D | longitude | NUMBER | Koordinat longitude | 106.816666 | - |
| E | radius_meter | NUMBER | Radius area valid dalam meter | 100 | - |
| F | alamat | TEXT | Alamat lengkap lokasi | "Jl. Sudirman No. 1, Jakarta Pusat" | - |
| G | kota | TEXT | Kota/Kabupaten | "Jakarta Pusat" | - |
| H | provinsi | TEXT | Provinsi | "DKI Jakarta" | - |
| I | aktif | BOOLEAN | Status aktif lokasi (TRUE/FALSE) | TRUE | - |
| J | created_at | DATETIME | Tanggal dibuat | 2025-01-01 08:00:00 | `=NOW()` |
| K | updated_at | DATETIME | Tanggal diupdate | 2025-01-01 08:00:00 | `=NOW()` |
| L | updated_by | TEXT | Siapa yang update | "admin" | - |

## Contoh Data

| id | nama_lokasi | latitude | longitude | radius_meter | alamat | kota | provinsi | aktif | created_at | updated_at | updated_by |
|----|-------------|----------|-----------|--------------|--------|------|----------|-------|------------|------------|------------|
| 1 | SMA Negeri 1 Jakarta | -6.208763 | 106.816666 | 100 | Jl. Sudirman No. 1 | Jakarta Pusat | DKI Jakarta | TRUE | 2025-01-01 08:00:00 | 2025-01-01 08:00:00 | admin |
| 2 | SMP Negeri 2 Bandung | -6.917464 | 107.619123 | 50 | Jl. Asia Afrika No. 2 | Bandung | Jawa Barat | TRUE | 2025-01-01 08:00:00 | 2025-01-01 08:00:00 | admin |

## Formula yang Berguna

### 1. Validasi Koordinat
```excel
=AND(ABS(A2)>=-90, ABS(A2)<=90, "Latitude valid")
=AND(ABS(B2)>=-180, ABS(B2)<=180, "Longitude valid")
```

### 2. Hitung Area (Luas Lingkaran)
```excel
=PI() * POWER(radius_meter, 2)
```

### 3. Link Google Maps
```excel
=HYPERLINK("https://www.google.com/maps?q=" & latitude & "," & longitude, "Lihat di Maps")
```

### 4. Status Update
```excel
=IF(updated_at > created_at, "Updated", "New")
```

## Cara Penggunaan

1. **Publish Sheet**: Pastikan sheet dipublish sebagai CSV dengan URL seperti:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/pub?gid=[SHEET_GID]&single=true&output=csv
   ```

2. **Update Konstanta**: Update `constants.ts` dengan URL baru:
   ```typescript
   export const GOOGLE_SHEET_SETING_CSV_URL = 'https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/pub?gid=[SHEET_GID]&single=true&output=csv';
   ```

3. **Implementasi Kode**: Sistem akan membaca data lokasi yang aktif (aktif = TRUE) dan menggunakan koordinat serta radius untuk validasi.

## Keuntungan Menggunakan Sheet

1. **Dinamis**: Dapat mengubah lokasi tanpa redeploy aplikasi
2. **Multi-lokasi**: Mendukung multiple lokasi sekolah
3. **Audit Trail**: Riwayat perubahan tercatat
4. **Formula Support**: Dapat menggunakan formula Excel/Google Sheets
5. **Real-time**: Perubahan langsung terbaca oleh aplikasi

## Catatan

- Pastikan kolom `aktif` bernilai TRUE untuk lokasi yang ingin digunakan
- Sistem akan menggunakan lokasi pertama yang aktif jika ada multiple lokasi
- Radius dalam meter, sesuaikan dengan kebutuhan area sekolah
- Koordinat dapat didapat dari Google Maps atau GPS device
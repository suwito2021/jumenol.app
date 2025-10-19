import { File } from 'buffer';

export enum Tab {
    Dashboard = 'dashboard',
    Agenda = 'agenda',
    Jadwal = 'jadwal',
    AbsensiGuru = 'absensiGuru',
    Kehadiran = 'kehadiran'
}

export interface User {
    nama: string;
    email: string;
    pin: string;
    peran: 'Guru' | 'Admin' | 'Pending';
    nip: string;
}

export interface Agenda {
    id: number;
    tanggal: string;
    kelas: string;
    mapel: string;
    materi: string;
    catatan?: string;
    namaGuru: string; // Added user identification
}

export interface Jadwal {
    hari: string;
    kelas: string;
    jamMulai: string;
    jamBerakhir: string;
    mapel: string;
    namaGuru: string;
}

export interface LocationData {
    latitude: number;
    longitude: number;
    accuracy: number;
}

export interface AbsensiGuru {
    id: number;
    tanggal: string;
    namaGuru: string;
    status: string;
    jamMasuk?: string;
    jamKeluar?: string;
    mapel?: string;
    keterangan?: string;
    foto: string; // Base64 data URL
    lokasi: LocationData;
    lokasiValid: boolean;
}

export interface KehadiranSiswa {
    id: number;
    tanggal: string;
    kelas: string;
    nama: string;
    keterangan: 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
    keteranganDetail?: string;
    namaGuru: string; // Added user identification
    lokasi: LocationData;
    lokasiValid: boolean;
}

export interface SiswaData {
    [kelas: string]: string[];
}

export interface Notification {
    id: number;
    message: string;
    type: 'success' | 'info' | 'error';
}
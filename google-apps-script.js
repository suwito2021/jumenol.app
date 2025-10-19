// --- 1. CONFIGURATION ---
const SPREADSHEET_ID = '1qwc0eg_7fHFXdv_POeWCkFowz2k1IAcfRU_R119ypXA';


// --- Helper Functions (DO NOT CHANGE) ---
function handleSuccess(data) {
  return ContentService.createTextOutput(JSON.stringify({ success: true, data: data })).setMimeType(ContentService.MimeType.JSON);
}

function handleError(error) {
  Logger.log(error); // Log the full error for debugging
  return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.toString() })).setMimeType(ContentService.MimeType.JSON);
}

function getSheetOrThrow(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error("Sheet '" + sheetName + "' tidak ditemukan. Pastikan nama sheet di spreadsheet Anda sudah benar.");
  }
  return sheet;
}


// --- Main Handler for POST Requests ---
function doPost(e) {
  try {
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const record = requestData.data;
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet;

    switch (action) {

      // --- CREATE ACTIONS ---
      case 'agenda':
        sheet = getSheetOrThrow(ss, 'data_agenda');
        sheet.appendRow([new Date(), record.id, record.tanggal, record.kelas, record.mapel, record.materi, record.catatan || '', record.namaGuru]);
        break;

      case 'absensiGuru':
        sheet = getSheetOrThrow(ss, 'data_absensi_guru');
        sheet.appendRow([new Date(), record.id, record.tanggal, record.namaGuru, record.status, record.jamMasuk || '', record.jamKeluar || '', record.mapel || '', record.keterangan || '', record.foto || '', record.lokasi.latitude, record.lokasi.longitude, record.lokasi.accuracy, record.lokasiValid]);
        break;

      case 'kehadiran':
        sheet = getSheetOrThrow(ss, 'data_kehadiran_siswa');
        const data = sheet.getDataRange().getValues();
        const rowsToDelete = [];

        // Handle both single record and array of records
        let recordsToProcess = [];
        if (Array.isArray(record)) {
          recordsToProcess = record;
        } else if (record && typeof record === 'object') {
          recordsToProcess = [record];
        }

        if (recordsToProcess.length > 0) {
            // Get the date and class from the first record to delete existing data
            const firstRecord = recordsToProcess[0];
            data.forEach((row, index) => {
                // Assuming Tanggal is in column C (index 2) and Kelas is in column D (index 3)
                if (row[2] == firstRecord.tanggal && row[3] == firstRecord.kelas) {
                    rowsToDelete.push(index + 1);
                }
            });
            // Delete existing rows for this date/class combination
            for (let i = rowsToDelete.length - 1; i >= 0; i--) {
                sheet.deleteRow(rowsToDelete[i]);
            }
            // Add new records
            const newRows = recordsToProcess.map(r => [new Date(), r.id, r.tanggal, r.kelas, r.nama, r.keterangan, r.keteranganDetail || '', r.namaGuru]);
            if (newRows.length > 0) {
              sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
            }
        }
        break;

      case 'perangkat':
        sheet = getSheetOrThrow(ss, 'data_perangkat_ajar');
        sheet.appendRow([new Date(), record.id, record.tanggalUpload, record.namaGuru, record.judul, record.jenis, record.link, record.deskripsi || '']);
        break;

      case 'registerUser':
        sheet = getSheetOrThrow(ss, 'data_guru');
        // Check if email already exists
        const guruData = sheet.getDataRange().getValues();
        const emailExists = guruData.some(row => row[2] === record.email); // Email is in column C (index 2)
        if (emailExists) {
          throw new Error('Email sudah terdaftar. Silakan gunakan email yang berbeda.');
        }
        sheet.appendRow([new Date(), record.nama, record.email, record.pin, 'Guru', record.nip || '', 'Pending']);
        break;

      // --- MASTER DATA CRUD ---
      case 'addKelasSiswa':
      case 'updateKelasSiswa':
      case 'deleteKelasSiswa':
          sheet = getSheetOrThrow(ss, 'data_siswa');
          if (action === 'addKelasSiswa') { sheet.appendRow([record.kelas, record.nama]); }
          else if (action === 'updateKelasSiswa') { sheet.getRange(record.row, 1, 1, 2).setValues([[record.kelas, record.nama]]); }
          else if (action === 'deleteKelasSiswa') { sheet.deleteRow(record.row); }
          break;

      case 'addMataPelajaran':
      case 'updateMataPelajaran':
      case 'deleteMataPelajaran':
          sheet = getSheetOrThrow(ss, 'data_mapel');
          if (action === 'addMataPelajaran') { sheet.appendRow([record.nama]); }
          else if (action === 'updateMataPelajaran') { sheet.getRange(record.row, 1).setValue(record.nama); }
          else if (action === 'deleteMataPelajaran') { sheet.deleteRow(record.row); }
          break;

      case 'addJenisPerangkat':
      case 'updateJenisPerangkat':
      case 'deleteJenisPerangkat':
          sheet = getSheetOrThrow(ss, 'data_jenis_perangkat');
          if (action === 'addJenisPerangkat') { sheet.appendRow([record.nama]); }
          else if (action === 'updateJenisPerangkat') { sheet.getRange(record.row, 1).setValue(record.nama); }
          else if (action === 'deleteJenisPerangkat') { sheet.deleteRow(record.row); }
          break;

      // --- TRANSACTIONAL DATA UPDATE & DELETE ---
      case 'updateUser':
        sheet = getSheetOrThrow(ss, 'data_guru');
        const updates = record.updates;
        const rowData = sheet.getRange(record.row, 1, 1, 7).getValues()[0]; // Updated to 7 columns including timestamp
        if (updates.nama) rowData[1] = updates.nama; // nama is now in column 2
        if (updates.peran) rowData[4] = updates.peran; // peran is now in column 5
        if (updates.nip) rowData[5] = updates.nip; // nip is now in column 6
        if (updates.status) rowData[6] = updates.status; // status is now in column 7
        sheet.getRange(record.row, 1, 1, 7).setValues([rowData]);
        break;

      case 'updateJadwal':
        sheet = getSheetOrThrow(ss, 'data_jadwal');
        sheet.getRange(record.row, 1, 1, 6).setValues([[record.hari, record.jamMulai, record.jamBerakhir, record.kelas, record.mapel, record.namaGuru]]);
        break;

      case 'updateAgenda':
        sheet = getSheetOrThrow(ss, 'data_agenda');
        sheet.getRange(record.row, 3, 1, 5).setValues([[record.tanggal, record.kelas, record.mapel, record.materi, record.catatan]]);
        break;

      case 'updatePerangkat':
         sheet = getSheetOrThrow(ss, 'data_perangkat_ajar');
         sheet.getRange(record.row, 4, 1, 5).setValues([[record.namaGuru, record.judul, record.jenis, record.link, record.deskripsi]]);
         break;

      case 'updateAbsensiGuru':
        sheet = getSheetOrThrow(ss, 'data_absensi_guru');
        // Columns: Status, JamMasuk, JamKeluar, Mapel, Keterangan
        sheet.getRange(record.row, 5, 1, 5).setValues([[record.status, record.jamMasuk, record.jamKeluar, record.mapel, record.keterangan]]);
        break;

      case 'deleteAgenda':
      case 'deletePerangkat':
      case 'deleteJadwal':
      case 'deleteAbsensiGuru':
        const sheetMap = {
          'deleteAgenda': 'data_agenda',
          'deletePerangkat': 'data_perangkat_ajar',
          'deleteJadwal': 'data_jadwal',
          'deleteAbsensiGuru': 'data_absensi_guru'
        };
        sheet = getSheetOrThrow(ss, sheetMap[action]);
        sheet.deleteRow(record.row);
        break;

      default:
         throw new Error("Aksi POST '" + action + "' tidak valid.");
    }

    return handleSuccess({ action: action, message: "Success" });

  } catch (error) {
    return handleError(error);
  }
}
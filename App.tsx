import React, { useState, useEffect, useCallback, createContext, useContext, useMemo } from 'react';
import { Agenda, AbsensiGuru, KehadiranSiswa, SiswaData, Tab, Notification as NotificationType, Jadwal, User } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { fetchKelasSiswaData, fetchMataPelajaranData, fetchJadwalData, fetchGuruData } from './services/googleSheetService';
import { GOOGLE_SCRIPT_URL } from './constants';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardSection from './components/DashboardSection';
import AgendaSection from './components/AgendaSection';
import JadwalSection from './components/JadwalSection';
import AbsensiGuruSection from './components/AbsensiGuruSection';
import KehadiranSiswaSection from './components/KehadiranSiswaSection';
import ExportModal from './components/ExportModal';
import PhotoModal from './components/PhotoModal';
import EditKehadiranModal from './components/EditKehadiranModal';
import Notification from './components/Notification';
import Spinner from './components/Spinner';
import LoginPage from './components/LoginPage';

// --- Authentication Context ---
interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useLocalStorage<User | null>('currentUser', null);
    
    const login = useCallback((user: User) => {
        setUser(user);
    }, [setUser]);
    
    const logout = useCallback(() => {
        setUser(null);
    }, [setUser]);

    const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
// --- End Authentication Context ---

interface MainAppProps {
    guruList: User[];
}

function MainApp({ guruList }: MainAppProps) {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Dashboard);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [agendaData, setAgendaData] = useLocalStorage<Agenda[]>('agendaData', []);
  const [absensiGuruData, setAbsensiGuruData] = useLocalStorage<AbsensiGuru[]>('absensiGuruData', []);
  const [kehadiranData, setKehadiranData] = useLocalStorage<KehadiranSiswa[]>('kehadiranData', []);

  const [kelasData, setKelasData] = useState<string[]>([]);
  const [siswaData, setSiswaData] = useState<SiswaData>({});
  const [mataPelajaranData, setMataPelajaranData] = useState<string[]>([]);
  const [jadwalData, setJadwalData] = useState<Jadwal[]>([]);
  const [filteredMataPelajaranData, setFilteredMataPelajaranData] = useState<string[]>([]);
  
  const [isInitializing, setIsInitializing] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [csvData, setCsvData] = useState('');

  const [photoModalData, setPhotoModalData] = useState<{ src: string; title: string } | null>(null);
  const [editingKehadiran, setEditingKehadiran] = useState<KehadiranSiswa | null>(null);


  const [notifications, setNotifications] = useState<NotificationType[]>([]);

  const showNotification = useCallback((message: string, type: 'success' | 'info' | 'error') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setIsInitializing(true);
      try {
        const [kelasSiswaResult, mapelResult, jadwalResult] = await Promise.allSettled([
          fetchKelasSiswaData(),
          fetchMataPelajaranData(),
          fetchJadwalData()
        ]);

        if (kelasSiswaResult.status === 'fulfilled' && kelasSiswaResult.value.kelasData.length > 0) {
            const { kelasData: fetchedKelas, siswaData: fetchedSiswa } = kelasSiswaResult.value;
            setKelasData(fetchedKelas);
            setSiswaData(fetchedSiswa);
        } else {
             if (kelasSiswaResult.status === 'rejected') {
                console.error('Error loading class data:', kelasSiswaResult.reason);
            }
            showNotification('Gagal memuat data kelas dan siswa.', 'error');
            setKelasData([]);
            setSiswaData({});
        }

        if (mapelResult.status === 'fulfilled') {
            setMataPelajaranData(mapelResult.value);
        } else {
            console.error('Error loading subject data:', mapelResult.reason);
            showNotification('Gagal memuat data mata pelajaran.', 'error');
        }

        if (jadwalResult.status === 'fulfilled') {
            setJadwalData(jadwalResult.value);
        } else {
            console.error('Error loading schedule data:', jadwalResult.reason);
            showNotification('Gagal memuat jadwal mengajar.', 'error');
        }

      } finally {
        setIsInitializing(false);
      }
    };
    loadData();
  }, [showNotification]);

  // Filter mata pelajaran based on current user
  useEffect(() => {
    const loadFilteredMapelData = async () => {
      if (user && mataPelajaranData.length > 0) {
        try {
          const filteredData = await fetchMataPelajaranData(user.nama);
          setFilteredMataPelajaranData(filteredData);
        } catch (error) {
          console.error('Error filtering subject data:', error);
          setFilteredMataPelajaranData(mataPelajaranData); // fallback to all data
        }
      }
    };
    loadFilteredMapelData();
  }, [user, mataPelajaranData]);


  const handleExport = (data: string) => {
    setCsvData(data);
    setIsExportModalOpen(true);
  };
  
  const handleShowPhoto = (src: string, title: string) => {
    setPhotoModalData({ src, title });
  };

  const handleOpenEditKehadiran = (record: KehadiranSiswa) => {
    setEditingKehadiran(record);
  };
  
  const handleUpdateKehadiran = (updatedRecord: KehadiranSiswa) => {
      setKehadiranData(prev => prev.map(k => k.id === updatedRecord.id ? updatedRecord : k));
      setEditingKehadiran(null);
      showNotification('Data absensi berhasil diperbarui.', 'success');
      // Note: Syncing edits back to Google Sheets is a complex operation not yet supported
      // by the current 'append-only' script. This update is local-only for now.
  };

  const handleLogout = () => {
    showNotification('Anda telah berhasil keluar.', 'success');
    // A small delay gives the notification time to render before
    // the logout state change unmounts the component.
    setTimeout(() => {
        logout();
    }, 100);
  }

  const tabTitles = {
    [Tab.Dashboard]: '🏠 Dashboard',
    [Tab.Agenda]: '📝 Jurnal Mengajar',
    [Tab.Jadwal]: '🗓️ Jadwal Mengajar',
    [Tab.AbsensiGuru]: '👨‍🏫 Absensi Guru',
    [Tab.Kehadiran]: '✅ Absensi Siswa',
  };


  if (!user) {
      return null; // Should not happen if App component logic is correct
  }

  // Filter data based on logged-in user's role
  const isAdmin = user.peran === 'Admin';
  const agendaDataForDisplay = isAdmin ? agendaData : agendaData.filter(d => d.namaGuru === user.nama);
  const absensiGuruDataForDisplay = isAdmin ? absensiGuruData : absensiGuruData.filter(d => d.namaGuru === user.nama);
  const kehadiranDataForDisplay = isAdmin ? kehadiranData : kehadiranData.filter(d => d.namaGuru === user.nama);
  const jadwalDataForDisplay = isAdmin ? jadwalData : jadwalData.filter(j => j.namaGuru === user.nama);

  return (
    <>
      <div className="flex h-screen bg-gray-100 font-sans">
        <Sidebar 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          onLogout={handleLogout}
          user={user}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
            <Header onMenuClick={() => setIsSidebarOpen(true)} title={tabTitles[activeTab]} />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8">
                {isInitializing ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="flex flex-col items-center">
                            <Spinner size="lg"/>
                            <p className="mt-4 text-gray-600">Memuat data awal...</p>
                        </div>
                    </div>
                  ) : (
                    <>
                      {activeTab === Tab.Dashboard && (
                        <DashboardSection
                          user={user}
                          jadwalData={jadwalData}
                          agendaData={agendaData}
                          kehadiranData={kehadiranData}
                          absensiGuruData={absensiGuruData}
                          setActiveTab={setActiveTab}
                        />
                      )}
                      {activeTab === Tab.Agenda && (
                        <AgendaSection
                          agendaData={agendaDataForDisplay}
                          setAgendaData={setAgendaData}
                          kelasData={kelasData}
                          mataPelajaranData={mataPelajaranData}
                          jadwalData={jadwalData}
                          onExport={handleExport}
                          showNotification={showNotification}
                          googleScriptUrl={GOOGLE_SCRIPT_URL}
                          currentUser={user}
                        />
                      )}
                      {activeTab === Tab.Jadwal && (
                        <JadwalSection 
                            jadwalData={jadwalData} 
                            currentUser={user}
                            guruList={guruList}
                        />
                      )}
                      {activeTab === Tab.AbsensiGuru && (
                        <AbsensiGuruSection
                          absensiGuruData={absensiGuruDataForDisplay}
                          setAbsensiGuruData={setAbsensiGuruData}
                          mataPelajaranData={filteredMataPelajaranData}
                          onExport={handleExport}
                          onShowPhoto={handleShowPhoto}
                          showNotification={showNotification}
                          googleScriptUrl={GOOGLE_SCRIPT_URL}
                          currentUser={user}
                        />
                      )}
                      {activeTab === Tab.Kehadiran && (
                        <KehadiranSiswaSection
                          kehadiranData={kehadiranDataForDisplay}
                          setKehadiranData={setKehadiranData}
                          kelasData={kelasData}
                          siswaData={siswaData}
                          jadwalData={jadwalData}
                          onExport={handleExport}
                          onEdit={handleOpenEditKehadiran}
                          showNotification={showNotification}
                          googleScriptUrl={GOOGLE_SCRIPT_URL}
                          currentUser={user}
                        />
                      )}
                    </>
                )}
            </main>
        </div>
      </div>


      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        csvData={csvData}
        showNotification={showNotification}
      />
      
      <PhotoModal
        isOpen={!!photoModalData}
        onClose={() => setPhotoModalData(null)}
        src={photoModalData?.src || ''}
        title={photoModalData?.title || ''}
      />

      <EditKehadiranModal
        isOpen={!!editingKehadiran}
        onClose={() => setEditingKehadiran(null)}
        onSave={handleUpdateKehadiran}
        kehadiran={editingKehadiran}
      />

      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map(n => (
          <Notification key={n.id} message={n.message} type={n.type} />
        ))}
      </div>
    </>
  );
}

function App() {
    const { user, login } = useAuth();
    const [guruList, setGuruList] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [notifications, setNotifications] = useState<NotificationType[]>([]);

    const showNotification = useCallback((message: string, type: 'success' | 'info' | 'error') => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 3000);
    }, []);

    useEffect(() => {
        fetchGuruData()
            .then(data => {
                setGuruList(data);
                if (data.length === 0) {
                   setError('Tidak ada data guru yang ditemukan. Mohon konfigurasikan spreadsheet data_guru.');
                }
            })
            .catch(err => setError('Gagal memuat daftar guru. Mohon periksa koneksi dan konfigurasi spreadsheet.'))
            .finally(() => setIsLoading(false));
    }, []);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-100">
                <div className="flex flex-col items-center">
                    <Spinner size="lg"/>
                    <p className="mt-4 text-gray-600">Memuat daftar pengguna...</p>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-100">
                <div className="bg-white p-8 rounded-lg shadow-md text-center">
                    <h2 className="text-xl font-bold text-red-600 mb-4">Terjadi Kesalahan</h2>
                    <p className="text-gray-700">{error}</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <>
                <LoginPage onLogin={login} guruList={guruList} googleScriptUrl={GOOGLE_SCRIPT_URL} showNotification={showNotification} />
                <div className="fixed top-4 right-4 z-50 space-y-2">
                    {notifications.map(n => (
                        <Notification key={n.id} message={n.message} type={n.type} />
                    ))}
                </div>
            </>
        );
    }

    return <MainApp guruList={guruList} />;
}


const Root = () => (
    <AuthProvider>
        <App />
    </AuthProvider>
);

export default Root;
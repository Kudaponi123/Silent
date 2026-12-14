import { PhaseNoticeCard } from '../components/PhaseNoticeCard';
import type { DashboardRoute } from '../types/fieldrec';

interface DevicesPageProps {
  onNavigate: (route: DashboardRoute) => void;
}

export function DevicesPage({ onNavigate }: DevicesPageProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Perangkat Android Resmi</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Belum ada perangkat tepercaya yang dipasangkan pada Fase 1
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">0 / 1 target MVP</span>
        </div>

        <div className="px-6 py-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">Belum ada perekam Android terpasang</p>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Siapkan paket konfigurasi dan kode pemasangan awal melalui halaman Aplikasi Klien,
            lalu pasang ke perangkat klien Anda.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('client-builder')}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer"
            >
              Buka Pembuat Aplikasi Klien
            </button>
          </div>
        </div>
      </div>

      <PhaseNoticeCard
        title="Pemasangan, Kepercayaan & Pencabutan"
        targetPhase="Fase 3–4"
        summary="Setelah autentikasi pengguna dan endpoint pemasangan aktif pada Fase 3 dan 4, perangkat Android yang terpasang akan melaporkan kesiapan, baterai, ruang penyimpanan, versi aplikasi, dan waktu terakhir terlihat di sini."
        requirements={[
          'Pemasangan perangkat tepercaya hanya mengingat otorisasi dashboard; tidak pernah melewati izin mikrofon runtime Android.',
          'Mencabut perangkat langsung membatalkan perintah jarak jauh berikutnya dan mencatat peristiwa audit.',
        ]}
        actionLabel="Tinjau Default Audio di Pengaturan"
        onAction={() => onNavigate('settings')}
      />
    </div>
  );
}

import { PhaseNoticeCard } from '../components/PhaseNoticeCard';

export function RecordingsPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Pustaka Rekaman</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tabel PostgreSQL recording_sessions dan upload_jobs sudah tersedia
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">0 rekaman</span>
        </div>

        <div className="px-6 py-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900">Belum ada rekaman terarsip</p>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Segmen WAV lokal yang selesai maupun parsial akan muncul di sini setelah perekaman lokal
            Android (Fase 2) dan sinkronisasi cloud (Fase 5) aktif.
          </p>
        </div>
      </div>

      <PhaseNoticeCard
        title="Segmen Terpulihkan & Verifikasi Checksum"
        targetPhase="Fase 2 & Fase 5"
        summary="Rekaman lokal ditulis dalam segmen WAV yang dapat dipulihkan dengan pengenal unik dan diverifikasi melalui SHA-256 sebelum sinkronisasi cloud ditandai selesai."
        requirements={[
          'Rekaman yang terputus ditandai secara jelas sebagai parsial, bukan dianggap selesai.',
          'Berkas asli di Android tidak pernah dihapus sebelum verifikasi SHA-256 cloud berhasil.',
        ]}
      />
    </div>
  );
}

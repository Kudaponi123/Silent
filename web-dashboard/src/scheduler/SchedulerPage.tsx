import { PhaseNoticeCard } from '../components/PhaseNoticeCard';

export function SchedulerPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Jadwal Perekaman</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tabel PostgreSQL schedules sudah tersedia · Editor UI dijadwalkan pada Fase 7
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">0 jadwal</span>
        </div>

        <div className="px-6 py-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900">Belum ada jadwal yang diatur</p>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Jadwal disinkronkan ke penyimpanan lokal Android serta mengevaluasi kesiapan OS dan
            kelayakan eksekusi latar belakang sebelum dijalankan.
          </p>
        </div>
      </div>

      <PhaseNoticeCard
        title="Aturan Eksekusi & Kesiapan Android"
        targetPhase="Fase 7"
        summary="Penjadwal mendukung jadwal sekali jalan dan berulang dengan zona waktu eksplisit, sambil mematuhi penuh pembatasan mulai foreground service Android."
        requirements={[
          'Jadwal yang tidak memenuhi syarat atau terblokir dilaporkan secara jujur beserta alasan OS atau izin.',
          'Tidak ada cara tersembunyi untuk melewati pembatasan mikrofon latar belakang Android.',
        ]}
      />
    </div>
  );
}

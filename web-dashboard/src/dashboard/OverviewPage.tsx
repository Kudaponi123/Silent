import {
  DEFAULT_AUDIO_SPEC,
  DEVICE_STATUS_VOCABULARY,
  PHASE_ROADMAP,
  type DashboardRoute,
  type HealthProbeState,
} from '../types/fieldrec';
import { StatusText } from '../components/StatusText';
import { StorageEstimator } from '../components/StorageEstimator';

interface OverviewPageProps {
  healthProbe: HealthProbeState;
  clientBuildCount: number;
  onNavigate: (route: DashboardRoute) => void;
}

export function OverviewPage({
  healthProbe,
  clientBuildCount,
  onNavigate,
}: OverviewPageProps) {
  return (
    <div className="space-y-8">
      {/* Ringkasan Operasional */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <p className="text-xs font-medium text-slate-500">Paket Aplikasi Klien</p>
          <p className="text-2xl font-semibold font-mono text-slate-900">{clientBuildCount}</p>
          <button
            type="button"
            onClick={() => onNavigate('client-builder')}
            className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
          >
            Buat atau unduh paket klien
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <p className="text-xs font-medium text-slate-500">Perangkat Terpasang</p>
          <p className="text-2xl font-semibold font-mono text-slate-900">0</p>
          <p className="text-xs text-slate-600">Pemasangan aktif pada Fase 4</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <p className="text-xs font-medium text-slate-500">Arsip Default</p>
          <p className="text-2xl font-semibold font-mono text-slate-900">
            {DEFAULT_AUDIO_SPEC.sample_rate_hz / 1000} kHz
          </p>
          <p className="text-xs text-slate-600">
            {DEFAULT_AUDIO_SPEC.archive_format} · {DEFAULT_AUDIO_SPEC.bit_depth}-bit Mono
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <p className="text-xs font-medium text-slate-500">Koneksi Backend</p>
          <div className="pt-1">
            <StatusText
              tone={
                healthProbe.state === 'connected'
                  ? healthProbe.payload?.database === 'connected'
                    ? 'success'
                    : 'warning'
                  : healthProbe.state === 'unreachable'
                    ? 'error'
                    : 'neutral'
              }
              label={
                healthProbe.state === 'checking'
                  ? 'Memeriksa endpoint'
                  : healthProbe.state === 'connected'
                    ? `Database ${healthProbe.payload?.database ?? 'tidak diketahui'}`
                    : healthProbe.state === 'unreachable'
                      ? 'Tidak terjangkau secara lokal'
                      : 'Belum diperiksa'
              }
            />
          </div>
          <p className="text-xs font-mono text-slate-500 truncate" title={healthProbe.endpoint}>
            {healthProbe.endpoint}
          </p>
        </div>
      </section>

      {/* Info jika backend tidak terjangkau */}
      {healthProbe.state === 'unreachable' && (
        <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <StatusText tone="error" label="Backend FastAPI tidak dapat dijangkau dari browser" />
            <p className="text-sm text-slate-600">
              Jalankan PostgreSQL dan uvicorn secara lokal di{' '}
              <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                {healthProbe.endpoint}
              </code>{' '}
              atau perbarui URL endpoint di halaman Pengaturan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Atur Endpoint
          </button>
        </section>
      )}

      {/* Estimator Penyimpanan Interaktif */}
      <StorageEstimator />

      {/* Kosakata Status + Peta Jalan Implementasi */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Kosakata Status Perangkat</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Android harus mengonfirmasi perekaman sebelum status RECORDING ditampilkan
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {DEVICE_STATUS_VOCABULARY.map((item) => (
              <div
                key={item.status}
                className="px-6 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
              >
                <span className="text-xs font-mono font-medium text-slate-900 w-36 shrink-0">
                  {item.status}
                </span>
                <span className="text-sm text-slate-600">{item.meaning}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Peta Jalan Pengembangan</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verifikasi bertahap dari fondasi hingga rilis produksi
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {PHASE_ROADMAP.map((item) => (
              <div key={item.phase} className="px-6 py-3 flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="font-mono text-slate-500 mr-2">0{item.phase}.</span>
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-600">{item.scope}</p>
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                    item.status === 'Aktif' ? 'text-blue-700' : 'text-slate-500'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

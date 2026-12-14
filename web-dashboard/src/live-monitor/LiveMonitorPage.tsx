import { PhaseNoticeCard } from '../components/PhaseNoticeCard';
import { DEFAULT_AUDIO_SPEC } from '../types/fieldrec';

export function LiveMonitorPage() {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Monitor Audio Langsung</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              WebRTC DTLS-SRTP · {DEFAULT_AUDIO_SPEC.live_codec} @{' '}
              {DEFAULT_AUDIO_SPEC.live_target_bitrate_kbps} kbps
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600">Sesi Tidak Aktif</span>
        </div>

        <div className="border border-slate-200 rounded-md bg-slate-50 px-4 py-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">Tidak ada siaran langsung aktif</p>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Pemantauan langsung memerlukan sesi perekaman resmi yang terlihat dan dikonfirmasi oleh
            foreground service Android.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled
            className="px-4 py-2 text-xs font-medium text-white bg-slate-400 rounded-md cursor-not-allowed whitespace-nowrap"
          >
            Mulai Sesi Resmi (Fase 6)
          </button>
          <button
            type="button"
            disabled
            className="px-4 py-2 text-xs font-medium text-slate-500 bg-slate-100 rounded-md cursor-not-allowed whitespace-nowrap"
          >
            Hentikan Sesi
          </button>
        </div>
      </section>

      <PhaseNoticeCard
        title="Arsitektur Pemantauan Audio WebRTC"
        targetPhase="Fase 6"
        summary="Pemantauan audio langsung menggunakan pensinyalan WebSocket terautentikasi, publikasi audio Opus dari Android, dan traversal STUN/TURN."
        requirements={[
          'Android menampilkan indikator privasi mikrofon dan notifikasi foreground secara terus-menerus selama sesi berlangsung.',
          'Dashboard tidak pernah menampilkan RECORDING sebelum Android mengonfirmasi penangkapan audio dimulai.',
        ]}
      />
    </div>
  );
}

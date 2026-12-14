import { useState, type FormEvent } from 'react';
import {
  DEFAULT_AUDIO_SPEC,
  type HealthProbeState,
} from '../types/fieldrec';
import { StatusText } from '../components/StatusText';

interface SettingsPageProps {
  apiBaseUrl: string;
  onUpdateApiBaseUrl: (nextUrl: string) => void;
  healthProbe: HealthProbeState;
  onCheckBackend: () => void;
}

export function SettingsPage({
  apiBaseUrl,
  onUpdateApiBaseUrl,
  healthProbe,
  onCheckBackend,
}: SettingsPageProps) {
  const [draftUrl, setDraftUrl] = useState(apiBaseUrl);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = draftUrl.trim().replace(/\/+$/, '');
    if (!cleaned) return;
    onUpdateApiBaseUrl(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Endpoint API Backend</h2>
          <p className="text-sm text-slate-600 mt-1">
            Arahkan dashboard ke server FastAPI lokal atau produksi (default dari{' '}
            <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">VITE_API_BASE_URL</code>).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="api-base-url-input" className="block text-xs font-medium text-slate-700">
              URL Dasar API v1
            </label>
            <input
              id="api-base-url-input"
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="http://localhost:8000/api/v1"
              className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Simpan Endpoint
          </button>
          <button
            type="button"
            onClick={onCheckBackend}
            className="h-10 px-4 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Uji Kesehatan
          </button>
        </form>

        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <StatusText
            tone={
              healthProbe.state === 'connected'
                ? 'success'
                : healthProbe.state === 'unreachable'
                  ? 'error'
                  : 'neutral'
            }
            label={
              healthProbe.state === 'connected' && healthProbe.payload
                ? `${healthProbe.payload.service} v${healthProbe.payload.version} · DB ${healthProbe.payload.database}`
                : healthProbe.state === 'unreachable'
                  ? healthProbe.errorMessage || 'Tidak dapat menghubungi backend'
                  : 'Klik Uji Kesehatan untuk memverifikasi FastAPI + PostgreSQL'
            }
          />
          {savedNotice && <span className="text-emerald-700 font-medium">Endpoint diperbarui</span>}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Default Audio Spesifikasi</h2>
          <p className="text-sm text-slate-600 mt-1">
            Parameter dasar yang diterapkan di Android, metadata FastAPI, dan dashboard web.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-200 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Format Arsip</dt>
            <dd className="font-mono font-medium text-slate-900 mt-0.5">
              {DEFAULT_AUDIO_SPEC.archive_format}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Laju Sampel & Kedalaman Bit</dt>
            <dd className="font-mono font-medium text-slate-900 mt-0.5">
              {DEFAULT_AUDIO_SPEC.sample_rate_hz} Hz · {DEFAULT_AUDIO_SPEC.bit_depth}-bit
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Kanal</dt>
            <dd className="font-mono font-medium text-slate-900 mt-0.5">
              {DEFAULT_AUDIO_SPEC.channels} (Mono)
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Codec Pemantauan Langsung</dt>
            <dd className="font-mono font-medium text-slate-900 mt-0.5">
              {DEFAULT_AUDIO_SPEC.live_codec} · {DEFAULT_AUDIO_SPEC.live_target_bitrate_kbps} kbps
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Arsip Terkompresi Opsional</dt>
            <dd className="font-mono font-medium text-slate-900 mt-0.5">
              {DEFAULT_AUDIO_SPEC.optional_compressed_archive}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Laju Penyimpanan WAV</dt>
            <dd className="font-mono font-medium text-slate-900 mt-0.5">
              {DEFAULT_AUDIO_SPEC.estimated_mb_per_minute} MB/menit ·{' '}
              {DEFAULT_AUDIO_SPEC.estimated_mb_per_hour} MB/jam
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

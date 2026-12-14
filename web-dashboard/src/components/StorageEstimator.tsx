import { useState } from 'react';

type ProfileKey = 'wav_48k' | 'wav_44k' | 'aac_128k';

const PROFILES: Record<
  ProfileKey,
  { label: string; bytesPerSecond: number; detail: string }
> = {
  wav_48k: {
    label: 'WAV PCM · 48.000 Hz · 16-bit · Mono (Default)',
    bytesPerSecond: 96_000,
    detail: '5,76 MB/menit · 345,6 MB/jam',
  },
  wav_44k: {
    label: 'WAV PCM · 44.100 Hz · 16-bit · Mono',
    bytesPerSecond: 88_200,
    detail: '5,29 MB/menit · 317,5 MB/jam',
  },
  aac_128k: {
    label: 'AAC Terkompresi · 128 kbps (Opsional)',
    bytesPerSecond: 16_000,
    detail: '0,96 MB/menit · 57,6 MB/jam',
  },
};

export function StorageEstimator() {
  const [profileKey, setProfileKey] = useState<ProfileKey>('wav_48k');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);

  const profile = PROFILES[profileKey];
  const clampedMinutes = Number.isFinite(durationMinutes)
    ? Math.max(1, Math.min(1440, durationMinutes))
    : 60;

  const estimatedBytes = profile.bytesPerSecond * 60 * clampedMinutes;
  const estimatedMegabytes = estimatedBytes / 1_000_000;
  const estimatedGigabytes = estimatedMegabytes / 1000;

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Estimator Penyimpanan Sesi
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Hitung kebutuhan ruang penyimpanan lokal Android sebelum memulai sesi lapangan panjang.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
          {profile.detail}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="audio-profile-select" className="block text-xs font-medium text-slate-700">
            Profil Audio
          </label>
          <select
            id="audio-profile-select"
            value={profileKey}
            onChange={(e) => setProfileKey(e.target.value as ProfileKey)}
            className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
          >
            {(Object.keys(PROFILES) as ProfileKey[]).map((key) => (
              <option key={key} value={key}>
                {PROFILES[key].label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="duration-minutes-input" className="block text-xs font-medium text-slate-700">
            Durasi (menit)
          </label>
          <input
            id="duration-minutes-input"
            type="number"
            min={1}
            max={1440}
            value={clampedMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-slate-500">Estimasi Ukuran Arsip</p>
          <p className="text-xl font-semibold font-mono text-slate-900 mt-0.5">
            {estimatedMegabytes >= 1000
              ? `${estimatedGigabytes.toFixed(2)} GB`
              : `${estimatedMegabytes.toFixed(1)} MB`}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Laju Data</p>
          <p className="text-xl font-semibold font-mono text-slate-900 mt-0.5">
            {(profile.bytesPerSecond / 1000).toFixed(1)} KB/dtk
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Durasi Sesi</p>
          <p className="text-xl font-semibold font-mono text-slate-900 mt-0.5">
            {Math.floor(clampedMinutes / 60)}j {clampedMinutes % 60}m
          </p>
        </div>
      </div>
    </section>
  );
}

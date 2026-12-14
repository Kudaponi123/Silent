import { Check, Copy, Download, ShieldCheck, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createClientBuildOnBackend,
  revokeClientBuildOnBackend,
} from '../services/apiClient';
import type {
  ClientAudioProfileCode,
  ClientBuildProfile,
} from '../types/fieldrec';
import { StatusText } from '../components/StatusText';

interface ClientBuilderPageProps {
  apiBaseUrl: string;
  clientBuilds: ClientBuildProfile[];
  onAddClientBuild: (build: ClientBuildProfile) => void;
  onUpdateClientBuild: (build: ClientBuildProfile) => void;
}

const AUDIO_PROFILE_OPTIONS: Array<{
  code: ClientAudioProfileCode;
  label: string;
}> = [
  { code: 'WAV_48K_MONO', label: 'WAV PCM · 48.000 Hz · 16-bit · Mono (Default)' },
  { code: 'WAV_44K_MONO', label: 'WAV PCM · 44.100 Hz · 16-bit · Mono' },
  { code: 'AAC_128K', label: 'AAC Terkompresi · 128 kbps' },
];

function generateLocalPairingCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `FRC-${hex}`;
}

function buildGradleCommand(
  backendBaseUrl: string,
  clientName: string,
  audioProfile: ClientAudioProfileCode,
  wifiOnlyUpload: boolean,
  pairingCode?: string | null,
): string {
  const safeUrl = backendBaseUrl.replace(/"/g, '');
  const safeClient = clientName.replace(/"/g, '');
  const parts = [
    './gradlew assembleDebug',
    `-Pfieldrec.backendBaseUrl="${safeUrl}"`,
    `-Pfieldrec.clientName="${safeClient}"`,
    `-Pfieldrec.defaultAudioProfile="${audioProfile}"`,
    `-Pfieldrec.wifiOnlyUpload=${wifiOnlyUpload ? 'true' : 'false'}`,
  ];
  if (pairingCode) {
    parts.push(`-Pfieldrec.bootstrapPairingCode="${pairingCode}"`);
  }
  return parts.join(' ');
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ClientBuilderPage({
  apiBaseUrl,
  clientBuilds,
  onAddClientBuild,
  onUpdateClientBuild,
}: ClientBuilderPageProps) {
  const [clientName, setClientName] = useState('');
  const [targetDeviceLabel, setTargetDeviceLabel] = useState('');
  const [targetBackendUrl, setTargetBackendUrl] = useState(apiBaseUrl);
  const [audioProfile, setAudioProfile] = useState<ClientAudioProfileCode>('WAV_48K_MONO');
  const [wifiOnlyUpload, setWifiOnlyUpload] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [selectedBuildId, setSelectedBuildId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeBuild =
    clientBuilds.find((b) => b.id === selectedBuildId) ?? clientBuilds[0] ?? null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setSyncMessage(null);

    const trimmedClient = clientName.trim();
    const trimmedDevice = targetDeviceLabel.trim();
    const trimmedUrl = targetBackendUrl.trim().replace(/\/+$/, '');

    if (trimmedClient.length < 2) {
      setFormError('Nama klien minimal 2 karakter.');
      return;
    }
    if (trimmedDevice.length < 2) {
      setFormError('Label perangkat target minimal 2 karakter.');
      return;
    }
    if (!/^https?:\/\/.+/.test(trimmedUrl)) {
      setFormError('URL backend harus diawali dengan http:// atau https://.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createClientBuildOnBackend(apiBaseUrl, {
        client_name: trimmedClient,
        target_device_label: trimmedDevice,
        backend_base_url: trimmedUrl,
        audio_profile: audioProfile,
        wifi_only_upload: wifiOnlyUpload,
      });
      onAddClientBuild(created);
      setSelectedBuildId(created.id);
      setSyncMessage('Profil klien tersimpan di backend PostgreSQL dan siap dibuild.');
      setClientName('');
      setTargetDeviceLabel('');
    } catch {
      const localCode = generateLocalPairingCode();
      const localBuild: ClientBuildProfile = {
        id: crypto.randomUUID(),
        client_name: trimmedClient,
        target_device_label: trimmedDevice,
        backend_base_url: trimmedUrl,
        audio_profile: audioProfile,
        wifi_only_upload: wifiOnlyUpload,
        status: 'READY_TO_BUILD',
        created_at: new Date().toISOString(),
        bootstrap_pairing_code: localCode,
        gradle_command: buildGradleCommand(
          trimmedUrl,
          trimmedClient,
          audioProfile,
          wifiOnlyUpload,
          localCode,
        ),
        source: 'local',
      };
      onAddClientBuild(localBuild);
      setSelectedBuildId(localBuild.id);
      setSyncMessage(
        'Backend lokal belum aktif: paket konfigurasi dibuat secara lokal di browser.',
      );
      setClientName('');
      setTargetDeviceLabel('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCommand = async (build: ClientBuildProfile) => {
    try {
      await navigator.clipboard.writeText(build.gradle_command);
      setCopiedId(build.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setFormError('Gagal menyalin perintah ke clipboard browser.');
    }
  };

  const handleDownloadGradleProperties = (build: ClientBuildProfile) => {
    const content = [
      'org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8',
      'android.useAndroidX=true',
      'kotlin.code.style=official',
      'android.nonTransitiveRClass=true',
      '',
      `# Profil Klien: ${build.client_name} (${build.target_device_label})`,
      `fieldrec.backendBaseUrl=${build.backend_base_url}`,
      `fieldrec.clientName=${build.client_name}`,
      `fieldrec.defaultAudioProfile=${build.audio_profile}`,
      `fieldrec.wifiOnlyUpload=${build.wifi_only_upload ? 'true' : 'false'}`,
      `fieldrec.bootstrapPairingCode=${build.bootstrap_pairing_code ?? ''}`,
      '',
    ].join('\n');

    downloadTextFile('gradle.properties', content, 'text/plain;charset=utf-8');
  };

  const handleDownloadConfigJson = (build: ClientBuildProfile) => {
    const config = {
      build_id: build.id,
      client_name: build.client_name,
      target_device_label: build.target_device_label,
      backend_base_url: build.backend_base_url,
      audio_profile: build.audio_profile,
      wifi_only_upload: build.wifi_only_upload,
      bootstrap_pairing_code: build.bootstrap_pairing_code ?? null,
      consent_policy: {
        require_explicit_android_pairing_confirmation: true,
        require_visible_foreground_notification: true,
        require_os_microphone_indicator: true,
      },
      created_at: build.created_at,
    };

    const slug = build.client_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(
      `fieldrec-client-${slug}.json`,
      JSON.stringify(config, null, 2),
      'application/json;charset=utf-8',
    );
  };

  const handleDownloadBuildScript = (build: ClientBuildProfile) => {
    const script = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      '',
      `# Skrip Build & Pasang APK Klien FIELDREC`,
      `# Klien: ${build.client_name}`,
      `# Perangkat Target: ${build.target_device_label}`,
      '',
      'SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"',
      'ANDROID_DIR="${1:-$SCRIPT_DIR/android-recorder}"',
      '',
      'if [ ! -d "$ANDROID_DIR" ]; then',
      '  echo "Direktori android-recorder tidak ditemukan di: $ANDROID_DIR"',
      '  exit 1',
      'fi',
      '',
      'cd "$ANDROID_DIR"',
      'echo "Membangun APK klien FIELDREC..."',
      build.gradle_command.replace('./gradlew', 'gradle'),
      '',
      'APK_PATH="app/build/outputs/apk/debug/app-debug.apk"',
      'if command -v adb >/dev/null 2>&1 && adb get-state >/dev/null 2>&1; then',
      '  echo "Memasang APK ke perangkat Android melalui ADB..."',
      '  adb install -r "$APK_PATH"',
      '  echo "Selesai. Buka FIELDREC di perangkat klien untuk menyelesaikan persetujuan dan pemasangan."',
      'else',
      '  echo "APK selesai dibuat di: $ANDROID_DIR/$APK_PATH"',
      '  echo "Salin file APK tersebut ke perangkat Android klien lalu pasang secara manual."',
      'fi',
      '',
    ].join('\n');

    const slug = build.client_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(
      `build-client-${slug}.sh`,
      script,
      'text/x-shellscript;charset=utf-8',
    );
  };

  const handleRevokeBuild = async (build: ClientBuildProfile) => {
    if (build.source === 'backend') {
      try {
        const updated = await revokeClientBuildOnBackend(apiBaseUrl, build.id);
        onUpdateClientBuild(updated);
        return;
      } catch {
        // fallback ke pembaruan status lokal jika backend terputus
      }
    }
    onUpdateClientBuild({
      ...build,
      status: 'REVOKED',
      revoked_at: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-8">
      {/* Formulir Pembuatan Paket Aplikasi Klien */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Pembuatan Paket Aplikasi Klien Android
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Siapkan konfigurasi build APK khusus klien beserta kode pemasangan awal agar siap
              dipasang di perangkat Android klien.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
            APK Kotlin + Compose
          </span>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="client-name" className="block text-xs font-medium text-slate-700">
                Nama Klien / Proyek
              </label>
              <input
                id="client-name"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Contoh: Tim Survei Lapangan Jakarta"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="target-device-label"
                className="block text-xs font-medium text-slate-700"
              >
                Label Perangkat Target
              </label>
              <input
                id="target-device-label"
                type="text"
                required
                value={targetDeviceLabel}
                onChange={(e) => setTargetDeviceLabel(e.target.value)}
                placeholder="Contoh: Samsung A54 - Pos Lapangan 01"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="client-backend-url" className="block text-xs font-medium text-slate-700">
                URL Backend API untuk Aplikasi Klien
              </label>
              <input
                id="client-backend-url"
                type="url"
                required
                value={targetBackendUrl}
                onChange={(e) => setTargetBackendUrl(e.target.value)}
                placeholder="http://192.168.1.10:8000/api/v1"
                className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="client-audio-profile"
                className="block text-xs font-medium text-slate-700"
              >
                Profil Audio Default
              </label>
              <select
                id="client-audio-profile"
                value={audioProfile}
                onChange={(e) => setAudioProfile(e.target.value as ClientAudioProfileCode)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              >
                {AUDIO_PROFILE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-slate-200">
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={wifiOnlyUpload}
                onChange={(e) => setWifiOnlyUpload(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <span>Unggah ke cloud hanya saat terhubung Wi-Fi</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              {submitting ? 'Membuat Paket...' : 'Buat Paket Aplikasi Klien'}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Kepatuhan Android wajib aktif: aplikasi klien selalu menampilkan notifikasi foreground
              service, indikator mikrofon OS, tombol hentikan, dan meminta persetujuan pengguna saat
              dipasangkan.
            </p>
          </div>

          {formError && <StatusText tone="error" label={formError} />}
          {syncMessage && <StatusText tone="success" label={syncMessage} />}
        </form>
      </section>

      {/* Hasil & Ekspor Paket Klien Aktif */}
      {activeBuild && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Paket Siap Build: {activeBuild.client_name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeBuild.target_device_label} · {activeBuild.audio_profile} ·{' '}
                {activeBuild.wifi_only_upload ? 'Khusus Wi-Fi' : 'Semua Jaringan'}
              </p>
            </div>
            <StatusText
              tone={activeBuild.status === 'REVOKED' ? 'error' : 'success'}
              label={activeBuild.status === 'REVOKED' ? 'Dicabut' : 'Siap Dibuild & Dipasang'}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Kode Bootstrap Pemasangan</p>
              <p className="text-lg font-mono font-semibold text-slate-900 mt-0.5">
                {activeBuild.bootstrap_pairing_code || 'Sudah tersimpan (hash di server)'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Endpoint Backend Klien</p>
              <p className="text-sm font-mono text-slate-800 mt-1 break-all">
                {activeBuild.backend_base_url}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-700">
                Perintah Build APK Android (jalankan di folder <code className="font-mono">android-recorder/</code>)
              </p>
              <button
                type="button"
                onClick={() => void handleCopyCommand(activeBuild)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
              >
                {copiedId === activeBuild.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin Perintah</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-md text-xs font-mono overflow-x-auto">
              {activeBuild.gradle_command}
            </pre>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => handleDownloadGradleProperties(activeBuild)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unduh gradle.properties</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadConfigJson(activeBuild)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unduh Konfigurasi JSON</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadBuildScript(activeBuild)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unduh Skrip Build APK (.sh)</span>
            </button>
          </div>
        </section>
      )}

      {/* Daftar Riwayat Paket Klien */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Daftar Profil Aplikasi Klien</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih profil untuk mengunduh file build atau mencabut kredensial awal sebelum pemasangan
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {clientBuilds.length} profil
          </span>
        </div>

        {clientBuilds.length === 0 ? (
          <div className="px-6 py-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900">Belum ada profil aplikasi klien</p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Isi formulir di atas untuk membuat paket konfigurasi APK dan kode pemasangan awal bagi
              perangkat klien Anda.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {clientBuilds.map((build) => {
              const isSelected = activeBuild?.id === build.id;
              return (
                <div
                  key={build.id}
                  className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                    isSelected ? 'bg-slate-50' : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBuildId(build.id)}
                        className="text-sm font-semibold text-slate-900 hover:text-blue-700 text-left cursor-pointer"
                      >
                        {build.client_name}
                      </button>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-600">{build.target_device_label}</span>
                    </div>
                    <p className="text-xs font-mono text-slate-500 truncate">
                      {build.audio_profile} · {build.backend_base_url} ·{' '}
                      {build.source === 'backend' ? 'PostgreSQL' : 'Lokal Browser'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusText
                      tone={build.status === 'REVOKED' ? 'error' : 'success'}
                      label={build.status === 'REVOKED' ? 'Dicabut' : 'Siap'}
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedBuildId(build.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer whitespace-nowrap"
                    >
                      Lihat Paket
                    </button>
                    {build.status !== 'REVOKED' && (
                      <button
                        type="button"
                        onClick={() => void handleRevokeBuild(build)}
                        className="p-1.5 text-slate-500 hover:text-red-700 rounded-md cursor-pointer"
                        aria-label={`Cabut profil ${build.client_name}`}
                        title="Cabut profil klien"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

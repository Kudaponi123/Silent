export type DashboardRoute =
  | 'overview'
  | 'devices'
  | 'client-builder'
  | 'live-monitor'
  | 'scheduler'
  | 'recordings'
  | 'settings';

export type DeviceStatus =
  | 'ONLINE'
  | 'OFFLINE'
  | 'READY'
  | 'RECORDING'
  | 'SYNCING'
  | 'NEEDS_ATTENTION';

export type RemoteCommandAction =
  | 'GET_STATUS'
  | 'START_USER_AUTHORIZED_SESSION'
  | 'STOP_SESSION'
  | 'UPDATE_AUDIO_SETTINGS'
  | 'SYNC_SCHEDULES'
  | 'REQUEST_UPLOAD_SYNC';

export type ClientAudioProfileCode = 'WAV_48K_MONO' | 'WAV_44K_MONO' | 'AAC_128K';

export interface ClientBuildProfile {
  id: string;
  client_name: string;
  target_device_label: string;
  backend_base_url: string;
  audio_profile: ClientAudioProfileCode;
  wifi_only_upload: boolean;
  status: string;
  created_at: string;
  revoked_at?: string | null;
  bootstrap_pairing_code?: string | null;
  gradle_command: string;
  source: 'backend' | 'local';
}

export interface AudioDefaults {
  archive_format: string;
  sample_rate_hz: number;
  bit_depth: number;
  channels: number;
  live_codec: string;
  live_target_bitrate_kbps: number;
  optional_compressed_archive: string;
  estimated_mb_per_minute: number;
  estimated_mb_per_hour: number;
}

export interface BackendHealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  phase: number;
  database: string;
  database_error?: string | null;
  timestamp: string;
}

export interface SpecMetadataResponse {
  phase: number;
  audio_defaults: AudioDefaults;
  device_statuses: DeviceStatus[];
  remote_command_actions: RemoteCommandAction[];
}

export interface HealthProbeState {
  state: 'idle' | 'checking' | 'connected' | 'unreachable';
  endpoint: string;
  payload: BackendHealthResponse | null;
  errorMessage: string | null;
  checkedAt: string | null;
}

export const DEFAULT_AUDIO_SPEC: AudioDefaults = {
  archive_format: 'WAV_PCM',
  sample_rate_hz: 48000,
  bit_depth: 16,
  channels: 1,
  live_codec: 'Opus',
  live_target_bitrate_kbps: 64,
  optional_compressed_archive: 'AAC 128 kbps',
  estimated_mb_per_minute: 5.76,
  estimated_mb_per_hour: 345.6,
};

export const DEVICE_STATUS_VOCABULARY: Array<{
  status: DeviceStatus;
  meaning: string;
}> = [
  { status: 'ONLINE', meaning: 'Koneksi ke backend tersedia.' },
  { status: 'OFFLINE', meaning: 'Perangkat saat ini tidak dapat dijangkau.' },
  {
    status: 'READY',
    meaning: 'Perangkat online dan siap memulai sesi di bawah kondisi OS saat ini.',
  },
  { status: 'RECORDING', meaning: 'Android mengonfirmasi sesi perekaman sedang aktif.' },
  { status: 'SYNCING', meaning: 'Berkas rekaman dalam antrean sedang diunggah ke penyimpanan objek.' },
  {
    status: 'NEEDS_ATTENTION',
    meaning: 'Izin, ruang penyimpanan, layanan, atau pembatasan OS memerlukan tindakan pengguna di Android.',
  },
];

export const PHASE_ROADMAP: Array<{
  phase: number;
  title: string;
  status: 'Aktif' | 'Terjadwal';
  scope: string;
}> = [
  {
    phase: 1,
    title: 'Fondasi & Pembuat Klien',
    status: 'Aktif',
    scope: 'Monorepo, kerangka Android Compose, React Vite, FastAPI + migrasi PostgreSQL, paket konfigurasi klien',
  },
  {
    phase: 2,
    title: 'Perekam Lokal Android',
    status: 'Terjadwal',
    scope: 'Alur persetujuan, tangkapan AudioRecord, foreground service mikrofon, penulis segmen WAV, Room',
  },
  {
    phase: 3,
    title: 'Dashboard & Autentikasi',
    status: 'Terjadwal',
    scope: 'Manifes PWA, masuk pengguna, rute terproteksi, tampilan daftar perangkat & pustaka rekaman',
  },
  {
    phase: 4,
    title: 'Pemasangan & Kendali Jarak Jauh',
    status: 'Terjadwal',
    scope: 'Pemasangan QR/kode, token Android Keystore, kanal kontrol WebSocket, log audit',
  },
  {
    phase: 5,
    title: 'Sinkronisasi Cloud',
    status: 'Terjadwal',
    scope: 'Penyimpanan privat kompatibel S3, antrean unggah bertahap, verifikasi SHA-256',
  },
  {
    phase: 6,
    title: 'Pemantauan Langsung',
    status: 'Terjadwal',
    scope: 'Publikasi WebRTC Opus, pensinyalan terautentikasi, traversal STUN/TURN',
  },
  {
    phase: 7,
    title: 'Penjadwalan',
    status: 'Terjadwal',
    scope: 'Jadwal sekali & berulang, zona waktu, pelaporan kesiapan OS Android',
  },
  {
    phase: 8,
    title: 'Penguatan & Rilis',
    status: 'Terjadwal',
    scope: 'Matriks uji perangkat fisik, uji ketahanan baterai/jaringan, APK rilis',
  },
];

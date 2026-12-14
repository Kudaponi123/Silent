import type {
  BackendHealthResponse,
  ClientAudioProfileCode,
  ClientBuildProfile,
  SpecMetadataResponse,
} from '../types/fieldrec';

const ENV_API_BASE =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export function getDefaultApiBaseUrl(): string {
  return ENV_API_BASE.replace(/\/+$/, '');
}

export async function fetchBackendHealth(
  apiBaseUrl: string,
  signal?: AbortSignal,
): Promise<BackendHealthResponse> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const response = await fetch(`${base}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Backend merespons dengan HTTP ${response.status}`);
  }
  return (await response.json()) as BackendHealthResponse;
}

export async function fetchSpecMetadata(
  apiBaseUrl: string,
  signal?: AbortSignal,
): Promise<SpecMetadataResponse> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const response = await fetch(`${base}/meta/spec`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Endpoint spesifikasi merespons dengan HTTP ${response.status}`);
  }
  return (await response.json()) as SpecMetadataResponse;
}

export interface CreateClientBuildPayload {
  client_name: string;
  target_device_label: string;
  backend_base_url: string;
  audio_profile: ClientAudioProfileCode;
  wifi_only_upload: boolean;
}

export async function listClientBuilds(apiBaseUrl: string): Promise<ClientBuildProfile[]> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const response = await fetch(`${base}/client-builds`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const items = (await response.json()) as Array<Omit<ClientBuildProfile, 'source'>>;
  return items.map((item) => ({ ...item, source: 'backend' }));
}

export async function createClientBuildOnBackend(
  apiBaseUrl: string,
  payload: CreateClientBuildPayload,
): Promise<ClientBuildProfile> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const response = await fetch(`${base}/client-builds`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const item = (await response.json()) as Omit<ClientBuildProfile, 'source'>;
  return { ...item, source: 'backend' };
}

export async function revokeClientBuildOnBackend(
  apiBaseUrl: string,
  buildId: string,
): Promise<ClientBuildProfile> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const response = await fetch(`${base}/client-builds/${buildId}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const item = (await response.json()) as Omit<ClientBuildProfile, 'source'>;
  return { ...item, source: 'backend' };
}

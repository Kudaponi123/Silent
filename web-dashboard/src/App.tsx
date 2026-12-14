import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import {
  ClientBuilderPage,
  DevicesPage,
  LiveMonitorPage,
  OverviewPage,
  RecordingsPage,
  SchedulerPage,
  SettingsPage,
} from './pages';
import {
  fetchBackendHealth,
  getDefaultApiBaseUrl,
  listClientBuilds,
} from './services/apiClient';
import type {
  ClientBuildProfile,
  DashboardRoute,
  HealthProbeState,
} from './types/fieldrec';

const LOCAL_BUILDS_STORAGE_KEY = 'fieldrec_local_client_builds_v1';

function loadLocalClientBuilds(): ClientBuildProfile[] {
  try {
    const raw = localStorage.getItem(LOCAL_BUILDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ClientBuildProfile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalClientBuilds(builds: ClientBuildProfile[]) {
  try {
    const localOnly = builds.filter((item) => item.source === 'local');
    localStorage.setItem(LOCAL_BUILDS_STORAGE_KEY, JSON.stringify(localOnly));
  } catch {
    // abaikan jika penyimpanan browser dibatasi
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<DashboardRoute>('overview');
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(() => getDefaultApiBaseUrl());
  const [clientBuilds, setClientBuilds] = useState<ClientBuildProfile[]>(() =>
    loadLocalClientBuilds(),
  );
  const [healthProbe, setHealthProbe] = useState<HealthProbeState>(() => ({
    state: 'idle',
    endpoint: getDefaultApiBaseUrl(),
    payload: null,
    errorMessage: null,
    checkedAt: null,
  }));

  const handleCheckBackend = useCallback(
    async (targetUrl?: string) => {
      const urlToCheck = (targetUrl ?? apiBaseUrl).replace(/\/+$/, '');
      setHealthProbe((prev) => ({
        ...prev,
        state: 'checking',
        endpoint: urlToCheck,
        errorMessage: null,
      }));

      try {
        const payload = await fetchBackendHealth(urlToCheck);
        setHealthProbe({
          state: 'connected',
          endpoint: urlToCheck,
          payload,
          errorMessage: null,
          checkedAt: new Date().toISOString(),
        });

        try {
          const remoteBuilds = await listClientBuilds(urlToCheck);
          setClientBuilds((prev) => {
            const localOnly = prev.filter((item) => item.source === 'local');
            return [...remoteBuilds, ...localOnly];
          });
        } catch {
          // abaikan jika daftar profil klien belum tersedia
        }
      } catch (err) {
        setHealthProbe({
          state: 'unreachable',
          endpoint: urlToCheck,
          payload: null,
          errorMessage: err instanceof Error ? err.message : 'Kesalahan jaringan',
          checkedAt: new Date().toISOString(),
        });
      }
    },
    [apiBaseUrl],
  );

  useEffect(() => {
    saveLocalClientBuilds(clientBuilds);
  }, [clientBuilds]);

  const handleUpdateApiBaseUrl = useCallback((nextUrl: string) => {
    setApiBaseUrl(nextUrl);
    setHealthProbe({
      state: 'idle',
      endpoint: nextUrl,
      payload: null,
      errorMessage: null,
      checkedAt: null,
    });
  }, []);

  const handleAddClientBuild = useCallback((build: ClientBuildProfile) => {
    setClientBuilds((prev) => [build, ...prev]);
  }, []);

  const handleUpdateClientBuild = useCallback((updated: ClientBuildProfile) => {
    setClientBuilds((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  }, []);

  return (
    <AppShell
      activeRoute={activeRoute}
      onSelectRoute={setActiveRoute}
      healthProbe={healthProbe}
      onCheckBackend={() => void handleCheckBackend()}
    >
      {activeRoute === 'overview' && (
        <OverviewPage
          healthProbe={healthProbe}
          clientBuildCount={clientBuilds.length}
          onNavigate={setActiveRoute}
        />
      )}
      {activeRoute === 'client-builder' && (
        <ClientBuilderPage
          apiBaseUrl={apiBaseUrl}
          clientBuilds={clientBuilds}
          onAddClientBuild={handleAddClientBuild}
          onUpdateClientBuild={handleUpdateClientBuild}
        />
      )}
      {activeRoute === 'devices' && <DevicesPage onNavigate={setActiveRoute} />}
      {activeRoute === 'live-monitor' && <LiveMonitorPage />}
      {activeRoute === 'scheduler' && <SchedulerPage />}
      {activeRoute === 'recordings' && <RecordingsPage />}
      {activeRoute === 'settings' && (
        <SettingsPage
          apiBaseUrl={apiBaseUrl}
          onUpdateApiBaseUrl={handleUpdateApiBaseUrl}
          healthProbe={healthProbe}
          onCheckBackend={() => void handleCheckBackend()}
        />
      )}
    </AppShell>
  );
}

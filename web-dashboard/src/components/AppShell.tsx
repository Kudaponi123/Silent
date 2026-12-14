import type { ReactNode } from 'react';
import {
  CalendarClock,
  FileAudio,
  LayoutDashboard,
  Menu,
  PackagePlus,
  Radio,
  RefreshCw,
  Settings,
  Smartphone,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { DashboardRoute, HealthProbeState } from '../types/fieldrec';
import { StatusText } from './StatusText';

interface AppShellProps {
  activeRoute: DashboardRoute;
  onSelectRoute: (route: DashboardRoute) => void;
  healthProbe: HealthProbeState;
  onCheckBackend: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: DashboardRoute;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'client-builder', label: 'Aplikasi Klien', icon: PackagePlus },
  { id: 'devices', label: 'Perangkat', icon: Smartphone },
  { id: 'live-monitor', label: 'Monitor Langsung', icon: Radio },
  { id: 'scheduler', label: 'Penjadwal', icon: CalendarClock },
  { id: 'recordings', label: 'Rekaman', icon: FileAudio },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export function AppShell({
  activeRoute,
  onSelectRoute,
  healthProbe,
  onCheckBackend,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) => item.id === activeRoute) ?? NAV_ITEMS[0];

  const handleSelect = (route: DashboardRoute) => {
    onSelectRoute(route);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            FIELDREC
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeRoute;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
          <p className="font-medium text-slate-700">Fondasi Fase 1</p>
          <p className="leading-relaxed">
            Perekam audio lapangan Android berbasis persetujuan dan konsol kontrol jarak jauh.
          </p>
        </div>
      </aside>

      {/* Drawer Navigasi Seluler */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-full bg-white border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
                FIELDREC
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-600 hover:text-slate-900 rounded-md"
                aria-label="Tutup menu navigasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Navigasi seluler">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeRoute;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Area Konten Utama */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">FIELDREC</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 truncate">{activeNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden md:block">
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
                    ? 'Memeriksa backend'
                    : healthProbe.state === 'connected'
                      ? healthProbe.payload?.database === 'connected'
                        ? 'Backend & DB terhubung'
                        : 'Backend aktif · DB belum terhubung'
                      : healthProbe.state === 'unreachable'
                        ? 'Backend tidak terhubung'
                        : 'Backend belum diperiksa'
                }
              />
            </div>

            <button
              type="button"
              onClick={onCheckBackend}
              disabled={healthProbe.state === 'checking'}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${healthProbe.state === 'checking' ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{healthProbe.state === 'checking' ? 'Memeriksa' : 'Cek Backend'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

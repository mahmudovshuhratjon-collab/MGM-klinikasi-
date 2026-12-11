import {
  ClipboardList,
  LayoutDashboard,
  Lock,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ActiveNavTab, DoctorProfile } from '../types/clinic';

interface SidebarProps {
  activeTab: ActiveNavTab;
  onSelectTab: (tab: ActiveNavTab) => void;
  doctors: DoctorProfile[];
  activeDoctorId: string;
  onChangeDoctor: (doctorId: string) => void;
  onLockScreen: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: ActiveNavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Bosh sahifa', icon: LayoutDashboard },
  { id: 'patients', label: 'Bemorlar bazasi', icon: Users },
  { id: 'search', label: 'Tezkor qidiruv', icon: Search },
  { id: 'history', label: 'Kasallik tarixi', icon: ClipboardList },
  { id: 'security', label: 'Xavfsizlik va zaxira', icon: ShieldCheck },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  doctors,
  activeDoctorId,
  onChangeDoctor,
  onLockScreen,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const activeDoctor =
    doctors.find((d) => d.id === activeDoctorId) ?? doctors[0];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => {
              onSelectTab('dashboard');
              onCloseMobile();
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
          >
            MGM MedKarta
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Asosiy navigatsiya">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-teal-700' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3">
          <div>
            <label
              htmlFor="active-doctor-select"
              className="block text-xs font-medium text-slate-500 mb-1.5"
            >
              Faol shifokor
            </label>
            <select
              id="active-doctor-select"
              value={activeDoctor?.id ?? ''}
              onChange={(e) => onChangeDoctor(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.fullName}
                </option>
              ))}
            </select>
            {activeDoctor && (
              <p className="mt-1.5 text-xs text-slate-500 truncate">
                {activeDoctor.specialty} · {activeDoctor.room}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onLockScreen}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Lock className="h-3.5 w-3.5 text-slate-500" />
            <span>Ekranni qulflash</span>
          </button>
        </div>
      </aside>
    </>
  );
}

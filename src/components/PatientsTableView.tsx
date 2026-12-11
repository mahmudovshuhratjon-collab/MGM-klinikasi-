import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  FileText,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import { BloodType, Patient, PatientStatus } from '../types/clinic';
import {
  calculateAge,
  exportPatientsToCsv,
  formatUzDate,
  searchPatientsFast,
} from '../utils/search';
import { StatusLabel } from './DashboardView';

interface PatientsTableViewProps {
  patients: Patient[];
  onSelectPatient: (patientId: string) => void;
  onNewPatient: () => void;
  onAddVisitForPatient: (patientId: string) => void;
  focusSearch?: boolean;
  onExportAudit?: () => void;
}

type StatusFilter = 'Barchasi' | PatientStatus | 'Allergiyali';
type SortKey = 'updatedAt' | 'fullName' | 'age' | 'visits';

export function PatientsTableView({
  patients,
  onSelectPatient,
  onNewPatient,
  onAddVisitForPatient,
  focusSearch = false,
  onExportAudit,
}: PatientsTableViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Barchasi');
  const [bloodFilter, setBloodFilter] = useState<BloodType | 'Barchasi'>('Barchasi');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    const searched = searchPatientsFast(patients, query);
    return searched
      .filter(({ patient }) => {
        if (statusFilter === 'Allergiyali') {
          if (patient.allergies.length === 0) return false;
        } else if (statusFilter !== 'Barchasi' && patient.status !== statusFilter) {
          return false;
        }
        if (bloodFilter !== 'Barchasi' && patient.bloodType !== bloodFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (query.trim() && a.score !== b.score) {
          return b.score - a.score;
        }
        const dir = sortAsc ? 1 : -1;
        if (sortKey === 'fullName') {
          return a.patient.fullName.localeCompare(b.patient.fullName) * dir;
        }
        if (sortKey === 'age') {
          return (
            (calculateAge(a.patient.birthDate) -
              calculateAge(b.patient.birthDate)) *
            dir
          );
        }
        if (sortKey === 'visits') {
          return (a.patient.visits.length - b.patient.visits.length) * dir;
        }
        return a.patient.updatedAt.localeCompare(b.patient.updatedAt) * dir;
      });
  }, [patients, query, statusFilter, bloodFilter, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(key === 'fullName');
    }
  };

  const handleDownloadCsv = () => {
    const csv = exportPatientsToCsv(filtered.map((f) => f.patient));
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medkarta-bemorlar-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onExportAudit?.();
  };

  const filterTabs: StatusFilter[] = [
    'Barchasi',
    'Faol kuzatuvda',
    'Shoshilinch',
    'Barqaror',
    'Allergiyali',
  ];

  return (
    <div className="mx-auto max-w-[1320px] space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {focusSearch ? 'Tezkor qidiruv tizimi' : 'Bemorlar reyestri'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Jami <span className="font-mono font-medium tabular-nums">{patients.length}</span> nafar bemor · Natija:{' '}
            <span className="font-mono font-medium tabular-nums">{filtered.length}</span> ta
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span>CSV eksport</span>
          </button>
          <button
            type="button"
            onClick={onNewPatient}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>Yangi bemor</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus={focusSearch}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="F.I.Sh, JSHSHIR (14 raqam), karta raqami, telefon, tashxis (XKT-10) yoki dori nomi boʻyicha qidiring..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>

          <select
            aria-label="Qon guruhi boʻyicha filtr"
            value={bloodFilter}
            onChange={(e) =>
              setBloodFilter(e.target.value as BloodType | 'Barchasi')
            }
            className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
          >
            <option value="Barchasi">Barcha qon guruhlari</option>
            <option value="I (O)+">I (O)+</option>
            <option value="I (O)-">I (O)-</option>
            <option value="II (A)+">II (A)+</option>
            <option value="II (A)-">II (A)-</option>
            <option value="III (B)+">III (B)+</option>
            <option value="III (B)-">III (B)-</option>
            <option value="IV (AB)+">IV (AB)+</option>
            <option value="IV (AB)-">IV (AB)-</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {filterTabs.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          {(query || statusFilter !== 'Barchasi' || bloodFilter !== 'Barchasi') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('Barchasi');
                setBloodFilter('Barchasi');
              }}
              className="px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </div>

      {/* High-Density Registry Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              Hech qanday bemor topilmadi
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Qidiruv soʻzini oʻzgartiring yoki yangi bemor kartasini yarating.
            </p>
            <button
              type="button"
              onClick={onNewPatient}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
            >
              <UserPlus className="h-4 w-4" />
              <span>Birinchi bemorni roʻyxatga olish</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('fullName')}
                      className="inline-flex items-center gap-1 hover:text-slate-800"
                    >
                      <span>Bemor / Karta</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">JSHSHIR / Telefon</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('age')}
                      className="inline-flex items-center gap-1 hover:text-slate-800"
                    >
                      <span>Yosh · Qon</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Oxirgi tashxis</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('visits')}
                      className="inline-flex items-center gap-1 hover:text-slate-800"
                    >
                      <span>Tashriflar</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Holati</th>
                  <th className="px-5 py-3 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(({ patient, matchReason }) => {
                  const age = calculateAge(patient.birthDate);
                  const latestVisit = [...patient.visits].sort((a, b) =>
                    b.date.localeCompare(a.date)
                  )[0];

                  return (
                    <tr
                      key={patient.id}
                      onClick={() => onSelectPatient(patient.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900">
                          {patient.fullName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">
                            {patient.cardNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{patient.gender}</span>
                          {patient.allergies.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-red-600">
                                Allergiya ({patient.allergies.length})
                              </span>
                            </>
                          )}
                          {matchReason && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-teal-700">
                                {matchReason}
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        <div>{patient.jshshir}</div>
                        <div className="text-slate-500">{patient.phone}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap tabular-nums">
                        <div>{age} yosh ({formatUzDate(patient.birthDate)})</div>
                        <div className="text-slate-500">Qon: {patient.bloodType}</div>
                      </td>
                      <td className="px-4 py-3.5 max-w-[260px]">
                        {latestVisit ? (
                          <div>
                            <div className="truncate text-xs font-medium text-slate-800">
                              <span className="font-mono text-teal-700">
                                {latestVisit.icdCode}
                              </span>{' '}
                              · {latestVisit.diagnosis}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                              {formatUzDate(latestVisit.date)} · {latestVisit.doctorName}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Tashrif kiritilmagan
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-slate-800 whitespace-nowrap tabular-nums">
                        {patient.visits.length} ta
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                        <StatusLabel status={patient.status} />
                      </td>
                      <td
                        className="px-5 py-3.5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectPatient(patient.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <FileText className="h-3.5 w-3.5 text-slate-400" />
                            <span>Karta</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddVisitForPatient(patient.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 text-xs font-medium text-teal-800 hover:bg-teal-100"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Yozuv</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

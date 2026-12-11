import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import { DoctorProfile, Patient } from '../types/clinic';
import {
  calculateAge,
  formatUzDate,
  formatUzDateTime,
  searchPatientsFast,
} from '../utils/search';

interface DashboardViewProps {
  patients: Patient[];
  activeDoctor: DoctorProfile;
  onSelectPatient: (patientId: string) => void;
  onNewPatient: () => void;
  onAddVisitForPatient: (patientId: string) => void;
  onGoToPatients: () => void;
}

export function DashboardView({
  patients,
  activeDoctor,
  onSelectPatient,
  onNewPatient,
  onAddVisitForPatient,
  onGoToPatients,
}: DashboardViewProps) {
  const [quickQuery, setQuickQuery] = useState('');

  const stats = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10);
    let todayVisits = 0;
    let totalVisits = 0;

    for (const p of patients) {
      totalVisits += p.visits.length;
      for (const v of p.visits) {
        if (v.date.startsWith(todayPrefix)) {
          todayVisits++;
        }
      }
    }

    const activeCount = patients.filter(
      (p) => p.status === 'Faol kuzatuvda' || p.status === 'Shoshilinch'
    ).length;
    const urgentCount = patients.filter((p) => p.status === 'Shoshilinch').length;
    const allergyPatientsCount = patients.filter(
      (p) => p.allergies.length > 0
    ).length;

    return {
      totalPatients: patients.length,
      todayVisits,
      totalVisits,
      activeCount,
      urgentCount,
      allergyPatientsCount,
    };
  }, [patients]);

  const quickResults = useMemo(() => {
    if (!quickQuery.trim()) {
      return [...patients]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6)
        .map((patient) => ({ patient, matchReason: '' }));
    }
    return searchPatientsFast(patients, quickQuery).slice(0, 6);
  }, [patients, quickQuery]);

  const clinicalAlerts = useMemo(() => {
    const items: {
      patientId: string;
      patientName: string;
      cardNumber: string;
      label: string;
      severity: 'crimson' | 'amber';
      detail: string;
    }[] = [];

    for (const p of patients) {
      if (p.status === 'Shoshilinch') {
        const latest = [...p.visits].sort((a, b) => b.date.localeCompare(a.date))[0];
        items.push({
          patientId: p.id,
          patientName: p.fullName,
          cardNumber: p.cardNumber,
          label: 'Shoshilinch kuzatuv',
          severity: 'crimson',
          detail: latest ? `${latest.icdCode} · ${latest.diagnosis}` : 'Zudlik bilan koʻrik zarur',
        });
      }
      const dangerousLab = p.labResults.find((l) => l.status === 'Xavfli');
      if (dangerousLab) {
        items.push({
          patientId: p.id,
          patientName: p.fullName,
          cardNumber: p.cardNumber,
          label: 'Xavfli tahlil',
          severity: 'crimson',
          detail: `${dangerousLab.title}: ${dangerousLab.resultValue} (Meʼyor: ${dangerousLab.referenceRange})`,
        });
      }
      const nextVisit = [...p.visits]
        .filter((v) => v.nextVisitDate)
        .sort((a, b) => (b.nextVisitDate ?? '').localeCompare(a.nextVisitDate ?? ''))[0];
      if (nextVisit?.nextVisitDate) {
        items.push({
          patientId: p.id,
          patientName: p.fullName,
          cardNumber: p.cardNumber,
          label: 'Rejali qayta koʻrik',
          severity: 'amber',
          detail: `${formatUzDate(nextVisit.nextVisitDate)} · ${nextVisit.diagnosis}`,
        });
      }
    }
    return items.slice(0, 5);
  }, [patients]);

  const recentVisits = useMemo(() => {
    const all: {
      patientId: string;
      patientName: string;
      cardNumber: string;
      visitId: string;
      date: string;
      diagnosis: string;
      icdCode: string;
      doctorName: string;
      visitType: string;
    }[] = [];
    for (const p of patients) {
      for (const v of p.visits) {
        all.push({
          patientId: p.id,
          patientName: p.fullName,
          cardNumber: p.cardNumber,
          visitId: v.id,
          date: v.date,
          diagnosis: v.diagnosis,
          icdCode: v.icdCode,
          doctorName: v.doctorName,
          visitType: v.visitType,
        });
      }
    }
    return all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  }, [patients]);

  return (
    <div className="mx-auto max-w-[1320px] space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            MGM klinikasi ish stoli
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {activeDoctor.fullName} · {activeDoctor.specialty} · {activeDoctor.room}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNewPatient}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4 text-teal-700" />
            <span>Bemorni roʻyxatga olish</span>
          </button>
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <section
        aria-label="Klinika asosiy koʻrsatkichlari"
        className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Jami bemorlar</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {stats.totalPatients}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Allergiyali: <span className="tabular-nums font-medium text-slate-700">{stats.allergyPatientsCount}</span> nafar
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Jami qabul yozuvlari</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {stats.totalVisits}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Bugun: <span className="tabular-nums font-medium text-teal-700">{stats.todayVisits}</span> ta tashrif
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Faol kuzatuvda</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {stats.activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Doimiy shifokor nazorati
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Shoshilinch holatlar</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-red-600 tabular-nums">
            {stats.urgentCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Birinchi navbatdagi eʼtibor
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Fast Patient Lookup Panel */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Tezkor bemor qidiruvi
              </h2>
              <p className="text-xs text-slate-500">
                F.I.Sh, karta raqami, JSHSHIR, telefon yoki tashxis boʻyicha bir zumda toping
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToPatients}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              <span>Barcha bemorlar</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="border-b border-slate-100 px-5 py-3 bg-slate-50/70">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Masalan: Karimov, MK-2026-002, 3140478..., Gipertenziya, Aspirin..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
          </div>

          {quickResults.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Soʻrov boʻyicha bemor topilmadi
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ism, JSHSHIR yoki karta raqamini tekshiring yoxud yangi bemor qoʻshing.
              </p>
              <button
                type="button"
                onClick={onNewPatient}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-medium text-white hover:bg-teal-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Yangi bemor qoʻshish</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3">Karta / Bemor</th>
                    <th className="px-4 py-3">Yosh · Qon</th>
                    <th className="px-4 py-3">Aloqa</th>
                    <th className="px-4 py-3">Holati</th>
                    <th className="px-5 py-3 text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quickResults.map(({ patient, matchReason }) => {
                    const age = calculateAge(patient.birthDate);
                    return (
                      <tr
                        key={patient.id}
                        onClick={() => onSelectPatient(patient.id)}
                        className="cursor-pointer transition-colors hover:bg-slate-50"
                      >
                        <td className="px-5 py-3">
                          <div className="font-medium text-slate-900">
                            {patient.fullName}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span className="font-mono tabular-nums">
                              {patient.cardNumber}
                            </span>
                            {matchReason && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-teal-700 font-medium">
                                  {matchReason}
                                </span>
                              </>
                            )}
                            {patient.allergies.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-red-600">
                                  Allergiya: {patient.allergies.map((a) => a.name).join(', ')}
                                </span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                          {age} yosh · {patient.bloodType}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                          {patient.phone}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          <StatusLabel status={patient.status} />
                        </td>
                        <td
                          className="px-5 py-3 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onAddVisitForPatient(patient.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-teal-700"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Qabul</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Clinical Alerts & Schedule */}
        <section className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Muhim klinik eslatmalar
              </h2>
            </div>
            {clinicalAlerts.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">
                Hozircha shoshilinch ogohlantirishlar mavjud emas.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {clinicalAlerts.map((item, idx) => (
                  <li key={`${item.patientId}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => onSelectPatient(item.patientId)}
                      className="w-full px-5 py-3.5 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {item.patientName}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                            item.severity === 'crimson'
                              ? 'text-red-600'
                              : 'text-amber-700'
                          }`}
                        >
                          {item.severity === 'crimson' ? (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          ) : (
                            <CalendarClock className="h-3.5 w-3.5" />
                          )}
                          <span>{item.label}</span>
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                        {item.detail}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Oxirgi qabullar
              </h2>
            </div>
            {recentVisits.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">
                Qabul yozuvlari hali kiritilmagan.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentVisits.map((v) => (
                  <li key={v.visitId}>
                    <button
                      type="button"
                      onClick={() => onSelectPatient(v.patientId)}
                      className="w-full px-5 py-3 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-900 truncate">
                          {v.patientName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                          {formatUzDateTime(v.date)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 truncate">
                        <span className="font-mono font-medium text-teal-700">
                          {v.icdCode}
                        </span>{' '}
                        · {v.diagnosis}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {v.doctorName} · {v.visitType}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export function StatusLabel({ status }: { status: Patient['status'] }) {
  if (status === 'Shoshilinch') {
    return (
      <span className="font-medium text-red-600">
        Shoshilinch
      </span>
    );
  }
  if (status === 'Faol kuzatuvda') {
    return (
      <span className="font-medium text-amber-700">
        Faol kuzatuvda
      </span>
    );
  }
  if (status === 'Barqaror') {
    return (
      <span className="font-medium text-emerald-700">
        Barqaror
      </span>
    );
  }
  return <span className="font-medium text-slate-500">Arxiv</span>;
}

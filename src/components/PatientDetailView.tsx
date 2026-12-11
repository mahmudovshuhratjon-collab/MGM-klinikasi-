import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Edit3,
  FlaskConical,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { Patient } from '../types/clinic';
import { calculateAge, formatUzDate, formatUzDateTime } from '../utils/search';
import { StatusLabel } from './DashboardView';

interface PatientDetailViewProps {
  patient: Patient;
  onBack: () => void;
  onEditPatient: () => void;
  onAddVisit: () => void;
  onAddLabResult: () => void;
  onDeletePatient: (patientId: string) => void;
}

type DetailTab = 'history' | 'vitals' | 'labs' | 'demographics';

export function PatientDetailView({
  patient,
  onBack,
  onEditPatient,
  onAddVisit,
  onAddLabResult,
  onDeletePatient,
}: PatientDetailViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('history');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const sortedVisits = useMemo(() => {
    return [...patient.visits].sort((a, b) => b.date.localeCompare(a.date));
  }, [patient.visits]);

  const sortedLabs = useMemo(() => {
    return [...patient.labResults].sort((a, b) => b.date.localeCompare(a.date));
  }, [patient.labResults]);

  const age = calculateAge(patient.birthDate);
  const latestVitals = sortedVisits[0]?.vitals;

  return (
    <div className="mx-auto max-w-[1320px] space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Orqaga</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            <span>Chop etish</span>
          </button>
          <button
            type="button"
            onClick={onEditPatient}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="h-3.5 w-3.5 text-slate-500" />
            <span>Tahrirlash</span>
          </button>
          <button
            type="button"
            onClick={onAddVisit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-medium text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi qabul yozuvi</span>
          </button>
        </div>
      </div>

      {/* Patient Summary Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                {patient.fullName}
              </h1>
              <span className="text-xs">
                <StatusLabel status={patient.status} />
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {patient.cardNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {age} yosh ({formatUzDate(patient.birthDate)})
              </span>
              <span aria-hidden="true">·</span>
              <span>{patient.gender}</span>
              <span aria-hidden="true">·</span>
              <span>Qon guruhi: <strong className="text-slate-900">{patient.bloodType}</strong></span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">JSHSHIR: {patient.jshshir}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{patient.phone}</span>
            </div>

            {patient.chronicConditions.length > 0 && (
              <p className="mt-2.5 text-xs text-slate-600">
                <span className="font-medium text-slate-800">Surunkali holatlar:</span>{' '}
                {patient.chronicConditions.join(' · ')}
              </p>
            )}
          </div>

          {latestVitals && (
            <div className="grid grid-cols-4 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70 shrink-0">
              <div className="px-3.5 py-2.5">
                <div className="text-[11px] text-slate-500">Qon bosimi</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {latestVitals.systolic}/{latestVitals.diastolic}
                </div>
              </div>
              <div className="px-3.5 py-2.5">
                <div className="text-[11px] text-slate-500">Puls</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {latestVitals.pulse}
                </div>
              </div>
              <div className="px-3.5 py-2.5">
                <div className="text-[11px] text-slate-500">Harorat</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {latestVitals.temperature}°C
                </div>
              </div>
              <div className="px-3.5 py-2.5">
                <div className="text-[11px] text-slate-500">SpO2</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {latestVitals.spo2}%
                </div>
              </div>
            </div>
          )}
        </div>

        {patient.allergies.length > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/70 px-4 py-3 text-xs text-red-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <div>
              <span className="font-semibold">Allergik ogohlantirish: </span>
              {patient.allergies
                .map((a) => `${a.name} (${a.severity} xavf)`)
                .join(' · ')}
            </div>
          </div>
        )}
      </section>

      {/* Workspace Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kasallik tarixi ({sortedVisits.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vitals')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'vitals'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hayotiy koʻrsatkichlar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('labs')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'labs'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tahlillar ({sortedLabs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('demographics')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'demographics'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Shaxsiy maʼlumotlar
          </button>
        </div>

        {activeTab === 'labs' && (
          <button
            type="button"
            onClick={onAddLabResult}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FlaskConical className="h-3.5 w-3.5 text-teal-700" />
            <span>Tahlil qoʻshish</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {sortedVisits.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-800">
                Kasallik tarixida hali yozuv mavjud emas
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Birinchi shifokor koʻrigi va tashxisni kiritish uchun quyidagi tugmani bosing.
              </p>
              <button
                type="button"
                onClick={onAddVisit}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                <span>Birinchi qabul yozuvini qoʻshish</span>
              </button>
            </div>
          ) : (
            sortedVisits.map((visit) => (
              <article
                key={visit.id}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        {formatUzDateTime(visit.date)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-teal-700">
                        {visit.visitType}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {visit.doctorName} ({visit.doctorSpecialty})
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                      <span className="font-mono text-teal-700 mr-2">
                        {visit.icdCode}
                      </span>
                      {visit.diagnosis}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-600 tabular-nums shrink-0">
                    <span>Q/B: {visit.vitals.systolic}/{visit.vitals.diastolic}</span>
                    <span className="text-slate-300">|</span>
                    <span>Puls: {visit.vitals.pulse}</span>
                    <span className="text-slate-300">|</span>
                    <span>{visit.vitals.temperature}°C</span>
                    <span className="text-slate-300">|</span>
                    <span>SpO2: {visit.vitals.spo2}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
                  <div>
                    <h4 className="text-xs font-medium text-slate-500 mb-1">
                      Shikoyatlar
                    </h4>
                    <p className="text-slate-800 leading-relaxed">
                      {visit.complaints}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-slate-500 mb-1">
                      Anamnez va obʼektiv holat
                    </h4>
                    <p className="text-slate-700 leading-relaxed">
                      {visit.anamnesis || 'Kiritilmagan'}
                    </p>
                  </div>
                </div>

                {visit.prescriptions.length > 0 && (
                  <div className="border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-medium text-slate-500 mb-2">
                      Tayinlangan muolaja va dori vositalari
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-500">
                            <th className="py-1.5 pr-4 font-medium">Dori nomi</th>
                            <th className="py-1.5 px-4 font-medium">Doza</th>
                            <th className="py-1.5 px-4 font-medium">Qabul tartibi</th>
                            <th className="py-1.5 pl-4 font-medium text-right">Davomiyligi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {visit.prescriptions.map((rx) => (
                            <tr key={rx.id}>
                              <td className="py-2 pr-4 font-medium text-slate-900">
                                {rx.medication}
                              </td>
                              <td className="py-2 px-4 font-mono text-slate-700 tabular-nums">
                                {rx.dosage}
                              </td>
                              <td className="py-2 px-4 text-slate-700">
                                {rx.frequency}
                              </td>
                              <td className="py-2 pl-4 text-right text-slate-600 tabular-nums">
                                {rx.duration}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {(visit.recommendations || visit.nextVisitDate) && (
                  <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="font-medium text-slate-800">Tavsiya: </span>
                      {visit.recommendations || '—'}
                    </div>
                    {visit.nextVisitDate && (
                      <div className="font-mono font-medium text-teal-700 whitespace-nowrap tabular-nums">
                        Keyingi koʻrik: {formatUzDate(visit.nextVisitDate)}
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {activeTab === 'vitals' && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-teal-700" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Hayotiy koʻrsatkichlar dinamikasi
              </h2>
            </div>
          </div>

          {sortedVisits.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Dinamikani koʻrish uchun kamida bitta qabul yozuvi boʻlishi kerak.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Sana</th>
                    <th className="px-4 py-3">Qon bosimi (mmHg)</th>
                    <th className="px-4 py-3">Puls (/daq)</th>
                    <th className="px-4 py-3">Harorat (°C)</th>
                    <th className="px-4 py-3">SpO2 (%)</th>
                    <th className="px-6 py-3 text-right">Vazn (kg)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums">
                  {sortedVisits.map((v) => {
                    const highBp = v.vitals.systolic >= 140 || v.vitals.diastolic >= 90;
                    const fever = v.vitals.temperature >= 37.5;
                    return (
                      <tr key={v.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3 text-slate-700">
                          {formatUzDateTime(v.date)}
                        </td>
                        <td
                          className={`px-4 py-3 font-medium ${
                            highBp ? 'text-red-600' : 'text-slate-900'
                          }`}
                        >
                          {v.vitals.systolic}/{v.vitals.diastolic}
                          {highBp && ' (Yuqori)'}
                        </td>
                        <td className="px-4 py-3 text-slate-800">{v.vitals.pulse}</td>
                        <td
                          className={`px-4 py-3 ${
                            fever ? 'font-medium text-amber-700' : 'text-slate-800'
                          }`}
                        >
                          {v.vitals.temperature}
                        </td>
                        <td className="px-4 py-3 text-slate-800">{v.vitals.spo2}%</td>
                        <td className="px-6 py-3 text-right text-slate-700">
                          {v.vitals.weight ?? '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'labs' && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {sortedLabs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-800">
                Tahlil natijalari kiritilmagan
              </p>
              <button
                type="button"
                onClick={onAddLabResult}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-medium text-white hover:bg-teal-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Birinchi tahlilni qoʻshish</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Sana · Tur</th>
                    <th className="px-4 py-3">Tekshiruv nomi</th>
                    <th className="px-4 py-3">Natija</th>
                    <th className="px-4 py-3">Meʼyor</th>
                    <th className="px-4 py-3">Holati</th>
                    <th className="px-6 py-3">Izoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {sortedLabs.map((lab) => (
                    <tr key={lab.id} className="hover:bg-slate-50">
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-slate-900 tabular-nums">
                          {formatUzDate(lab.date)}
                        </div>
                        <div className="text-slate-500">{lab.category}</div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900">
                        {lab.title}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-medium text-slate-900 tabular-nums">
                        {lab.resultValue}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500 tabular-nums">
                        {lab.referenceRange}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-medium">
                        <span
                          className={
                            lab.status === 'Xavfli'
                              ? 'text-red-600'
                              : lab.status === 'Chetlanish'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }
                        >
                          {lab.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {lab.notes || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'demographics' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 text-sm">
            <div>
              <div className="text-xs text-slate-500">Toʻliq F.I.Sh</div>
              <div className="mt-1 font-medium text-slate-900">{patient.fullName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Tugʻilgan sana va yosh</div>
              <div className="mt-1 font-mono text-slate-900 tabular-nums">
                {formatUzDate(patient.birthDate)} ({age} yosh)
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">JSHSHIR / PINFL</div>
              <div className="mt-1 font-mono text-slate-900 tabular-nums">
                {patient.jshshir}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Pasport / ID-karta</div>
              <div className="mt-1 font-mono text-slate-900">
                {patient.passport || 'Kiritilmagan'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Telefon raqami</div>
              <div className="mt-1 font-mono text-slate-900 tabular-nums">
                {patient.phone}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Favqulodda aloqa</div>
              <div className="mt-1 text-slate-900">
                {patient.emergencyContact || 'Kiritilmagan'}
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs text-slate-500">Yashash manzili</div>
              <div className="mt-1 text-slate-900">
                {patient.address || 'Kiritilmagan'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Roʻyxatga olingan sana</div>
              <div className="mt-1 font-mono text-slate-700 tabular-nums">
                {formatUzDateTime(patient.registeredAt)}
              </div>
            </div>
          </div>

          <div className="no-print border-t border-slate-200 pt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              Oxirgi yangilanish: {formatUzDateTime(patient.updatedAt)}
            </div>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Bemor kartasini oʻchirish</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-red-700">
                  Haqiqatan oʻchirilsinmi?
                </span>
                <button
                  type="button"
                  onClick={() => onDeletePatient(patient.id)}
                  className="h-8 rounded-md bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700"
                >
                  Ha, oʻchirish
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="h-8 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

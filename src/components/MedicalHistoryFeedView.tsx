import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { DoctorProfile, Patient } from '../types/clinic';
import { formatUzDateTime, normalizeSearchText } from '../utils/search';

interface MedicalHistoryFeedViewProps {
  patients: Patient[];
  doctors: DoctorProfile[];
  onSelectPatient: (patientId: string) => void;
}

export function MedicalHistoryFeedView({
  patients,
  doctors,
  onSelectPatient,
}: MedicalHistoryFeedViewProps) {
  const [query, setQuery] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('Barchasi');

  const allVisits = useMemo(() => {
    const list = patients.flatMap((p) =>
      p.visits.map((v) => ({
        ...v,
        patientId: p.id,
        patientName: p.fullName,
        cardNumber: p.cardNumber,
      }))
    );

    const q = normalizeSearchText(query);
    return list
      .filter((item) => {
        if (doctorFilter !== 'Barchasi' && item.doctorId !== doctorFilter) {
          return false;
        }
        if (!q) return true;
        const haystack = normalizeSearchText(
          `${item.patientName} ${item.cardNumber} ${item.icdCode} ${item.diagnosis} ${item.complaints} ${item.prescriptions
            .map((r) => r.medication)
            .join(' ')}`
        );
        return haystack.includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [patients, query, doctorFilter]);

  return (
    <div className="mx-auto max-w-[1320px] space-y-5 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Klinik qabullar va kasallik tarixi jurnali
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Barcha bemorlar boʻyicha tashxislar, koʻriklar va retseptlar xronologiyasi
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tashxis, XKT-10 kodi, dori nomi yoki bemor ismi boʻyicha qidiring..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <select
          aria-label="Shifokor boʻyicha filtr"
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none"
        >
          <option value="Barchasi">Barcha shifokorlar</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.fullName}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {allVisits.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Mos qabul yozuvlari topilmadi.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Sana · Vaqt</th>
                  <th className="px-4 py-3">Bemor</th>
                  <th className="px-4 py-3">Tashxis (XKT-10)</th>
                  <th className="px-4 py-3">Hayotiy koʻrsatkichlar</th>
                  <th className="px-4 py-3">Shifokor</th>
                  <th className="px-5 py-3 text-right">Karta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {allVisits.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => onSelectPatient(v.patientId)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-3.5 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                      <div>{formatUzDateTime(v.date)}</div>
                      <div className="text-[11px] text-teal-700 font-sans">
                        {v.visitType}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-900">
                        {v.patientName}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {v.cardNumber}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-[300px]">
                      <div className="font-medium text-slate-900">
                        <span className="font-mono text-teal-700 mr-1.5">
                          {v.icdCode}
                        </span>
                        {v.diagnosis}
                      </div>
                      <div className="mt-0.5 truncate text-slate-500">
                        {v.complaints}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                      {v.vitals.systolic}/{v.vitals.diastolic} mmHg · {v.vitals.pulse}/daq · {v.vitals.temperature}°C
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                      {v.doctorName}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 font-medium text-teal-700">
                        <span>Ochish</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

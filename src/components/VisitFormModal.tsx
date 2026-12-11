import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  DoctorProfile,
  MedicalVisit,
  Patient,
  Prescription,
  VisitType,
} from '../types/clinic';
import { COMMON_ICD10_CODES } from '../utils/search';

interface VisitFormModalProps {
  open: boolean;
  patient: Patient | null;
  activeDoctor: DoctorProfile;
  onClose: () => void;
  onSaveVisit: (patientId: string, visit: Omit<MedicalVisit, 'id'>) => void;
}

const VISIT_TYPES: VisitType[] = [
  'Birlamchi koʻrik',
  'Qayta koʻrik',
  'Shoshilinch',
  'Konsultatsiya',
  'Profilaktika',
];

export function VisitFormModal({
  open,
  patient,
  activeDoctor,
  onClose,
  onSaveVisit,
}: VisitFormModalProps) {
  const [date, setDate] = useState('');
  const [visitType, setVisitType] = useState<VisitType>('Birlamchi koʻrik');
  const [complaints, setComplaints] = useState('');
  const [anamnesis, setAnamnesis] = useState('');
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [pulse, setPulse] = useState('72');
  const [temperature, setTemperature] = useState('36.6');
  const [spo2, setSpo2] = useState('98');
  const [weight, setWeight] = useState('70');
  const [icdCode, setIcdCode] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [nextVisitDate, setNextVisitDate] = useState('');
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medFreq, setMedFreq] = useState('');
  const [medDuration, setMedDuration] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const now = new Date();
    const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setDate(localIso);
    setVisitType('Birlamchi koʻrik');
    setComplaints('');
    setAnamnesis('');
    setSystolic('120');
    setDiastolic('80');
    setPulse('74');
    setTemperature('36.6');
    setSpo2('98');
    setWeight('');
    setIcdCode('');
    setDiagnosis('');
    setRecommendations('');
    setNextVisitDate('');
    setPrescriptions([]);
    setMedName('');
    setMedDosage('');
    setMedFreq('');
    setMedDuration('');
    setError('');
  }, [open, patient?.id]);

  if (!open || !patient) return null;

  const handleAddPrescription = () => {
    if (!medName.trim()) return;
    setPrescriptions((prev) => [
      ...prev,
      {
        id: `rx-${Date.now()}-${prev.length}`,
        medication: medName.trim(),
        dosage: medDosage.trim() || '1 dona',
        frequency: medFreq.trim() || 'Kuniga 1 mahal',
        duration: medDuration.trim() || '7 kun',
      },
    ]);
    setMedName('');
    setMedDosage('');
    setMedFreq('');
    setMedDuration('');
  };

  const handleSelectIcd = (code: string) => {
    const found = COMMON_ICD10_CODES.find((c) => c.code === code);
    if (found) {
      setIcdCode(found.code);
      if (!diagnosis.trim()) {
        setDiagnosis(found.label);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaints.trim()) {
      setError('Bemor shikoyatlarini kiriting.');
      return;
    }
    if (!diagnosis.trim()) {
      setError('Klinik tashxisni kiriting.');
      return;
    }

    onSaveVisit(patient.id, {
      date: date || new Date().toISOString().slice(0, 16),
      doctorId: activeDoctor.id,
      doctorName: activeDoctor.fullName,
      doctorSpecialty: activeDoctor.specialty.split('·')[0].trim(),
      visitType,
      complaints: complaints.trim(),
      anamnesis: anamnesis.trim(),
      vitals: {
        systolic: Number(systolic) || 120,
        diastolic: Number(diastolic) || 80,
        pulse: Number(pulse) || 72,
        temperature: Number(temperature) || 36.6,
        spo2: Number(spo2) || 98,
        weight: weight ? Number(weight) : undefined,
      },
      icdCode: icdCode.trim().toUpperCase() || 'Z00.0',
      diagnosis: diagnosis.trim(),
      prescriptions,
      recommendations: recommendations.trim(),
      nextVisitDate: nextVisitDate || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Kasallik tarixiga yangi yozuv qoʻshish"
    >
      <div
        className="my-6 w-full max-w-3xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Kasallik tarixiga qabul yozuvi qoʻshish
            </h2>
            <p className="text-xs text-slate-500">
              {patient.fullName} · <span className="font-mono">{patient.cardNumber}</span> · Shifokor: {activeDoctor.fullName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-6 space-y-5">
          {patient.allergies.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              <span className="font-semibold">Diqqat, allergiya mavjud:</span>{' '}
              {patient.allergies.map((a) => `${a.name} (${a.severity})`).join(', ')}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Qabul sanasi va vaqti
              </label>
              <input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Koʻrik turi
              </label>
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value as VisitType)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              >
                {VISIT_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Bemor shikoyatlari *
              </label>
              <textarea
                rows={2}
                required
                value={complaints}
                onChange={(e) => setComplaints(e.target.value)}
                placeholder="Bemorning asosiy shikoyatlari va davomiyligi..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Kasallik anamnezi va obʼektiv koʻrik
              </label>
              <textarea
                rows={2}
                value={anamnesis}
                onChange={(e) => setAnamnesis(e.target.value)}
                placeholder="Kasallik rivojlanishi, koʻrik natijalari..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
          </div>

          {/* Vitals Grid */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-xs font-semibold text-slate-800 mb-3">
              Hayotiy koʻrsatkichlar (Vital belgilar)
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Sistolik (mmHg)
                </label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Diastolik (mmHg)
                </label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Puls (/daq)
                </label>
                <input
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Harorat (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  SpO2 (%)
                </label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Vazn (kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="—"
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Diagnosis & ICD-10 */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-xs font-semibold text-slate-800">
                Tashxis va XKT-10 (ICD-10) kodi
              </h3>
              <select
                value=""
                onChange={(e) => handleSelectIcd(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Tez tanlash: XKT-10 maʼlumotnomasi...</option>
                {COMMON_ICD10_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  XKT-10 kodi
                </label>
                <input
                  type="text"
                  value={icdCode}
                  onChange={(e) => setIcdCode(e.target.value)}
                  placeholder="I10"
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm uppercase focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Klinik tashxis *
                </label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Yakuniy yoki dastlabki tashxis..."
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                />
              </div>
            </div>
          </div>

          {/* Prescriptions */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-800">
              Tayinlangan dori vositalari (Retsept)
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Dori nomi"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs sm:col-span-4 focus:border-teal-600 focus:outline-none"
              />
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="Doza (500 mg)"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs sm:col-span-2 focus:border-teal-600 focus:outline-none"
              />
              <input
                type="text"
                value={medFreq}
                onChange={(e) => setMedFreq(e.target.value)}
                placeholder="Qabul tartibi"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs sm:col-span-3 focus:border-teal-600 focus:outline-none"
              />
              <input
                type="text"
                value={medDuration}
                onChange={(e) => setMedDuration(e.target.value)}
                placeholder="Muddat (10 kun)"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs sm:col-span-2 focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddPrescription}
                aria-label="Dori qoʻshish"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:col-span-1"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {prescriptions.length > 0 && (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {prescriptions.map((rx) => (
                  <li
                    key={rx.id}
                    className="flex items-center justify-between px-3 py-2 text-xs"
                  >
                    <div className="text-slate-800">
                      <span className="font-medium">{rx.medication}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="font-mono">{rx.dosage}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span>{rx.frequency}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="text-slate-500">{rx.duration}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPrescriptions((prev) =>
                          prev.filter((item) => item.id !== rx.id)
                        )
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Shifokor tavsiyalari
              </label>
              <input
                type="text"
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                placeholder="Parhez, rejim, qoʻshimcha tahlillar..."
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Keyingi koʻrik sanasi
              </label>
              <input
                type="date"
                value={nextVisitDate}
                onChange={(e) => setNextVisitDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="h-10 rounded-lg bg-teal-700 px-5 text-sm font-medium text-white hover:bg-teal-800"
            >
              Yozuvni saqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

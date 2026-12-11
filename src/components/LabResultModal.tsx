import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { LabCategory, LabResult, LabStatus } from '../types/clinic';

interface LabResultModalProps {
  open: boolean;
  patientName: string;
  onClose: () => void;
  onSaveLab: (lab: Omit<LabResult, 'id'>) => void;
}

const CATEGORIES: LabCategory[] = [
  'Umumiy qon tahlili',
  'Biokimyo',
  'UTT',
  'EKG',
  'Rentgen',
  'Peshob tahlili',
];

export function LabResultModal({
  open,
  patientName,
  onClose,
  onSaveLab,
}: LabResultModalProps) {
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<LabCategory>('Umumiy qon tahlili');
  const [title, setTitle] = useState('');
  const [resultValue, setResultValue] = useState('');
  const [referenceRange, setReferenceRange] = useState('');
  const [status, setStatus] = useState<LabStatus>('Meʼyorida');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setDate(new Date().toISOString().slice(0, 10));
    setCategory('Umumiy qon tahlili');
    setTitle('');
    setResultValue('');
    setReferenceRange('');
    setStatus('Meʼyorida');
    setNotes('');
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !resultValue.trim()) return;
    onSaveLab({
      date: date || new Date().toISOString().slice(0, 10),
      category,
      title: title.trim(),
      resultValue: resultValue.trim(),
      referenceRange: referenceRange.trim() || '—',
      status,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tahlil natijasini qoʻshish"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Laboratoriya / Diagnostika natijasi
            </h2>
            <p className="text-xs text-slate-500">{patientName}</p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Sana
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Tekshiruv turi
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as LabCategory)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Koʻrsatkich yoki tekshiruv nomi *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: Gemoglobin (HGB) yoki Qorin boʻshligʻi UTT"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Natija qiymati *
              </label>
              <input
                type="text"
                required
                value={resultValue}
                onChange={(e) => setResultValue(e.target.value)}
                placeholder="132 g/L"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Meʼyoriy oraliq
              </label>
              <input
                type="text"
                value={referenceRange}
                onChange={(e) => setReferenceRange(e.target.value)}
                placeholder="120–150 g/L"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Baholash holati
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LabStatus)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="Meʼyorida">Meʼyorida</option>
                <option value="Chetlanish">Chetlanish</option>
                <option value="Xavfli">Xavfli</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Shifokor izohi
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Qoʻshimcha klinik xulosa..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-teal-600 focus:outline-none"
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
              Saqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

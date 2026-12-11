import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Patient } from '../types/clinic';
import { calculateAge, searchPatientsFast } from '../utils/search';
import { StatusLabel } from './DashboardView';

interface GlobalSearchModalProps {
  open: boolean;
  patients: Patient[];
  onClose: () => void;
  onSelectPatient: (patientId: string) => void;
}

export function GlobalSearchModal({
  open,
  patients,
  onClose,
  onSelectPatient,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    return searchPatientsFast(patients, query).slice(0, 8);
  }, [patients, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev + 1) % results.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      onSelectPatient(results[selectedIndex].patient.id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-16 sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tezkor qidiruv oynasi"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-5 w-5 text-teal-700 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bemor ismi, JSHSHIR, karta raqami, telefon, tashxis yoki dori nomi..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              "{query}" boʻyicha mos bemor yoki kasallik tarixi topilmadi.
            </div>
          ) : (
            results.map(({ patient, matchReason }, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={patient.id}
                  type="button"
                  onClick={() => {
                    onSelectPatient(patient.id);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors ${
                    active ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-slate-900 truncate">
                        {patient.fullName}
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {patient.cardNumber}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className="tabular-nums">
                        {calculateAge(patient.birthDate)} yosh
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{patient.jshshir}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{patient.phone}</span>
                      {matchReason && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-teal-700">
                            {matchReason}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <StatusLabel status={patient.status} />
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500">
          <span>↑↓ bilan tanlash · Enter bilan ochish · Esc bilan yopish</span>
          <span className="tabular-nums">{results.length} natija</span>
        </div>
      </div>
    </div>
  );
}

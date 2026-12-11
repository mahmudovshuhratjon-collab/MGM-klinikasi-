import { useRef, useState } from 'react';
import {
  Download,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { AuditLogEntry, ClinicState, DoctorProfile } from '../types/clinic';
import { formatUzDateTime } from '../utils/search';

interface SecurityBackupViewProps {
  state: ClinicState;
  onUpdatePin: (newPin: string) => void;
  onAddDoctor: (doctor: Omit<DoctorProfile, 'id'>) => void;
  onImportState: (imported: ClinicState) => void;
  onResetSampleData: () => void;
  onLockNow: () => void;
  onExportJsonAudit: () => void;
}

export function SecurityBackupView({
  state,
  onUpdatePin,
  onAddDoctor,
  onImportState,
  onResetSampleData,
  onLockNow,
  onExportJsonAudit,
}: SecurityBackupViewProps) {
  const [pinInput, setPinInput] = useState(state.pinCode);
  const [pinSavedMsg, setPinSavedMsg] = useState('');
  const [docName, setDocName] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('');
  const [docRoom, setDocRoom] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.replace(/\D/g, '');
    if (cleaned.length !== 4) {
      setPinSavedMsg('PIN-kod aniq 4 ta raqamdan iborat boʻlishi kerak.');
      return;
    }
    onUpdatePin(cleaned);
    setPinSavedMsg('Terminal PIN-kodi muvaffaqiyatli yangilandi.');
    setTimeout(() => setPinSavedMsg(''), 3000);
  };

  const handleCreateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docSpecialty.trim()) return;
    onAddDoctor({
      fullName: docName.trim(),
      specialty: docSpecialty.trim(),
      room: docRoom.trim() || '101-xona',
    });
    setDocName('');
    setDocSpecialty('');
    setDocRoom('');
  };

  const handleExportBackup = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medkarta-zaxira-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onExportJsonAudit();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportSuccess('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ClinicState;
        if (
          !parsed ||
          !Array.isArray(parsed.patients) ||
          !Array.isArray(parsed.doctors)
        ) {
          setImportError('Fayl formati MGM MedKarta zaxira nusxasiga mos emas.');
          return;
        }
        onImportState(parsed);
        setImportSuccess(
          `${parsed.patients.length} nafar bemor maʼlumotlari muvaffaqiyatli tiklandi.`
        );
      } catch {
        setImportError('JSON faylni oʻqishda xatolik yuz berdi.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Xavfsizlik, shifokorlar va zaxira nusxa
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Bemor maʼlumotlari maxfiyligini himoyalash, terminal qulfi va audit jurnali
          </p>
        </div>

        <button
          type="button"
          onClick={onLockNow}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Lock className="h-4 w-4" />
          <span>Terminalni hozir qulflash</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* PIN Lock Settings */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-4 w-4 text-teal-700" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Shifokor ish stoli PIN-qulfi
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Ish joyidan uzoqlashganda bemorlarning shaxsiy tibbiy kartalarini begona koʻzlardan himoyalash uchun terminalni 4 xonali PIN-kod bilan qulflang.
          </p>

          <form onSubmit={handleSavePin} className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="clinic-pin-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                4 xonali PIN-kod
              </label>
              <input
                id="clinic-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                className="h-10 w-36 rounded-lg border border-slate-200 px-3 font-mono text-sm tracking-widest focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
            <button
              type="submit"
              className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
            >
              PIN-kodni saqlash
            </button>
          </form>
          {pinSavedMsg && (
            <p className="text-xs font-medium text-teal-700">{pinSavedMsg}</p>
          )}
        </section>

        {/* Data Backup & Restore */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Maʼlumotlar bazasi zaxira nusxasi
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Barcha bemor kartalari va kasallik tarixi ushbu qurilma xotirasida saqlanadi. Xavfsizlik uchun muntazam ravishda shifrlanadigan JSON zaxira faylini yuklab oling.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-teal-700" />
              <span>JSON zaxira yuklab olish</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-4 w-4 text-slate-500" />
              <span>Zaxiradan tiklash</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-600 hover:text-red-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Namuna bazani tiklash</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmReset(false);
                  }}
                  className="h-9 rounded-md bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700"
                >
                  Tasdiqlash
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="h-9 rounded-md border border-slate-200 px-3 text-xs text-slate-600"
                >
                  Bekor
                </button>
              </div>
            )}
          </div>

          {importError && (
            <p className="text-xs font-medium text-red-600">{importError}</p>
          )}
          {importSuccess && (
            <p className="text-xs font-medium text-emerald-700">{importSuccess}</p>
          )}
        </section>
      </div>

      {/* Doctors Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Klinika shifokorlari
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {state.doctors.map((doc) => (
            <div
              key={doc.id}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="font-medium text-sm text-slate-900">
                {doc.fullName}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {doc.specialty} · {doc.room}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateDoctor}
          className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
            placeholder="Dr. Ism Familiya"
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
          />
          <input
            type="text"
            required
            value={docSpecialty}
            onChange={(e) => setDocSpecialty(e.target.value)}
            placeholder="Mutaxassisligi (masalan: Pediatr)"
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
          />
          <input
            type="text"
            value={docRoom}
            onChange={(e) => setDocRoom(e.target.value)}
            placeholder="Xona (305-xona)"
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4 text-teal-700" />
            <span>Shifokor qoʻshish</span>
          </button>
        </form>
      </section>

      {/* Real Audit Log Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Xavfsizlik va harakatlar jurnali (Audit Log)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 font-medium text-slate-500">
                <th className="px-6 py-3">Vaqt</th>
                <th className="px-4 py-3">Shifokor</th>
                <th className="px-4 py-3">Harakat</th>
                <th className="px-6 py-3">Obyekt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.auditLogs.slice(0, 25).map((log: AuditLogEntry) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                    {formatUzDateTime(log.timestamp)}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                    {log.doctorName}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{log.action}</td>
                  <td className="px-6 py-3 font-mono text-slate-600">
                    {log.target}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

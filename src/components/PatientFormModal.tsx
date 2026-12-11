import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  AllergyItem,
  AllergySeverity,
  BloodType,
  Gender,
  Patient,
  PatientStatus,
} from '../types/clinic';

interface PatientFormModalProps {
  open: boolean;
  editingPatient: Patient | null;
  nextCardNumber: string;
  onClose: () => void;
  onSave: (data: Omit<Patient, 'id' | 'registeredAt' | 'updatedAt' | 'visits' | 'labResults'>, existingId?: string) => void;
}

const BLOOD_TYPES: BloodType[] = [
  'I (O)+',
  'I (O)-',
  'II (A)+',
  'II (A)-',
  'III (B)+',
  'III (B)-',
  'IV (AB)+',
  'IV (AB)-',
  'Nomaʼlum',
];

const STATUS_OPTIONS: PatientStatus[] = [
  'Faol kuzatuvda',
  'Barqaror',
  'Shoshilinch',
  'Arxiv',
];

export function PatientFormModal({
  open,
  editingPatient,
  nextCardNumber,
  onClose,
  onSave,
}: PatientFormModalProps) {
  const [cardNumber, setCardNumber] = useState(nextCardNumber);
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender>('Erkak');
  const [jshshir, setJshshir] = useState('');
  const [passport, setPassport] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [address, setAddress] = useState('');
  const [bloodType, setBloodType] = useState<BloodType>('I (O)+');
  const [status, setStatus] = useState<PatientStatus>('Faol kuzatuvda');
  const [allergies, setAllergies] = useState<AllergyItem[]>([]);
  const [newAllergyName, setNewAllergyName] = useState('');
  const [newAllergySeverity, setNewAllergySeverity] =
    useState<AllergySeverity>('Oʻrta');
  const [chronicText, setChronicText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingPatient) {
      setCardNumber(editingPatient.cardNumber);
      setFullName(editingPatient.fullName);
      setBirthDate(editingPatient.birthDate);
      setGender(editingPatient.gender);
      setJshshir(editingPatient.jshshir);
      setPassport(editingPatient.passport);
      setPhone(editingPatient.phone);
      setEmergencyContact(editingPatient.emergencyContact);
      setAddress(editingPatient.address);
      setBloodType(editingPatient.bloodType);
      setStatus(editingPatient.status);
      setAllergies(editingPatient.allergies);
      setChronicText(editingPatient.chronicConditions.join(', '));
    } else {
      setCardNumber(nextCardNumber);
      setFullName('');
      setBirthDate('');
      setGender('Erkak');
      setJshshir('');
      setPassport('');
      setPhone('+998 ');
      setEmergencyContact('');
      setAddress('');
      setBloodType('I (O)+');
      setStatus('Faol kuzatuvda');
      setAllergies([]);
      setChronicText('');
    }
    setNewAllergyName('');
    setNewAllergySeverity('Oʻrta');
  }, [open, editingPatient, nextCardNumber]);

  if (!open) return null;

  const handleAddAllergy = () => {
    const trimmed = newAllergyName.trim();
    if (!trimmed) return;
    setAllergies((prev) => [...prev, { name: trimmed, severity: newAllergySeverity }]);
    setNewAllergyName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanJshshir = jshshir.replace(/\D/g, '');
    const cleanPhone = phone.trim();

    if (cleanName.length < 3) {
      setError('Bemor F.I.Sh kamida 3 ta belgidan iborat boʻlishi kerak.');
      return;
    }
    if (!birthDate) {
      setError('Tugʻilgan sanani kiriting.');
      return;
    }
    if (cleanJshshir.length !== 14) {
      setError('JSHSHIR aniq 14 ta raqamdan iborat boʻlishi shart.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      setError('Toʻgʻri telefon raqamini kiriting.');
      return;
    }

    const chronicConditions = chronicText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave(
      {
        cardNumber: cardNumber.trim() || nextCardNumber,
        fullName: cleanName,
        birthDate,
        gender,
        jshshir: cleanJshshir,
        passport: passport.trim().toUpperCase(),
        phone: cleanPhone,
        emergencyContact: emergencyContact.trim(),
        address: address.trim(),
        bloodType,
        allergies,
        chronicConditions,
        status,
      },
      editingPatient?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editingPatient ? 'Bemor maʼlumotlarini tahrirlash' : 'Yangi bemorni roʻyxatga olish'}
    >
      <div
        className="my-8 w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {editingPatient
                ? 'Bemor kartasini tahrirlash'
                : 'Yangi bemorni roʻyxatga olish'}
            </h2>
            <p className="text-xs text-slate-500">
              Karta raqami: <span className="font-mono font-medium">{cardNumber}</span>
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

        <form onSubmit={handleSubmit} className="max-h-[78vh] overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                F.I.Sh (Toʻliq ism-sharif) *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Karimov Alisher Rustamovich"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Tugʻilgan sana *
              </label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Jinsi *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              >
                <option value="Erkak">Erkak</option>
                <option value="Ayol">Ayol</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                JSHSHIR (14 raqam) *
              </label>
              <input
                type="text"
                required
                maxLength={14}
                value={jshshir}
                onChange={(e) => setJshshir(e.target.value.replace(/\D/g, ''))}
                placeholder="31404780240018"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Pasport / ID-karta
              </label>
              <input
                type="text"
                value={passport}
                onChange={(e) => setPassport(e.target.value)}
                placeholder="AD 4189201"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Telefon raqami *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Favqulodda aloqa (Qarindoshi)
              </label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Ismi · +998 90 ..."
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Yashash manzili
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shahar, tuman, koʻcha va uy raqami"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Qon guruhi
              </label>
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value as BloodType)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              >
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Klinik holati
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PatientStatus)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Surunkali kasalliklar (vergul bilan ajrating)
              </label>
              <input
                type="text"
                value={chronicText}
                onChange={(e) => setChronicText(e.target.value)}
                placeholder="Masalan: Arterial gipertenziya, Qandli diabet 2-tur"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>

            {/* Allergies Builder */}
            <div className="sm:col-span-2 border-t border-slate-200 pt-4">
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Allergik reaksiyalar (Dori yoki moddalar)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={newAllergyName}
                  onChange={(e) => setNewAllergyName(e.target.value)}
                  placeholder="Allergen nomi (masalan: Penitsillin)"
                  className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                />
                <select
                  value={newAllergySeverity}
                  onChange={(e) =>
                    setNewAllergySeverity(e.target.value as AllergySeverity)
                  }
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                >
                  <option value="Yuqori">Yuqori xavf</option>
                  <option value="Oʻrta">Oʻrta</option>
                  <option value="Past">Past</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddAllergy}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Qoʻshish</span>
                </button>
              </div>

              {allergies.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {allergies.map((al, idx) => (
                    <li
                      key={`${al.name}-${idx}`}
                      className="flex items-center justify-between px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-medium text-slate-900">
                          {al.name}
                        </span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span
                          className={
                            al.severity === 'Yuqori'
                              ? 'font-medium text-red-600'
                              : 'text-amber-700'
                          }
                        >
                          {al.severity}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setAllergies((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Oʻchirish"
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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
              {editingPatient ? 'Saqlash' : 'Roʻyxatga olish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

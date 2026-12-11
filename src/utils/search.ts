import { Patient } from '../types/clinic';

export interface IcdReference {
  code: string;
  label: string;
}

export const COMMON_ICD10_CODES: IcdReference[] = [
  { code: 'I10', label: 'Essensial (birlamchi) gipertenziya' },
  { code: 'J06.9', label: 'Oʻtkir respirator virusli infeksiya (OʻRVI)' },
  { code: 'E11.9', label: 'Qandli diabet 2-tur, asoratlarsiz' },
  { code: 'K29.5', label: 'Surunkali gastrit' },
  { code: 'D50.9', label: 'Temir tanqisligi anemiyasi' },
  { code: 'M42.1', label: 'Umurtqa pogʻonasi osteoxondrozi' },
  { code: 'J20.9', label: 'Oʻtkir bronxit' },
  { code: 'N39.0', label: 'Siydik yoʻllari infeksiyasi' },
  { code: 'G43.9', label: 'Migren' },
  { code: 'K80.2', label: 'Oʻt-tosh kasalligi' },
];

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
};

export function normalizeSearchText(input: string): string {
  const lower = input.toLowerCase().trim();
  let mapped = '';
  for (const ch of lower) {
    mapped += CYRILLIC_TO_LATIN[ch] ?? ch;
  }
  return mapped
    .replace(/[ʻʼ'`´’‘]/g, '')
    .replace(/\s+/g, ' ');
}

export interface SearchMatchResult {
  patient: Patient;
  matchReason: string;
  score: number;
}

export function searchPatientsFast(
  patients: Patient[],
  rawQuery: string
): SearchMatchResult[] {
  const q = normalizeSearchText(rawQuery);
  const digitsOnly = rawQuery.replace(/\D/g, '');
  if (!q) {
    return patients.map((patient) => ({
      patient,
      matchReason: '',
      score: 0,
    }));
  }

  const tokens = q.split(' ').filter(Boolean);
  const results: SearchMatchResult[] = [];

  for (const patient of patients) {
    const nameNorm = normalizeSearchText(patient.fullName);
    const cardNorm = normalizeSearchText(patient.cardNumber);
    const phoneDigits = patient.phone.replace(/\D/g, '');
    const jshshir = patient.jshshir;
    const passportNorm = normalizeSearchText(patient.passport);
    const addressNorm = normalizeSearchText(patient.address);

    let score = 0;
    let reason = '';

    if (cardNorm === q || (digitsOnly.length >= 4 && jshshir === digitsOnly)) {
      score = 100;
      reason = cardNorm === q ? `Karta: ${patient.cardNumber}` : `JSHSHIR: ${patient.jshshir}`;
    } else if (nameNorm.startsWith(q)) {
      score = 90;
      reason = 'F.I.Sh boʻyicha moslik';
    } else if (tokens.every((t) => nameNorm.includes(t))) {
      score = 80;
      reason = 'F.I.Sh boʻyicha moslik';
    } else if (cardNorm.includes(q)) {
      score = 75;
      reason = `Karta raqami: ${patient.cardNumber}`;
    } else if (digitsOnly.length >= 3 && jshshir.includes(digitsOnly)) {
      score = 72;
      reason = `JSHSHIR: ${patient.jshshir}`;
    } else if (digitsOnly.length >= 3 && phoneDigits.includes(digitsOnly)) {
      score = 70;
      reason = `Telefon: ${patient.phone}`;
    } else if (passportNorm.includes(q)) {
      score = 65;
      reason = `Pasport: ${patient.passport}`;
    } else {
      // Search inside allergies, chronic conditions, diagnoses, ICD-10, and prescriptions
      const matchedAllergy = patient.allergies.find((a) =>
        normalizeSearchText(a.name).includes(q)
      );
      const matchedChronic = patient.chronicConditions.find((c) =>
        normalizeSearchText(c).includes(q)
      );
      const matchedVisit = patient.visits.find(
        (v) =>
          normalizeSearchText(v.diagnosis).includes(q) ||
          normalizeSearchText(v.icdCode).includes(q) ||
          normalizeSearchText(v.complaints).includes(q) ||
          v.prescriptions.some((p) => normalizeSearchText(p.medication).includes(q))
      );

      if (matchedVisit) {
        score = 60;
        reason = `Tashxis/Dori: ${matchedVisit.icdCode} · ${matchedVisit.diagnosis}`;
      } else if (matchedAllergy) {
        score = 55;
        reason = `Allergiya: ${matchedAllergy.name}`;
      } else if (matchedChronic) {
        score = 52;
        reason = `Surunkali holat: ${matchedChronic}`;
      } else if (addressNorm.includes(q)) {
        score = 40;
        reason = `Manzil: ${patient.address}`;
      }
    }

    if (score > 0) {
      results.push({ patient, matchReason: reason, score });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export function calculateAge(birthDate: string): number {
  if (!birthDate) return 0;
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function formatUzDate(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

export function formatUzDateTime(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} · ${hh}:${mm}`;
}

export function generateNextCardNumber(patients: Patient[]): string {
  const year = new Date().getFullYear();
  let maxSeq = 0;
  for (const p of patients) {
    const parts = p.cardNumber.split('-');
    const last = Number.parseInt(parts[parts.length - 1] ?? '0', 10);
    if (!Number.isNaN(last) && last > maxSeq) {
      maxSeq = last;
    }
  }
  return `MK-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
}

export function exportPatientsToCsv(patients: Patient[]): string {
  const headers = [
    'Karta raqami',
    'F.I.Sh',
    'Tugilgan sana',
    'Jinsi',
    'JSHSHIR',
    'Telefon',
    'Qon guruhi',
    'Holati',
    'Oxirgi tashxis',
    'Tashriflar soni',
  ];
  const escape = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = patients.map((p) => {
    const latestVisit = [...p.visits].sort((a, b) => b.date.localeCompare(a.date))[0];
    return [
      p.cardNumber,
      p.fullName,
      p.birthDate,
      p.gender,
      p.jshshir,
      p.phone,
      p.bloodType,
      p.status,
      latestVisit ? `${latestVisit.icdCode} ${latestVisit.diagnosis}` : 'Yozuv yoq',
      String(p.visits.length),
    ]
      .map(escape)
      .join(',');
  });
  return [headers.map(escape).join(','), ...rows].join('\n');
}

export type Gender = 'Erkak' | 'Ayol';

export type BloodType =
  | 'I (O)+'
  | 'I (O)-'
  | 'II (A)+'
  | 'II (A)-'
  | 'III (B)+'
  | 'III (B)-'
  | 'IV (AB)+'
  | 'IV (AB)-'
  | 'Nomaʼlum';

export type PatientStatus =
  | 'Faol kuzatuvda'
  | 'Barqaror'
  | 'Shoshilinch'
  | 'Arxiv';

export type AllergySeverity = 'Yuqori' | 'Oʻrta' | 'Past';

export interface AllergyItem {
  name: string;
  severity: AllergySeverity;
}

export interface VitalSigns {
  systolic: number;
  diastolic: number;
  pulse: number;
  temperature: number;
  spo2: number;
  weight?: number;
}

export interface Prescription {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export type VisitType =
  | 'Birlamchi koʻrik'
  | 'Qayta koʻrik'
  | 'Shoshilinch'
  | 'Konsultatsiya'
  | 'Profilaktika';

export interface MedicalVisit {
  id: string;
  date: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  visitType: VisitType;
  complaints: string;
  anamnesis: string;
  vitals: VitalSigns;
  icdCode: string;
  diagnosis: string;
  prescriptions: Prescription[];
  recommendations: string;
  nextVisitDate?: string;
}

export type LabCategory =
  | 'Umumiy qon tahlili'
  | 'Biokimyo'
  | 'UTT'
  | 'EKG'
  | 'Rentgen'
  | 'Peshob tahlili';

export type LabStatus = 'Meʼyorida' | 'Chetlanish' | 'Xavfli';

export interface LabResult {
  id: string;
  date: string;
  category: LabCategory;
  title: string;
  resultValue: string;
  referenceRange: string;
  status: LabStatus;
  notes: string;
}

export interface Patient {
  id: string;
  cardNumber: string;
  fullName: string;
  birthDate: string;
  gender: Gender;
  jshshir: string;
  passport: string;
  phone: string;
  emergencyContact: string;
  address: string;
  bloodType: BloodType;
  allergies: AllergyItem[];
  chronicConditions: string[];
  status: PatientStatus;
  registeredAt: string;
  updatedAt: string;
  visits: MedicalVisit[];
  labResults: LabResult[];
}

export interface DoctorProfile {
  id: string;
  fullName: string;
  specialty: string;
  room: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  doctorName: string;
  action: string;
  target: string;
}

export interface ClinicState {
  patients: Patient[];
  doctors: DoctorProfile[];
  activeDoctorId: string;
  auditLogs: AuditLogEntry[];
  pinCode: string;
}

export type ActiveNavTab =
  | 'dashboard'
  | 'patients'
  | 'search'
  | 'history'
  | 'security';

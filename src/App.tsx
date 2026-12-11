import { useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LabResultModal } from './components/LabResultModal';
import { LockScreenOverlay } from './components/LockScreenOverlay';
import { MedicalHistoryFeedView } from './components/MedicalHistoryFeedView';
import { PatientDetailView } from './components/PatientDetailView';
import { PatientFormModal } from './components/PatientFormModal';
import { PatientsTableView } from './components/PatientsTableView';
import { SecurityBackupView } from './components/SecurityBackupView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { VisitFormModal } from './components/VisitFormModal';
import { INITIAL_CLINIC_STATE } from './data/seedData';
import {
  ActiveNavTab,
  ClinicState,
  DoctorProfile,
  LabResult,
  MedicalVisit,
  Patient,
} from './types/clinic';
import { generateNextCardNumber } from './utils/search';

const STORAGE_KEY = 'medkarta_clinic_v1';

function loadInitialState(): ClinicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClinicState;
      if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.doctors)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return INITIAL_CLINIC_STATE;
}

export default function App() {
  const [state, setState] = useState<ClinicState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  const [visitModalPatientId, setVisitModalPatientId] = useState<string | null>(null);
  const [labModalPatientId, setLabModalPatientId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!isLocked) setGlobalSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLocked]);

  const activeDoctor = useMemo(() => {
    return (
      state.doctors.find((d) => d.id === state.activeDoctorId) ??
      state.doctors[0]
    );
  }, [state.doctors, state.activeDoctorId]);

  const selectedPatient = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find((p) => p.id === selectedPatientId) ?? null;
  }, [state.patients, selectedPatientId]);

  const visitModalPatient = useMemo(() => {
    if (!visitModalPatientId) return null;
    return state.patients.find((p) => p.id === visitModalPatientId) ?? null;
  }, [state.patients, visitModalPatientId]);

  const labModalPatient = useMemo(() => {
    if (!labModalPatientId) return null;
    return state.patients.find((p) => p.id === labModalPatientId) ?? null;
  }, [state.patients, labModalPatientId]);

  const appendAudit = (
    prev: ClinicState,
    action: string,
    target: string
  ): ClinicState['auditLogs'] => [
    {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 19),
      doctorName: activeDoctor.fullName,
      action,
      target,
    },
    ...prev.auditLogs,
  ];

  const handleSavePatient = (
    data: Omit<Patient, 'id' | 'registeredAt' | 'updatedAt' | 'visits' | 'labResults'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString().slice(0, 19);
    if (existingId) {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === existingId ? { ...p, ...data, updatedAt: now } : p
        ),
        auditLogs: appendAudit(
          prev,
          'Bemor maʼlumotlari tahrirlandi',
          `${data.fullName} · ${data.cardNumber}`
        ),
      }));
    } else {
      const newId = `pat-${Date.now()}`;
      const created: Patient = {
        ...data,
        id: newId,
        registeredAt: now,
        updatedAt: now,
        visits: [],
        labResults: [],
      };
      setState((prev) => ({
        ...prev,
        patients: [created, ...prev.patients],
        auditLogs: appendAudit(
          prev,
          'Yangi bemor roʻyxatga olindi',
          `${created.fullName} · ${created.cardNumber}`
        ),
      }));
      setSelectedPatientId(newId);
    }
  };

  const handleSaveVisit = (
    patientId: string,
    visitData: Omit<MedicalVisit, 'id'>
  ) => {
    const now = new Date().toISOString().slice(0, 19);
    const newVisit: MedicalVisit = {
      ...visitData,
      id: `vis-${Date.now()}`,
    };
    setState((prev) => {
      const patient = prev.patients.find((p) => p.id === patientId);
      return {
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId
            ? {
                ...p,
                updatedAt: now,
                visits: [newVisit, ...p.visits],
              }
            : p
        ),
        auditLogs: appendAudit(
          prev,
          'Kasallik tarixiga qabul qoʻshildi',
          `${patient?.fullName ?? patientId} · ${newVisit.icdCode}`
        ),
      };
    });
  };

  const handleSaveLab = (labData: Omit<LabResult, 'id'>) => {
    if (!labModalPatientId) return;
    const now = new Date().toISOString().slice(0, 19);
    const newLab: LabResult = {
      ...labData,
      id: `lab-${Date.now()}`,
    };
    setState((prev) => {
      const patient = prev.patients.find((p) => p.id === labModalPatientId);
      return {
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === labModalPatientId
            ? {
                ...p,
                updatedAt: now,
                labResults: [newLab, ...p.labResults],
              }
            : p
        ),
        auditLogs: appendAudit(
          prev,
          'Tahlil natijasi qoʻshildi',
          `${patient?.fullName ?? labModalPatientId} · ${newLab.title}`
        ),
      };
    });
  };

  const handleDeletePatient = (patientId: string) => {
    setState((prev) => {
      const patient = prev.patients.find((p) => p.id === patientId);
      return {
        ...prev,
        patients: prev.patients.filter((p) => p.id !== patientId),
        auditLogs: appendAudit(
          prev,
          'Bemor kartasi oʻchirildi',
          `${patient?.fullName ?? patientId} · ${patient?.cardNumber ?? ''}`
        ),
      };
    });
    setSelectedPatientId(null);
  };

  const handleSelectTab = (tab: ActiveNavTab) => {
    setActiveTab(tab);
    setSelectedPatientId(null);
  };

  const breadcrumbs = useMemo(() => {
    const tabLabels: Record<ActiveNavTab, string> = {
      dashboard: 'Bosh sahifa',
      patients: 'Bemorlar bazasi',
      search: 'Tezkor qidiruv',
      history: 'Kasallik tarixi',
      security: 'Xavfsizlik va zaxira',
    };
    if (selectedPatient) {
      return ['MGM MedKarta', 'Bemorlar', selectedPatient.fullName];
    }
    return ['MGM MedKarta', tabLabels[activeTab]];
  }, [activeTab, selectedPatient]);

  const nextCardNumber = useMemo(
    () => generateNextCardNumber(state.patients),
    [state.patients]
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        doctors={state.doctors}
        activeDoctorId={state.activeDoctorId}
        onChangeDoctor={(doctorId) =>
          setState((prev) => ({ ...prev, activeDoctorId: doctorId }))
        }
        onLockScreen={() => setIsLocked(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          breadcrumbs={breadcrumbs}
          onOpenSearch={() => setGlobalSearchOpen(true)}
          onNewPatient={() => {
            setEditingPatient(null);
            setPatientModalOpen(true);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1">
          {selectedPatient ? (
            <PatientDetailView
              patient={selectedPatient}
              onBack={() => setSelectedPatientId(null)}
              onEditPatient={() => {
                setEditingPatient(selectedPatient);
                setPatientModalOpen(true);
              }}
              onAddVisit={() => setVisitModalPatientId(selectedPatient.id)}
              onAddLabResult={() => setLabModalPatientId(selectedPatient.id)}
              onDeletePatient={handleDeletePatient}
            />
          ) : activeTab === 'dashboard' ? (
            <DashboardView
              patients={state.patients}
              activeDoctor={activeDoctor}
              onSelectPatient={(id) => setSelectedPatientId(id)}
              onNewPatient={() => {
                setEditingPatient(null);
                setPatientModalOpen(true);
              }}
              onAddVisitForPatient={(id) => setVisitModalPatientId(id)}
              onGoToPatients={() => setActiveTab('patients')}
            />
          ) : activeTab === 'patients' || activeTab === 'search' ? (
            <PatientsTableView
              patients={state.patients}
              focusSearch={activeTab === 'search'}
              onSelectPatient={(id) => setSelectedPatientId(id)}
              onNewPatient={() => {
                setEditingPatient(null);
                setPatientModalOpen(true);
              }}
              onAddVisitForPatient={(id) => setVisitModalPatientId(id)}
              onExportAudit={() =>
                setState((prev) => ({
                  ...prev,
                  auditLogs: appendAudit(
                    prev,
                    'Bemorlar reyestri CSV eksport qilindi',
                    `${prev.patients.length} nafar bemor`
                  ),
                }))
              }
            />
          ) : activeTab === 'history' ? (
            <MedicalHistoryFeedView
              patients={state.patients}
              doctors={state.doctors}
              onSelectPatient={(id) => setSelectedPatientId(id)}
            />
          ) : (
            <SecurityBackupView
              state={state}
              onUpdatePin={(newPin) =>
                setState((prev) => ({
                  ...prev,
                  pinCode: newPin,
                  auditLogs: appendAudit(prev, 'Terminal PIN-kodi yangilandi', 'Xavfsizlik'),
                }))
              }
              onAddDoctor={(doc) =>
                setState((prev) => ({
                  ...prev,
                  doctors: [
                    ...prev.doctors,
                    { ...doc, id: `doc-${Date.now()}` },
                  ],
                  auditLogs: appendAudit(prev, 'Yangi shifokor qoʻshildi', doc.fullName),
                }))
              }
              onImportState={(imported) => {
                setState({
                  ...imported,
                  auditLogs: [
                    {
                      id: `log-${Date.now()}`,
                      timestamp: new Date().toISOString().slice(0, 19),
                      doctorName: activeDoctor.fullName,
                      action: 'Zaxira nusxadan maʼlumotlar tiklandi',
                      target: `${imported.patients.length} nafar bemor`,
                    },
                    ...(imported.auditLogs ?? []),
                  ],
                });
              }}
              onResetSampleData={() => setState(INITIAL_CLINIC_STATE)}
              onLockNow={() => setIsLocked(true)}
              onExportJsonAudit={() =>
                setState((prev) => ({
                  ...prev,
                  auditLogs: appendAudit(
                    prev,
                    'Toʻliq JSON zaxira nusxa yuklab olindi',
                    `${prev.patients.length} nafar bemor`
                  ),
                }))
              }
            />
          )}
        </main>
      </div>

      <GlobalSearchModal
        open={globalSearchOpen}
        patients={state.patients}
        onClose={() => setGlobalSearchOpen(false)}
        onSelectPatient={(id) => setSelectedPatientId(id)}
      />

      <PatientFormModal
        open={patientModalOpen}
        editingPatient={editingPatient}
        nextCardNumber={nextCardNumber}
        onClose={() => setPatientModalOpen(false)}
        onSave={handleSavePatient}
      />

      <VisitFormModal
        open={Boolean(visitModalPatient)}
        patient={visitModalPatient}
        activeDoctor={activeDoctor}
        onClose={() => setVisitModalPatientId(null)}
        onSaveVisit={handleSaveVisit}
      />

      <LabResultModal
        open={Boolean(labModalPatient)}
        patientName={labModalPatient?.fullName ?? ''}
        onClose={() => setLabModalPatientId(null)}
        onSaveLab={handleSaveLab}
      />

      <LockScreenOverlay
        locked={isLocked}
        expectedPin={state.pinCode}
        doctorName={activeDoctor.fullName}
        onUnlock={() => {
          setIsLocked(false);
          setState((prev) => ({
            ...prev,
            auditLogs: appendAudit(prev, 'Terminal qulfdan ochildi', 'Sessiya'),
          }));
        }}
      />
    </div>
  );
}

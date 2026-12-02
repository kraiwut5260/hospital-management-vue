export type Status = string;

export interface Patient {
  id: string;
  hn: string;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string;
  phone: string;
  address: string;
  bloodType: string;
  allergy: string;
  rightId: string;
  status: string;
  registeredAt: string;
}

export interface Employee {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  licenseNo: string;
  phone: string;
  email: string;
  shift: string;
  status: string;
  hiredAt: string;
}

export interface PatientRight {
  id: string;
  code: string;
  name: string;
  payer: string;
  coveragePercent: number;
  copay: number;
  requiresAuth: boolean;
  status: string;
  note: string;
}

export interface TreatmentRoom {
  id: string;
  code: string;
  name: string;
  type: string;
  department: string;
  doctorId: string;
  capacity: number;
  status: string;
  equipment: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  roomId: string;
  date: string;
  time: string;
  type: string;
  chiefComplaint: string;
  status: string;
}

export interface QueueTicket {
  id: string;
  ticket: string;
  patientId: string;
  appointmentId: string;
  department: string;
  roomId: string;
  priority: string;
  status: string;
  issuedAt: string;
  calledAt: string | null;
}

export interface CheckInOut {
  id: string;
  visitNo: string;
  patientId: string;
  appointmentId: string;
  type: string;
  checkInAt: string;
  checkOutAt: string | null;
  checkInBy: string;
  roomId: string;
  status: string;
  note: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  visitNo: string;
  doctorId: string;
  date: string;
  diagnosis: string;
  soap: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
  };
  icd10: string[];
  status: string;
}

export interface Medication {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  price: number;
  expiry: string;
  status: string;
}

export interface AccountItem {
  name: string;
  amount: number;
}

export interface AccountDoc {
  id: string;
  docNo: string;
  type: "invoice" | "expense";
  patientId: string | null;
  visitNo: string | null;
  date: string;
  items: AccountItem[];
  discount: number;
  paid: number;
  method: string;
  status: string;
  rightId: string | null;
}

export interface HospitalDB {
  patients: Patient[];
  employees: Employee[];
  patientRights: PatientRight[];
  treatmentRooms: TreatmentRoom[];
  appointments: Appointment[];
  queue: QueueTicket[];
  checkInOut: CheckInOut[];
  medicalRecords: MedicalRecord[];
  medications: Medication[];
  accounting: AccountDoc[];
}

export type CollectionKey = keyof HospitalDB;

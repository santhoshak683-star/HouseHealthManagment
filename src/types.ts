export interface PatientVital {
  Id: number;
  PatientId: number;
  HeartRate: number;
  BloodPressureSystolic: number;
  BloodPressureDiastolic: number;
  DateLogged: string;
}

export interface Patient {
  Id: number;
  Name: string;
  Email?: string;
  Age: number;
  Gender: string;
  Diagnosis: string;
  PrimaryPhysician: string;
  Address: string;
  Weight: string;
  DateOfBirth: string;
  PhoneNumber: string;
  MaritalStatus: string;
  EmergencyContact: string;
  DiseaseType: string;
}

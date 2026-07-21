import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

interface PatientVital {
  Id: number;
  PatientId: number;
  HeartRate: number;
  BloodPressureSystolic: number;
  BloodPressureDiastolic: number;
  DateLogged: string; // ISO String
}

interface Patient {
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

// In-memory list of vitals, initially seeded for rich visualization
const _vitals: PatientVital[] = [];

// Seeded patient list
const _patients: Patient[] = [
  {
    Id: 101,
    Name: "Sarah Jenkins",
    Email: "sarah.jenkins@gmail.com",
    Age: 42,
    Gender: "Female",
    Diagnosis: "Mild Hypertension & Stress Monitoring",
    PrimaryPhysician: "Dr. Allison Vance",
    Address: "1428 Elm Street, Seattle, WA 98101",
    Weight: "68 kg",
    DateOfBirth: "1984-03-12",
    PhoneNumber: "+1 (206) 555-0143",
    MaritalStatus: "Married",
    EmergencyContact: "+1 (206) 555-0199 (Husband)",
    DiseaseType: "Chronic",
  },
  {
    Id: 102,
    Name: "Marcus Vance",
    Email: "marcus.vance@gmail.com",
    Age: 61,
    Gender: "Male",
    Diagnosis: "Recovery from Coronary Angioplasty",
    PrimaryPhysician: "Dr. Robert Chen",
    Address: "894 Pine Avenue, San Francisco, CA 94102",
    Weight: "84 kg",
    DateOfBirth: "1965-07-22",
    PhoneNumber: "+1 (415) 555-0812",
    MaritalStatus: "Single",
    EmergencyContact: "+1 (415) 555-0888 (Sister)",
    DiseaseType: "Acute",
  },
  {
    Id: 103,
    Name: "Chloe Chen",
    Email: "chloe.chen@gmail.com",
    Age: 29,
    Gender: "Female",
    Diagnosis: "Routine Pregnancy Vitals Tracker",
    PrimaryPhysician: "Dr. Sarah Jenkins (OB/GYN)",
    Address: "567 Oak Lane, Boston, MA 02108",
    Weight: "62 kg",
    DateOfBirth: "1997-11-05",
    PhoneNumber: "+1 (617) 555-0321",
    MaritalStatus: "Married",
    EmergencyContact: "+1 (617) 555-0388 (Husband)",
    DiseaseType: "Preventive",
  },
];

// Seed generator for past 30 days
function seedVitalsData() {
  const now = new Date();
  let idCounter = 1;

  _patients.forEach((patient) => {
    // Generate 30 days of data
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      // Add slight randomness, but consistent patterns based on diagnosis
      let hr = 72;
      let sys = 120;
      let dia = 80;

      if (patient.Id === 101) {
        // Sarah - Mild Hypertension: Sys 125-142, Dia 82-95, HR 68-85
        hr = Math.floor(68 + Math.random() * 17);
        sys = Math.floor(125 + Math.random() * 18);
        dia = Math.floor(82 + Math.random() * 13);
      } else if (patient.Id === 102) {
        // Marcus - Angioplasty recovery: Sys 115-135, Dia 75-88, HR 60-78
        hr = Math.floor(60 + Math.random() * 18);
        sys = Math.floor(115 + Math.random() * 20);
        dia = Math.floor(75 + Math.random() * 13);
      } else {
        // Chloe - Pregnancy: Sys 110-128, Dia 70-82, HR 72-90
        hr = Math.floor(72 + Math.random() * 18);
        sys = Math.floor(110 + Math.random() * 18);
        dia = Math.floor(70 + Math.random() * 12);
      }

      _vitals.push({
        Id: idCounter++,
        PatientId: patient.Id,
        HeartRate: hr,
        BloodPressureSystolic: sys,
        BloodPressureDiastolic: dia,
        DateLogged: date.toISOString(),
      });
    }
  });
}

seedVitalsData();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API - Get Patients (Helper endpoint for dashboard selection)
  app.get("/api/patients", (req, res) => {
    res.json(_patients);
  });

  // POST: api/patients
  // Register a new patient and optionally log their initial vitals
  app.post("/api/patients", (req, res) => {
    const { 
      Name, Email, Age, Gender, Diagnosis, PrimaryPhysician, Address, Weight, 
      DateOfBirth, PhoneNumber, MaritalStatus, EmergencyContact, DiseaseType,
      InitialHeartRate, InitialBloodPressureSystolic, InitialBloodPressureDiastolic 
    } = req.body;

    if (!Name || !Age || !Gender || !Diagnosis || !PrimaryPhysician || !DiseaseType) {
      return res.status(400).json({ error: "Missing required patient profile fields." });
    }

    const nextId = _patients.length > 0 ? Math.max(..._patients.map(p => p.Id)) + 1 : 101;

    // Auto-generate Email if not provided (Gmail default)
    const formattedEmail = Email || `${Name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`;

    const newPatient: Patient = {
      Id: nextId,
      Name,
      Email: formattedEmail,
      Age: parseInt(Age, 10) || 30,
      Gender,
      Diagnosis,
      PrimaryPhysician,
      Address: Address || "",
      Weight: Weight || "",
      DateOfBirth: DateOfBirth || "",
      PhoneNumber: PhoneNumber || "",
      MaritalStatus: MaritalStatus || "",
      EmergencyContact: EmergencyContact || "",
      DiseaseType,
    };

    _patients.push(newPatient);

    // If initial vitals are provided, log a vital entry for this new patient
    if (InitialHeartRate && InitialBloodPressureSystolic && InitialBloodPressureDiastolic) {
      const hrVal = parseInt(InitialHeartRate, 10);
      const sysVal = parseInt(InitialBloodPressureSystolic, 10);
      const diaVal = parseInt(InitialBloodPressureDiastolic, 10);

      if (!isNaN(hrVal) && !isNaN(sysVal) && !isNaN(diaVal)) {
        const initialVital = {
          Id: _vitals.length + 1,
          PatientId: nextId,
          HeartRate: hrVal,
          BloodPressureSystolic: sysVal,
          BloodPressureDiastolic: diaVal,
          DateLogged: new Date().toISOString(),
        };
        _vitals.push(initialVital);
      }
    }

    res.status(201).json(newPatient);
  });

  // PUT: api/patients/:id
  // Update details of a patient
  app.put("/api/patients/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const patientIndex = _patients.findIndex(p => p.Id === id);
    if (patientIndex === -1) {
      return res.status(404).json({ error: "Patient not found." });
    }

    const { 
      Name, Email, Age, Gender, Diagnosis, PrimaryPhysician, Address, Weight, 
      DateOfBirth, PhoneNumber, MaritalStatus, EmergencyContact, DiseaseType 
    } = req.body;

    const patient = _patients[patientIndex];
    if (Name !== undefined) patient.Name = Name;
    if (Email !== undefined) patient.Email = Email;
    if (Age !== undefined) patient.Age = parseInt(Age, 10) || patient.Age;
    if (Gender !== undefined) patient.Gender = Gender;
    if (Diagnosis !== undefined) patient.Diagnosis = Diagnosis;
    if (PrimaryPhysician !== undefined) patient.PrimaryPhysician = PrimaryPhysician;
    if (Address !== undefined) patient.Address = Address;
    if (Weight !== undefined) patient.Weight = Weight;
    if (DateOfBirth !== undefined) patient.DateOfBirth = DateOfBirth;
    if (PhoneNumber !== undefined) patient.PhoneNumber = PhoneNumber;
    if (MaritalStatus !== undefined) patient.MaritalStatus = MaritalStatus;
    if (EmergencyContact !== undefined) patient.EmergencyContact = EmergencyContact;
    if (DiseaseType !== undefined) patient.DiseaseType = DiseaseType;

    res.json(patient);
  });

  // POST: api/vitals
  // Patient uses this to log daily vitals
  app.post("/api/vitals", (req, res) => {
    const { PatientId, HeartRate, BloodPressureSystolic, BloodPressureDiastolic } = req.body;

    if (!PatientId || !HeartRate || !BloodPressureSystolic || !BloodPressureDiastolic) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const patientIdInt = parseInt(PatientId, 10);
    const hrInt = parseInt(HeartRate, 10);
    const sysInt = parseInt(BloodPressureSystolic, 10);
    const diaInt = parseInt(BloodPressureDiastolic, 10);

    if (isNaN(patientIdInt) || isNaN(hrInt) || isNaN(sysInt) || isNaN(diaInt)) {
      return res.status(400).json({ error: "Invalid numeric inputs." });
    }

    const newVital: PatientVital = {
      Id: _vitals.length + 1,
      PatientId: patientIdInt,
      HeartRate: hrInt,
      BloodPressureSystolic: sysInt,
      BloodPressureDiastolic: diaInt,
      DateLogged: new Date().toISOString(),
    };

    _vitals.push(newVital);

    // Matches CreatedAtAction format: redirect/link to monthly endpoint
    res.status(201).json(newVital);
  });

  // GET: api/vitals/{patientId}/monthly
  // Doctor uses this to fetch the last 30 days of data
  app.get("/api/vitals/:patientId/monthly", (req, res) => {
    const patientId = parseInt(req.params.patientId, 10);
    if (isNaN(patientId)) {
      return res.status(400).json({ error: "Invalid patient ID." });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const monthlyData = _vitals
      .filter((v) => v.PatientId === patientId && new Date(v.DateLogged) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.DateLogged).getTime() - new Date(a.DateLogged).getTime());

    if (monthlyData.length === 0) {
      return res.status(404).json("No data found for this patient in the last 30 days.");
    }

    res.json(monthlyData);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server running on port ${PORT}`);
  });
}

startServer();

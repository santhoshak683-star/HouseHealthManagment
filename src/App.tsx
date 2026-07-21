import React, { useState, useEffect } from "react";
import { Patient, PatientVital } from "./types";
import PatientSelector from "./components/PatientSelector";
import PatientStats from "./components/PatientStats";
import VitalTrendChart from "./components/VitalTrendChart";
import AddVitalForm from "./components/AddVitalForm";
import MedicalRecordsView from "./components/MedicalRecordsView";
import AddPatientModal from "./components/AddPatientModal";
import LoginScreen from "./components/LoginScreen";
import SettingsView from "./components/SettingsView";
import BiometricsDetailView from "./components/BiometricsDetailView";
import { Activity, ShieldAlert, HeartHandshake, User, Calendar, PlusCircle, Eye, X, Settings, LogOut, Shield, ShieldCheck, Users, HeartPulse, TrendingUp, FileText } from "lucide-react";
import { jsPDF } from "jspdf";

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<number>(101);
  const [vitals, setVitals] = useState<PatientVital[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"roster" | "biometrics" | "telemetry" | "records" | "settings">("roster");

  // Authentication states
  const [userRole, setUserRole] = useState<"doctor" | "patient" | null>(null);
  const [loggedInPatientId, setLoggedInPatientId] = useState<number | null>(null);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedRole = localStorage.getItem("carepulse_role") as "doctor" | "patient" | null;
    const savedPatientId = localStorage.getItem("carepulse_patient_id");
    if (savedRole) {
      setUserRole(savedRole);
      if (savedRole === "patient" && savedPatientId) {
        const pId = parseInt(savedPatientId, 10);
        setLoggedInPatientId(pId);
        setSelectedPatientId(pId);
      }
    }
  }, []);

  // Fetch all patients
  const refreshPatients = (selectNewPatientId?: number) => {
    setPatientsLoading(true);
    fetch("/api/patients")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load patient profiles.");
        return res.json();
      })
      .then((data: Patient[]) => {
        setPatients(data);
        const storedPatientId = localStorage.getItem("carepulse_patient_id");
        if (storedPatientId) {
          const pId = parseInt(storedPatientId, 10);
          setSelectedPatientId(pId);
        } else if (selectNewPatientId) {
          setSelectedPatientId(selectNewPatientId);
        } else if (data.length > 0 && !data.some(p => p.Id === selectedPatientId)) {
          setSelectedPatientId(data[0].Id);
        }
        setPatientsLoading(false);
      })
      .catch((err: any) => {
        setError(err.message);
        setPatientsLoading(false);
      });
  };

  useEffect(() => {
    refreshPatients();
  }, []);

  // Fetch vitals of the selected patient
  const fetchVitals = () => {
    setLoading(true);
    setError(null);
    
    fetch(`/api/vitals/${selectedPatientId}/monthly`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setVitals([]);
            setLoading(false);
            return;
          }
          throw new Error("Data not found or network error");
        }
        return res.json();
      })
      .then((data: PatientVital[]) => {
        setVitals(data);
        setLoading(false);
      })
      .catch((err: any) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (selectedPatientId) {
      fetchVitals();
    }
  }, [selectedPatientId]);

  const selectedPatient = patients.find((p) => p.Id === selectedPatientId);

  const svgToPng = async (svgElement: SVGElement): Promise<string> => {
    return new Promise((resolve, reject) => {
      try {
        const clone = svgElement.cloneNode(true) as SVGElement;
        
        const widthVal = svgElement.clientWidth || 800;
        const heightVal = svgElement.clientHeight || 280;
        clone.setAttribute("width", widthVal.toString());
        clone.setAttribute("height", heightVal.toString());

        const elements = clone.querySelectorAll("*");
        elements.forEach((el) => {
          const className = el.getAttribute("class") || "";
          if (className.includes("fill-slate-400")) el.setAttribute("fill", "#94a3b8");
          if (className.includes("fill-rose-500")) el.setAttribute("fill", "#f43f5e");
          if (className.includes("fill-blue-500")) el.setAttribute("fill", "#3b82f6");
          if (className.includes("fill-emerald-500")) el.setAttribute("fill", "#10b981");
          if (className.includes("fill-sky-500")) el.setAttribute("fill", "#0ea5e9");
          if (className.includes("stroke-white")) el.setAttribute("stroke", "#ffffff");
          if (className.includes("font-mono")) el.setAttribute("font-family", "monospace");
        });

        const svgString = new XMLSerializer().serializeToString(clone);
        const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
        const blobURL = window.URL.createObjectURL(svgBlob);
        
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement("canvas");
          const scale = 2;
          canvas.width = widthVal * scale;
          canvas.height = heightVal * scale;
          const context = canvas.getContext("2d");
          if (context) {
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            const pngData = canvas.toDataURL("image/png");
            resolve(pngData);
          } else {
            reject(new Error("Canvas context is null"));
          }
          window.URL.revokeObjectURL(blobURL);
        };
        image.onerror = (err) => {
          reject(err);
          window.URL.revokeObjectURL(blobURL);
        };
        image.src = blobURL;
      } catch (e) {
        reject(e);
      }
    });
  };

  const handleExportData = async () => {
    if (!selectedPatient) return;
    
    const doc = new jsPDF("p", "mm", "a4");
    let yPos = 15;

    // 1. Header Banner
    doc.setFillColor(14, 165, 233); // Sky-500
    doc.rect(15, yPos, 180, 16, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.text("CarePulse v2 • Clinical Health Report", 22, yPos + 10.5);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 155, yPos + 10);

    yPos += 26;

    // 2. Patient Profile Section (Name, Age, Diagnosis, Address, Weight)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.text("1. Patient Profile & Clinical Information", 15, yPos);

    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(15, yPos + 2, 195, yPos + 2);

    yPos += 8;

    // Gray card background - updated to fit all clinical details
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.rect(15, yPos, 180, 72, "F");
    doc.rect(15, yPos, 180, 72, "S");

    // Profile Grid
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105); // Slate-600

    // Row 1: Name and ID
    doc.text("Patient Name:", 20, yPos + 8);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.Name, 55, yPos + 8);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Patient ID:", 120, yPos + 8);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(`#${selectedPatient.Id}`, 155, yPos + 8);

    // Row 2: Age/Gender and DOB
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Age & Gender:", 20, yPos + 16);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(`${selectedPatient.Age} yrs (${selectedPatient.Gender})`, 55, yPos + 16);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Date of Birth:", 120, yPos + 16);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.DateOfBirth || "N/A", 155, yPos + 16);

    // Row 3: Phone Number and Marital Status
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Phone Number:", 20, yPos + 24);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.PhoneNumber || "N/A", 55, yPos + 24);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Marital Status:", 120, yPos + 24);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.MaritalStatus || "N/A", 155, yPos + 24);

    // Row 4: Weight and Emergency Contact
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Current Weight:", 20, yPos + 32);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.Weight || "N/A", 55, yPos + 32);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Emergency Tel:", 120, yPos + 32);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.EmergencyContact || "N/A", 155, yPos + 32);

    // Row 5: Primary Physician and Home Address
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Physician:", 20, yPos + 40);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(selectedPatient.PrimaryPhysician, 55, yPos + 40);

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Home Address:", 120, yPos + 40);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    const addressLines = doc.splitTextToSize(selectedPatient.Address || "N/A", 35);
    doc.text(addressLines, 155, yPos + 40);

    // Row 6: Diagnosis details
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("Diagnosis:", 20, yPos + 52);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    const diagnosisText = doc.splitTextToSize(selectedPatient.Diagnosis, 130);
    doc.text(diagnosisText, 55, yPos + 52);

    yPos += 80;

    // 3. Clinical Logs Table (Date Logged, Heart Rate, Blood Pressure, Condition)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("2. Date Logged, Heart Rate, Blood Pressure & Condition Status", 15, yPos);
    doc.line(15, yPos + 2, 195, yPos + 2);

    yPos += 8;

    // Table Header
    doc.setFillColor(241, 245, 249); // Slate-100
    doc.rect(15, yPos, 180, 8, "F");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text("Date Logged", 20, yPos + 5.5);
    doc.text("Heart Rate", 70, yPos + 5.5);
    doc.text("Blood Pressure", 110, yPos + 5.5);
    doc.text("Condition", 160, yPos + 5.5);

    yPos += 8;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);

    if (vitals.length === 0) {
      doc.setTextColor(148, 163, 184);
      doc.text("No vital records available for this patient.", 20, yPos + 6);
      yPos += 12;
    } else {
      vitals.forEach((v, idx) => {
        if (yPos > 265) {
          doc.addPage();
          yPos = 15;

          doc.setFillColor(14, 165, 233);
          doc.rect(15, yPos, 180, 10, "F");
          doc.setTextColor(255, 255, 255);
          doc.setFont("Helvetica", "bold");
          doc.setFontSize(10);
          doc.text(`Clinical History Continued — ${selectedPatient.Name}`, 22, yPos + 6.5);
          yPos += 14;

          doc.setFillColor(241, 245, 249);
          doc.rect(15, yPos, 180, 8, "F");
          doc.setFont("Helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(51, 65, 85);
          doc.text("Date Logged", 20, yPos + 5.5);
          doc.text("Heart Rate", 70, yPos + 5.5);
          doc.text("Blood Pressure", 110, yPos + 5.5);
          doc.text("Condition", 160, yPos + 5.5);
          yPos += 8;

          doc.setFont("Helvetica", "normal");
          doc.setFontSize(8.5);
        }

        if (idx % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(15, yPos, 180, 7, "F");
        }

        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.3);
        doc.line(15, yPos + 7, 195, yPos + 7);

        const dateStr = new Date(v.DateLogged).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });

        const isElevated = v.BloodPressureSystolic > 130;

        doc.setTextColor(15, 23, 42);
        doc.text(dateStr, 20, yPos + 4.5);
        doc.text(`${v.HeartRate} bpm`, 70, yPos + 4.5);
        doc.text(`${v.BloodPressureSystolic} / ${v.BloodPressureDiastolic} mmHg`, 110, yPos + 4.5);

        if (isElevated) {
          doc.setTextColor(225, 29, 72);
          doc.setFont("Helvetica", "bold");
          doc.text("Elevated", 160, yPos + 4.5);
        } else {
          doc.setTextColor(5, 150, 105);
          doc.setFont("Helvetica", "bold");
          doc.text("Normal", 160, yPos + 4.5);
        }
        
        doc.setFont("Helvetica", "normal");
        yPos += 7;
      });
    }

    if (yPos > 170) {
      doc.addPage();
      yPos = 15;
    } else {
      yPos += 12;
    }

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("3. Clinical Health Trends Graph Chart", 15, yPos);
    doc.setDrawColor(226, 232, 240);
    doc.line(15, yPos + 2, 195, yPos + 2);

    yPos += 8;

    const svgElement = document.getElementById("vitals-trend-svg");
    if (svgElement instanceof SVGElement) {
      try {
        const chartPng = await svgToPng(svgElement);
        doc.addImage(chartPng, "PNG", 15, yPos, 180, 65);
      } catch (err) {
        console.error("Failed to include chart image:", err);
        doc.setFillColor(254, 242, 242);
        doc.rect(15, yPos, 180, 20, "F");
        doc.setTextColor(220, 38, 38);
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("Trend graph rendered correctly in online dashboard portal.", 20, yPos + 11);
      }
    } else {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, yPos, 180, 20, "F");
      doc.setTextColor(100, 116, 139);
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(9.5);
      doc.text("Trend graph visualization is accessible on the dashboard screen.", 20, yPos + 11);
    }

    doc.save(`CarePulse_Patient_${selectedPatient.Id}_Report.pdf`);
  };

  const handleLogout = () => {
    setUserRole(null);
    setLoggedInPatientId(null);
    localStorage.removeItem("carepulse_role");
    localStorage.removeItem("carepulse_patient_id");
    setActiveTab("roster");
  };

  const handleLoginSuccess = (role: "doctor" | "patient", targetPatientId?: number) => {
    setUserRole(role);
    localStorage.setItem("carepulse_role", role);
    if (role === "patient" && targetPatientId) {
      setLoggedInPatientId(targetPatientId);
      setSelectedPatientId(targetPatientId);
      localStorage.setItem("carepulse_patient_id", targetPatientId.toString());
      setActiveTab("biometrics");
    } else {
      setLoggedInPatientId(null);
      localStorage.removeItem("carepulse_patient_id");
      if (patients.length > 0) {
        setSelectedPatientId(patients[0].Id);
      }
      setActiveTab("roster");
    }
  };

  if (userRole === null) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div 
      className="flex h-screen w-full overflow-hidden bg-slate-950 font-sans text-slate-100 selection:bg-sky-500 selection:text-white relative bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(/assets/medical_bg.png)` }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md pointer-events-none" />

      {/* Sidebar Panel - Left */}
      <aside className="w-72 bg-slate-900/90 backdrop-blur-2xl border-r border-slate-800/80 flex flex-col h-full shrink-0 hidden md:flex animate-in slide-in-from-left duration-200 z-10">
        <div className="p-8">
          <div className="h-12 w-12 bg-gradient-to-tr from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-sky-500/30 border border-sky-300/30">
            <Activity className="w-7 h-7 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-white tracking-tight">CarePulse</h1>
            <span className="px-2 py-0.5 text-[9px] font-extrabold bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-full uppercase">v2.4</span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">Patient Monitoring System</p>
        </div>

        <nav className="flex-1 px-4">
          <div className="space-y-1.5">
            {userRole === "doctor" && (
              <button
                onClick={() => setActiveTab("roster")}
                className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-xs transition cursor-pointer ${
                  activeTab === "roster"
                    ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>1. Patient Roster</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("biometrics")}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-xs transition cursor-pointer ${
                activeTab === "biometrics"
                  ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <HeartPulse className="w-4 h-4 shrink-0" />
              <span>2. Biometric Averages</span>
            </button>

            <button
              onClick={() => setActiveTab("telemetry")}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-xs transition cursor-pointer ${
                activeTab === "telemetry"
                  ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <TrendingUp className="w-4 h-4 shrink-0" />
              <span>3. Telemetry Stream</span>
            </button>

            {userRole === "doctor" && (
              <button
                onClick={() => setActiveTab("records")}
                className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-xs transition cursor-pointer ${
                  activeTab === "records"
                    ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Medical Records</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-xs transition cursor-pointer ${
                activeTab === "settings"
                  ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Settings</span>
            </button>
          </div>
        </nav>

        <div className="p-6 mt-auto border-t border-slate-800/80 space-y-3">
          <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
            <div className="h-10 w-10 rounded-xl flex-shrink-0 border border-sky-400/30 overflow-hidden bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center text-white font-black text-xs shadow-md">
              {userRole === "doctor" ? "DR" : (selectedPatient ? selectedPatient.Name.split(" ").map(n => n[0]).join("") : "PT")}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-bold text-white truncate">
                {userRole === "doctor" 
                  ? (localStorage.getItem("carepulse_doc_name") || "Dr. Allison Vance")
                  : (selectedPatient ? selectedPatient.Name : "Patient")}
              </p>
              <p className="text-[10px] text-sky-400 font-medium truncate">
                {userRole === "doctor"
                  ? (localStorage.getItem("carepulse_doc_specialty") || "Attending Physician")
                  : "Patient Portal"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2.5 bg-slate-950 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-800 hover:border-rose-500/30 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out Workspace
          </button>
        </div>
      </aside>

      {/* Main Content Area - Right */}
      <main className="flex-1 flex flex-col overflow-hidden h-full z-10">
        {/* Header */}
        <header className="h-20 bg-slate-900/80 backdrop-blur-2xl border-b border-slate-800 px-8 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-black text-white tracking-tight">
              {activeTab === "roster"
                ? "Patient Roster & Profile Selection"
                : activeTab === "biometrics"
                ? "Key Biometric Averages & Status"
                : activeTab === "telemetry"
                ? "Telemetry Stream & 30-Day Analytics"
                : activeTab === "records"
                ? "Clinical Medical Records"
                : "Portal & Workstation Settings"}
            </h2>
            {activeTab === "roster" ? (
              <p className="text-xs text-slate-400">Select active patient profile to load diagnostics and telemetry</p>
            ) : activeTab === "biometrics" ? (
              <p className="text-xs text-slate-400">30-day clinical averages, heart rate stats, and risk indicators</p>
            ) : activeTab === "telemetry" ? (
              <p className="text-xs text-slate-400">Real-time vital log entry, biometric stream graphs, and historical logs</p>
            ) : activeTab === "records" ? (
              <p className="text-xs text-slate-400">Chronological health files &amp; verified clinical records directory</p>
            ) : (
              <p className="text-xs text-slate-400">Manage directory profile details and access security settings</p>
            )}
          </div>
          <div className="flex gap-3 items-center">
            {userRole === "doctor" && (
              <button 
                onClick={() => setIsAddPatientModalOpen(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-500/25 transition cursor-pointer flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                New Patient &amp; Log
              </button>
            )}
            <button
              onClick={handleLogout}
              className="md:hidden px-3 py-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl border border-slate-800 transition cursor-pointer flex items-center gap-1.5 font-bold text-xs"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Content Container - Scrollable */}
        <div className="p-8 flex-1 overflow-y-auto flex flex-col gap-6">
          {/* Mobile Navigation Tabs */}
          <div className="flex flex-wrap md:hidden bg-slate-900 p-1.5 rounded-2xl border border-slate-800 shrink-0 gap-1">
            {userRole === "doctor" && (
              <button
                onClick={() => setActiveTab("roster")}
                className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                  activeTab === "roster" ? "bg-sky-500 text-white" : "text-slate-400"
                }`}
              >
                Roster
              </button>
            )}
            <button
              onClick={() => setActiveTab("biometrics")}
              className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                activeTab === "biometrics" ? "bg-sky-500 text-white" : "text-slate-400"
              }`}
            >
              Biometrics
            </button>
            <button
              onClick={() => setActiveTab("telemetry")}
              className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                activeTab === "telemetry" ? "bg-sky-500 text-white" : "text-slate-400"
              }`}
            >
              Telemetry
            </button>
            {userRole === "doctor" && (
              <button
                onClick={() => setActiveTab("records")}
                className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                  activeTab === "records" ? "bg-sky-500 text-white" : "text-slate-400"
                }`}
              >
                Records
              </button>
            )}
            <button
              onClick={() => setActiveTab("settings")}
              className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                activeTab === "settings" ? "bg-sky-500 text-white" : "text-slate-400"
              }`}
            >
              Settings
            </button>
          </div>

          {activeTab === "settings" ? (
            <SettingsView 
              userRole={userRole} 
              patient={selectedPatient} 
              onUpdatePatient={refreshPatients} 
            />
          ) : activeTab === "records" ? (
            <MedicalRecordsView
              patients={patients}
              onViewDigitalProfile={(patient) => {
                setSelectedPatientId(patient.Id);
                setIsProfileModalOpen(true);
              }}
            />
          ) : activeTab === "roster" ? (
            <div className="space-y-6">
              <PatientSelector
                patients={patients}
                selectedPatientId={selectedPatientId}
                onSelectPatient={setSelectedPatientId}
                onViewProfile={() => setIsProfileModalOpen(true)}
              />

              {/* Roster Overview Statistics Deck */}
              <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 text-white">
                <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-400" />
                  Clinical Directory Overview &amp; Disease Distribution
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block">Total Active Profiles</span>
                    <span className="text-2xl font-bold text-sky-400 mt-1 block">{patients.length} Registered</span>
                    <p className="text-[10px] text-slate-400 font-sans mt-1">Continuous Telemetry Active</p>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block">Chronic Care Profiles</span>
                    <span className="text-2xl font-bold text-amber-400 mt-1 block">
                      {patients.filter(p => p.DiseaseType === "Chronic").length} Patients
                    </span>
                    <p className="text-[10px] text-slate-400 font-sans mt-1">High-Frequency Monitoring</p>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block">Preventive &amp; Acute</span>
                    <span className="text-2xl font-bold text-emerald-400 mt-1 block">
                      {patients.filter(p => p.DiseaseType !== "Chronic").length} Patients
                    </span>
                    <p className="text-[10px] text-slate-400 font-sans mt-1">Standard Routine Monitoring</p>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === "biometrics" ? (
            selectedPatient && (
              <BiometricsDetailView 
                patient={selectedPatient} 
                vitals={vitals} 
                onViewDigitalProfile={() => setIsProfileModalOpen(true)} 
              />
            )
          ) : (
            /* activeTab === "telemetry" */
            selectedPatient && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                {/* Daily Logger form + Info (Left Column) */}
                <div className="lg:col-span-1 space-y-6">
                  <AddVitalForm
                    patientId={selectedPatient.Id}
                    patientName={selectedPatient.Name}
                    onSuccess={fetchVitals}
                  />

                  <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 space-y-3 shadow-2xl">
                    <h4 className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                      Physician Instructions
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-400">
                      Vitals are captured using clinical-grade sensors. Instruct patient to sit still for 5 minutes prior to blood pressure verification. High reading notifications are routed to <strong>{selectedPatient.PrimaryPhysician}</strong>.
                    </p>
                    <div className="flex items-center gap-2 pt-3 text-[10px] font-mono text-sky-400 font-semibold border-t border-slate-800">
                      <User className="w-3.5 h-3.5" />
                      <span>Assignee: {selectedPatient.PrimaryPhysician}</span>
                    </div>
                  </div>
                </div>

                {/* 30-Day Biometric Trend Chart & History Table (Right Column) */}
                <div className="lg:col-span-3 space-y-6">
                  <VitalTrendChart vitals={vitals} />

                  <div className="bg-slate-900/85 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-800 flex flex-col overflow-hidden text-white">
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                      <div>
                        <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-sky-400" />
                          30-Day Health Log Records
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">Chronological database entries for selected patient</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Normal Range
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Elevated BP
                        </span>
                      </div>
                    </div>

                    {loading ? (
                      <div className="py-20 text-center text-slate-400 text-sm">
                        <Activity className="w-8 h-8 text-sky-400 animate-spin mx-auto mb-2" />
                        Loading telemetry logs...
                      </div>
                    ) : error ? (
                      <div className="py-16 text-center text-rose-400 text-sm flex flex-col items-center justify-center">
                        <ShieldAlert className="w-8 h-8 text-rose-400 mb-2" />
                        <span>Error: {error}</span>
                        <button
                          onClick={fetchVitals}
                          className="mt-4 bg-slate-950 border border-slate-800 text-slate-300 hover:text-white px-4 py-1.5 rounded-xl text-xs font-bold transition"
                        >
                          Retry Load
                        </button>
                      </div>
                    ) : vitals.length === 0 ? (
                      <div className="py-20 text-center text-slate-400 text-sm">
                        <Activity className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        No vitals logged in the last 30 days. Use the daily logger to record vital signs.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse font-mono text-xs">
                          <thead>
                            <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                              <th className="px-6 py-4">Date Logged</th>
                              <th className="px-6 py-4">Heart Rate</th>
                              <th className="px-6 py-4">Blood Pressure</th>
                              <th className="px-6 py-4">Clinical Condition</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80">
                            {vitals.map((v) => {
                              const isElevated = v.BloodPressureSystolic > 130;
                              return (
                                <tr 
                                  key={v.Id} 
                                  className={`hover:bg-slate-800/50 transition ${
                                    isElevated ? "bg-rose-500/5" : ""
                                  }`}
                                >
                                  <td className="px-6 py-3.5 text-slate-300 font-sans font-medium">
                                    <span className="flex items-center gap-2">
                                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                                      {new Date(v.DateLogged).toLocaleDateString(undefined, {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                      })}
                                    </span>
                                  </td>
                                  <td className="px-6 py-3.5 text-emerald-400 font-bold">
                                    {v.HeartRate} <span className="text-[10px] text-slate-500 font-normal">bpm</span>
                                  </td>
                                  <td className="px-6 py-3.5 text-white font-bold">
                                    {v.BloodPressureSystolic} / {v.BloodPressureDiastolic} <span className="text-[10px] text-slate-500 font-normal">mmHg</span>
                                  </td>
                                  <td className="px-6 py-3.5 font-sans">
                                    {isElevated ? (
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                                        Elevated BP
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                        Normal Range
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </main>

      {/* High-Fidelity Patient Details Profile Modal - Dark Glassmorphism */}
      {isProfileModalOpen && selectedPatient && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 transition-opacity">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 text-white">
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black tracking-tight">CarePulse &bull; Digital Clinical Profile</h3>
                <p className="text-xs text-sky-100 mt-0.5">Encrypted Patient Telemetry &amp; Diagnostics</p>
              </div>
              <button 
                onClick={() => setIsProfileModalOpen(false)}
                className="text-white hover:bg-white/20 p-2 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Patient Info Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  1. Clinical Demographics &amp; Background
                </h4>
                <div className="h-0.5 bg-slate-800 w-full mb-4" />

                {/* Grid */}
                <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 text-sm space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Patient Name</span>
                      <p className="text-white font-bold text-base">{selectedPatient.Name}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Patient ID</span>
                      <p className="text-sky-400 font-mono font-bold">#{selectedPatient.Id}</p>
                    </div>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Age &amp; Gender</span>
                      <p className="text-slate-200 font-semibold">{selectedPatient.Age} yrs ({selectedPatient.Gender})</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Date of Birth</span>
                      <p className="text-slate-200 font-semibold">{selectedPatient.DateOfBirth || "N/A"}</p>
                    </div>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Phone Number</span>
                      <p className="text-slate-200 font-semibold">{selectedPatient.PhoneNumber || "N/A"}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Emergency Contact</span>
                      <p className="text-rose-400 font-bold">{selectedPatient.EmergencyContact || "N/A"}</p>
                    </div>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Primary Physician</span>
                      <p className="text-slate-200 font-semibold">{selectedPatient.PrimaryPhysician}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Home Address</span>
                      <p className="text-slate-300 font-medium">{selectedPatient.Address || "N/A"}</p>
                    </div>
                  </div>

                  <div className="h-px bg-slate-800" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Diagnosis / Health Problem</span>
                      <p className="text-slate-200 font-semibold leading-relaxed bg-slate-900 p-3 rounded-xl border border-slate-800">{selectedPatient.Diagnosis}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Type of Disease</span>
                      <p className="text-slate-200 font-semibold leading-relaxed bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                          {selectedPatient.DiseaseType || "Chronic"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => {
                  setIsProfileModalOpen(false);
                  handleExportData();
                }}
                className="px-4 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold hover:text-white hover:border-slate-700 transition flex items-center gap-2 cursor-pointer"
              >
                Export PDF Report
              </button>
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-cyan-500 text-white font-bold rounded-xl text-xs hover:from-sky-400 hover:to-cyan-400 shadow-lg shadow-sky-500/25 transition cursor-pointer"
              >
                Close Records
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddPatientModalOpen && (
        <AddPatientModal
          isOpen={isAddPatientModalOpen}
          onClose={() => setIsAddPatientModalOpen(false)}
          onSuccess={(newPatientId) => {
            refreshPatients(newPatientId);
          }}
        />
      )}
    </div>
  );
}

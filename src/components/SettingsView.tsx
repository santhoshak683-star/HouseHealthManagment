import React, { useState, useEffect } from "react";
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Save, 
  CheckCircle2, 
  ShieldCheck, 
  Phone, 
  MapPin, 
  Activity, 
  AlertCircle 
} from "lucide-react";
import { Patient } from "../types";

interface SettingsViewProps {
  userRole?: "doctor" | "patient" | null;
  patient?: Patient;
  onUpdatePatient?: () => void;
}

export default function SettingsView({ userRole = "doctor", patient, onUpdatePatient }: SettingsViewProps) {
  // --- Doctor Profile States ---
  const [docName, setDocName] = useState("Dr. Allison Vance");
  const [docSpecialty, setDocSpecialty] = useState("General Cardiology");
  const [docClinic, setDocClinic] = useState("CarePulse Medical Specialty Center");
  const [docPhone, setDocPhone] = useState("+1 (555) 019-2831");
  const [docBio, setDocBio] = useState(
    "Over 12 years of clinical excellence in cardiology and cardiovascular health. Specializes in heart rate anomalies, risk factor mitigation, and preventative cardiology care."
  );

  // --- Doctor Account Security States ---
  const [userId, setUserId] = useState("doctor123");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);

  // --- Patient Profile States ---
  const [patName, setPatName] = useState("");
  const [patEmail, setPatEmail] = useState("");
  const [patAge, setPatAge] = useState<number>(30);
  const [patGender, setPatGender] = useState("Other");
  const [patAddress, setPatAddress] = useState("");
  const [patWeight, setPatWeight] = useState("");
  const [patDob, setPatDob] = useState("");
  const [patPhone, setPatPhone] = useState("");
  const [patMarital, setPatMarital] = useState("Single");
  const [patEmergency, setPatEmergency] = useState("");
  
  // Patient Clinical Reference Info
  const [patDiagnosis, setPatDiagnosis] = useState("");
  const [patPhysician, setPatPhysician] = useState("");
  const [patDiseaseType, setPatDiseaseType] = useState("Preventive");

  // Success Feedback Toast States
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [securitySuccess, setSecuritySuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load Doctor Settings
  useEffect(() => {
    if (userRole === "doctor") {
      const savedDocName = localStorage.getItem("carepulse_doc_name");
      if (savedDocName) setDocName(savedDocName);

      const savedDocSpec = localStorage.getItem("carepulse_doc_specialty");
      if (savedDocSpec) setDocSpecialty(savedDocSpec);

      const savedDocClinic = localStorage.getItem("carepulse_doc_clinic");
      if (savedDocClinic) setDocClinic(savedDocClinic);

      const savedDocPhone = localStorage.getItem("carepulse_doc_phone");
      if (savedDocPhone) setDocPhone(savedDocPhone);

      const savedDocBio = localStorage.getItem("carepulse_doc_bio");
      if (savedDocBio) setDocBio(savedDocBio);

      const savedDocId = localStorage.getItem("carepulse_doc_id");
      if (savedDocId) setUserId(savedDocId);

      const savedDocPass = localStorage.getItem("carepulse_doc_password");
      if (savedDocPass) setPassword(savedDocPass);
    }
  }, [userRole]);

  // Sync Patient Profile Data
  useEffect(() => {
    if (userRole === "patient" && patient) {
      setPatName(patient.Name || "");
      setPatEmail(patient.Email || "");
      setPatAge(patient.Age || 30);
      setPatGender(patient.Gender || "Female");
      setPatAddress(patient.Address || "");
      setPatWeight(patient.Weight || "");
      setPatDob(patient.DateOfBirth || "");
      setPatPhone(patient.PhoneNumber || "");
      setPatMarital(patient.MaritalStatus || "Single");
      setPatEmergency(patient.EmergencyContact || "");
      setPatDiagnosis(patient.Diagnosis || "");
      setPatPhysician(patient.PrimaryPhysician || "");
      setPatDiseaseType(patient.DiseaseType || "Preventive");
    }
  }, [userRole, patient]);

  // Save Doctor Profile Handler
  const handleSaveDocProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("carepulse_doc_name", docName);
    localStorage.setItem("carepulse_doc_specialty", docSpecialty);
    localStorage.setItem("carepulse_doc_clinic", docClinic);
    localStorage.setItem("carepulse_doc_phone", docPhone);
    localStorage.setItem("carepulse_doc_bio", docBio);

    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
  };

  // Save Doctor Security Handler
  const handleSaveDocSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !password.trim()) {
      setErrorMessage("User ID and Password cannot be blank.");
      return;
    }
    setErrorMessage(null);
    localStorage.setItem("carepulse_doc_id", userId.trim());
    localStorage.setItem("carepulse_doc_password", password);

    setSecuritySuccess(true);
    setTimeout(() => setSecuritySuccess(false), 3000);
  };

  // Save Patient Profile Handler
  const handleSavePatientProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;

    setErrorMessage(null);
    try {
      const response = await fetch(`/api/patients/${patient.Id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Name: patName,
          Email: patEmail,
          Age: patAge,
          Gender: patGender,
          Address: patAddress,
          Weight: patWeight,
          DateOfBirth: patDob,
          PhoneNumber: patPhone,
          MaritalStatus: patMarital,
          EmergencyContact: patEmergency,
          Diagnosis: patDiagnosis,
          PrimaryPhysician: patPhysician,
          DiseaseType: patDiseaseType,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update patient profile information.");
      }

      setProfileSuccess(true);
      if (onUpdatePatient) onUpdatePatient();
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || "Could not save changes.");
    }
  };

  return (
    <div className="space-y-6 text-white">
      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs font-semibold text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* DOCTOR VIEW SETTINGS */}
      {userRole === "doctor" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Doctor Profile Form */}
          <div className="lg:col-span-2 bg-slate-900/85 backdrop-blur-2xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/20">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm">Physician Directory Profile</h4>
                  <p className="text-slate-400 text-xs mt-0.5">This profile data is linked to your patients' primary physician card.</p>
                </div>
              </div>
              {profileSuccess && (
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 animate-bounce">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile Updated!
                </span>
              )}
            </div>

            <form onSubmit={handleSaveDocProfile} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Physician Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Medical Specialization
                  </label>
                  <input
                    type="text"
                    required
                    value={docSpecialty}
                    onChange={(e) => setDocSpecialty(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Clinic / Hospital Name
                  </label>
                  <input
                    type="text"
                    required
                    value={docClinic}
                    onChange={(e) => setDocClinic(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={docPhone}
                    onChange={(e) => setDocPhone(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Professional Bio &amp; Specialty Focus
                </label>
                <textarea
                  rows={4}
                  value={docBio}
                  onChange={(e) => setDocBio(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition resize-none outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-sky-500/25 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>

          {/* Doctor Account Credentials Form */}
          <div className="bg-slate-900/85 backdrop-blur-2xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/20">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm">Security Credentials</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Manage portal credentials</p>
                </div>
              </div>
              {securitySuccess && (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Saved!
                </span>
              )}
            </div>

            <form onSubmit={handleSaveDocSecurity} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Doctor User ID
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-3 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Portal Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 pl-10 pr-10 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-sky-500/25 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Update Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PATIENT VIEW SETTINGS */}
      {userRole === "patient" && patient && (
        <div className="bg-slate-900/85 backdrop-blur-2xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/20">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-white text-sm">Personal Patient Health Record Settings</h4>
                <p className="text-slate-400 text-xs mt-0.5">Update demographic and emergency contact details for #{patient.Id}</p>
              </div>
            </div>
            {profileSuccess && (
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 animate-bounce">
                <CheckCircle2 className="w-4 h-4" />
                Profile Details Saved!
              </span>
            )}
          </div>

          <form onSubmit={handleSavePatientProfile} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={patName}
                  onChange={(e) => setPatName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Gmail / Contact Email
                </label>
                <input
                  type="email"
                  required
                  value={patEmail}
                  onChange={(e) => setPatEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Age (Years)
                </label>
                <input
                  type="number"
                  required
                  value={patAge}
                  onChange={(e) => setPatAge(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Biological Gender
                </label>
                <select
                  value={patGender}
                  onChange={(e) => setPatGender(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition cursor-pointer outline-none"
                >
                  <option value="Female" className="bg-slate-900">Female</option>
                  <option value="Male" className="bg-slate-900">Male</option>
                  <option value="Other" className="bg-slate-900">Other / Non-binary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={patDob}
                  onChange={(e) => setPatDob(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Weight
                </label>
                <input
                  type="text"
                  value={patWeight}
                  onChange={(e) => setPatWeight(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={patPhone}
                  onChange={(e) => setPatPhone(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Emergency Contact (Name &amp; Telephone)
                </label>
                <input
                  type="text"
                  value={patEmergency}
                  onChange={(e) => setPatEmergency(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Residential Home Address
              </label>
              <input
                type="text"
                value={patAddress}
                onChange={(e) => setPatAddress(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-sky-500/25 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Health Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

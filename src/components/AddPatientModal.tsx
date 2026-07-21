import React, { useState } from "react";
import { X, User, Heart, Activity, FileText, Check, AlertCircle } from "lucide-react";

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newPatientId: number) => void;
}

export default function AddPatientModal({ isOpen, onClose, onSuccess }: AddPatientModalProps) {
  // Patient Fields
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [dob, setDob] = useState("");
  const [weight, setWeight] = useState("");
  const [phone, setPhone] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("Single");
  const [emergency, setEmergency] = useState("");
  const [address, setAddress] = useState("");
  const [physician, setPhysician] = useState("Dr. Allison Vance");
  const [diagnosis, setDiagnosis] = useState("");
  const [diseaseType, setDiseaseType] = useState("Chronic");

  // Initial Log Entry Fields
  const [heartRate, setHeartRate] = useState("72");
  const [systolic, setSystolic] = useState("120");
  const [diastolic, setDiastolic] = useState("80");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Basic validation
    if (!name.trim()) {
      setError("Patient name is required.");
      setIsSubmitting(false);
      return;
    }
    if (!age || isNaN(parseInt(age, 10))) {
      setError("Please enter a valid age.");
      setIsSubmitting(false);
      return;
    }
    if (!diagnosis.trim()) {
      setError("Diagnosis/Disease detail is required.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Name: name.trim(),
          Age: age,
          Gender: gender,
          Diagnosis: diagnosis.trim(),
          PrimaryPhysician: physician,
          Address: address.trim(),
          Weight: weight.trim() ? (weight.trim().toLowerCase().includes("kg") ? weight.trim() : `${weight.trim()} kg`) : "",
          DateOfBirth: dob,
          PhoneNumber: phone.trim(),
          MaritalStatus: maritalStatus,
          EmergencyContact: emergency.trim(),
          DiseaseType: diseaseType,
          InitialHeartRate: heartRate,
          InitialBloodPressureSystolic: systolic,
          InitialBloodPressureDiastolic: diastolic,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to register patient and log vitals.");
      }

      const newPatient = await response.json();
      onSuccess(newPatient.Id);
      
      // Reset form states
      setName("");
      setAge("");
      setDob("");
      setWeight("");
      setPhone("");
      setEmergency("");
      setAddress("");
      setDiagnosis("");
      onClose();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during patient registration.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-slate-900 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-800 animate-in fade-in zoom-in-95 duration-150 text-white">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div>
            <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
              <User className="w-5 h-5 text-sky-400" />
              New Patient Registration &amp; Vitals Log
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter demographic details, current health condition, and today's vital indicators.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-xs font-semibold text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Demographics */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
              1. Personal Demographics
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eleanor Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Age (Years) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="130"
                  placeholder="e.g. 35"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Biological Gender *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition cursor-pointer"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other / Non-binary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Current Weight (kg)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 70"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Marital Status
                </label>
                <select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition cursor-pointer"
                >
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +1 (555) 019-9011"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Emergency Contact (Name &amp; Tel)
                </label>
                <input
                  type="text"
                  placeholder="e.g. John Vance +1 (555) 019-9022 (Husband)"
                  value={emergency}
                  onChange={(e) => setEmergency(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Residential Home Address
              </label>
              <input
                type="text"
                placeholder="e.g. 1542 Pine Avenue, Seattle, WA 98104"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
              />
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-slate-100" />

          {/* Section 2: Diseases / Diagnosis */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
              2. Disease Profiles &amp; Clinical Assignment
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Diagnosis / Diseases details *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mild Hypertension, Chronic Fatigue Syndrome"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Type of Diseases *
                </label>
                <select
                  value={diseaseType}
                  onChange={(e) => setDiseaseType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition cursor-pointer"
                >
                  <option value="Chronic">Chronic (Long-term management)</option>
                  <option value="Acute">Acute (Urgent/Temporary recovery)</option>
                  <option value="Preventive">Preventive (Routine monitoring)</option>
                  <option value="Infectious">Infectious / Communicable</option>
                  <option value="Hereditary">Hereditary / Genetic</option>
                  <option value="Lifestyle">Lifestyle-related</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Attending Primary Physician *
                </label>
                <select
                  value={physician}
                  onChange={(e) => setPhysician(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm font-semibold text-slate-800 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition cursor-pointer"
                >
                  <option value="Dr. Allison Vance">Dr. Allison Vance (General Cardiology)</option>
                  <option value="Dr. Robert Chen">Dr. Robert Chen (Interventional Cardiology)</option>
                  <option value="Dr. Sarah Jenkins (OB/GYN)">Dr. Sarah Jenkins (Obstetrics &amp; Gynecology)</option>
                  <option value="Dr. Marcus Brody">Dr. Marcus Brody (Internal Medicine)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-slate-100" />

          {/* Section 3: Initial Log Entry (Vitals) */}
          <div className="bg-sky-50/40 border border-sky-100/60 p-5 rounded-2xl">
            <h4 className="text-xs font-bold text-sky-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-sky-500" />
              3. Initial Health Log Entry (Vitals)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-emerald-500" />
                  Heart Rate (bpm)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="30"
                    max="250"
                    required
                    value={heartRate}
                    onChange={(e) => setHeartRate(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-sm font-mono font-bold text-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">bpm</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-rose-500" />
                  Systolic BP (mmHg)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="50"
                    max="250"
                    required
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-sm font-mono font-bold text-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">sys</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-blue-500" />
                  Diastolic BP (mmHg)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="30"
                    max="180"
                    required
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-sm font-mono font-bold text-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">dia</span>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2.5 italic">
              These initial vitals will be saved as the very first chronological log entry for this patient record.
            </p>
          </div>

        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold rounded-lg text-sm transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-lg text-sm shadow-md shadow-sky-100 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Registering Records..." : "Register & Save Log"}
          </button>
        </div>

      </div>
    </div>
  );
}

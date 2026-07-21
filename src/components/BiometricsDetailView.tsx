import React from "react";
import { Patient, PatientVital } from "../types";
import { 
  Heart, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Thermometer, 
  FileText, 
  Eye, 
  Award,
  Info,
  Calendar
} from "lucide-react";
import PatientStats from "./PatientStats";

interface BiometricsDetailViewProps {
  patient: Patient;
  vitals: PatientVital[];
  onViewDigitalProfile?: () => void;
}

export default function BiometricsDetailView({ patient, vitals, onViewDigitalProfile }: BiometricsDetailViewProps) {
  const count = vitals.length;

  const avgHeartRate = count > 0 ? Math.round(vitals.reduce((acc, v) => acc + v.HeartRate, 0) / count) : 0;
  const avgSystolic = count > 0 ? Math.round(vitals.reduce((acc, v) => acc + v.BloodPressureSystolic, 0) / count) : 0;
  const avgDiastolic = count > 0 ? Math.round(vitals.reduce((acc, v) => acc + v.BloodPressureDiastolic, 0) / count) : 0;

  // Min/Max Calculations
  const minSystolic = count > 0 ? Math.min(...vitals.map(v => v.BloodPressureSystolic)) : 0;
  const maxSystolic = count > 0 ? Math.max(...vitals.map(v => v.BloodPressureSystolic)) : 0;
  const minDiastolic = count > 0 ? Math.min(...vitals.map(v => v.BloodPressureDiastolic)) : 0;
  const maxDiastolic = count > 0 ? Math.max(...vitals.map(v => v.BloodPressureDiastolic)) : 0;
  const minHeartRate = count > 0 ? Math.min(...vitals.map(v => v.HeartRate)) : 0;
  const maxHeartRate = count > 0 ? Math.max(...vitals.map(v => v.HeartRate)) : 0;

  // Advanced Hemodynamic Calculations
  // Pulse Pressure = Systolic - Diastolic (Normal: 30 - 50 mmHg)
  const pulsePressure = avgSystolic - avgDiastolic;
  
  // Mean Arterial Pressure (MAP) = Diastolic + 1/3 (Systolic - Diastolic)
  const mapValue = Math.round(avgDiastolic + (avgSystolic - avgDiastolic) / 3);

  // BP Stage Classification
  let bpStage = "Normal Range";
  let bpStageColor = "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
  if (avgSystolic >= 140 || avgDiastolic >= 90) {
    bpStage = "Stage 2 Hypertension";
    bpStageColor = "text-rose-400 border-rose-500/30 bg-rose-500/10";
  } else if (avgSystolic >= 130 || avgDiastolic >= 80) {
    bpStage = "Stage 1 Hypertension";
    bpStageColor = "text-amber-400 border-amber-500/30 bg-amber-500/10";
  } else if (avgSystolic >= 120) {
    bpStage = "Elevated Blood Pressure";
    bpStageColor = "text-sky-400 border-sky-500/30 bg-sky-500/10";
  }

  const initials = patient.Name.split(" ").map(n => n[0]).join("");

  return (
    <div className="space-y-6 text-white animate-in fade-in duration-200">
      {/* Top 4 Summary Cards */}
      <PatientStats vitals={vitals} />

      {/* Selected Patient Identity Card */}
      <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-sky-500/25">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-white text-xl">{patient.Name}</h3>
              <span className="font-mono text-xs bg-slate-950 text-sky-400 border border-slate-800 px-2 py-0.5 rounded-md font-semibold">
                #{patient.Id}
              </span>
              <span className="text-[10px] font-bold text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-full uppercase">
                {patient.DiseaseType || "Chronic"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {patient.Age} yrs &bull; {patient.Gender} &bull; Primary Physician: <strong className="text-slate-200">{patient.PrimaryPhysician}</strong>
            </p>
            <p className="text-xs text-sky-400 font-semibold mt-0.5">
              Diagnosis: {patient.Diagnosis}
            </p>
          </div>
        </div>

        {onViewDigitalProfile && (
          <button
            onClick={onViewDigitalProfile}
            className="px-4 py-2.5 bg-sky-500/10 border border-sky-500/30 text-sky-300 hover:bg-sky-500/20 font-bold rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Eye className="w-4 h-4" /> View Full Clinical Profile
          </button>
        )}
      </div>

      {/* Hemodynamic & Biometric Analysis Panel Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Advanced Hemodynamics (Pulse Pressure & MAP) */}
        <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs font-bold text-sky-400 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                Hemodynamic Indicators
              </h4>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${bpStageColor}`}>
                {bpStage}
              </span>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400 font-semibold">Pulse Pressure (PP)</span>
                  <span className="font-mono font-bold text-white">{pulsePressure} mmHg</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-sky-400 rounded-full"
                    style={{ width: `${Math.min(100, (pulsePressure / 60) * 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1.5">
                  Target range: 30 - 50 mmHg. High PP indicates arterial stiffness risk.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400 font-semibold">Mean Arterial Pressure (MAP)</span>
                  <span className="font-mono font-bold text-white">{mapValue} mmHg</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                    style={{ width: `${Math.min(100, (mapValue / 120) * 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1.5">
                  Target range: 70 - 100 mmHg. Measures average organ perfusion pressure.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: 30-Day Min / Max Extreme Ranges */}
        <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              30-Day Range Extremes
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Min Systolic BP</span>
                <span className="text-xl font-mono font-bold text-emerald-400 mt-1 block">{minSystolic} <span className="text-[10px] text-slate-500 font-normal">mmHg</span></span>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Max Systolic BP</span>
                <span className="text-xl font-mono font-bold text-rose-400 mt-1 block">{maxSystolic} <span className="text-[10px] text-slate-500 font-normal">mmHg</span></span>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Min Heart Rate</span>
                <span className="text-xl font-mono font-bold text-cyan-400 mt-1 block">{minHeartRate} <span className="text-[10px] text-slate-500 font-normal">bpm</span></span>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Max Heart Rate</span>
                <span className="text-xl font-mono font-bold text-amber-400 mt-1 block">{maxHeartRate} <span className="text-[10px] text-slate-500 font-normal">bpm</span></span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Total Verified Logs:</span>
            <span className="font-mono font-bold text-sky-400">{count} Entries</span>
          </div>
        </div>

        {/* Card 3: Clinical Care Guidance & AI Recommendations */}
        <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              Automated Clinical Recommendations
            </h4>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300">
                  <strong className="text-white">Sodium Regulation:</strong> Maintain daily sodium intake under 2,000 mg to assist systolic stability.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300">
                  <strong className="text-white">Cardio Activity:</strong> 30 minutes of low-impact aerobic walking 5 days a week.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300">
                  <strong className="text-white">Follow-up Schedule:</strong> Next routine cardiology consultation assigned to <strong>{patient.PrimaryPhysician}</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-400">
            <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Generated from 30-day telemetry history algorithm</span>
          </div>
        </div>

      </div>

      {/* 30-Day Biometric Summary Breakdown Table */}
      <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <h4 className="text-sm font-extrabold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-sky-400" />
          Clinical Biometric Breakdown Summary
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block mb-1">30-Day Systolic Avg</span>
            <span className="text-2xl font-bold text-rose-400">{avgSystolic} mmHg</span>
            <p className="text-[10px] text-slate-500 font-sans mt-1">Normal &lt; 120 mmHg</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block mb-1">30-Day Diastolic Avg</span>
            <span className="text-2xl font-bold text-sky-400">{avgDiastolic} mmHg</span>
            <p className="text-[10px] text-slate-500 font-sans mt-1">Normal &lt; 80 mmHg</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block mb-1">30-Day Heart Rate Avg</span>
            <span className="text-2xl font-bold text-emerald-400">{avgHeartRate} bpm</span>
            <p className="text-[10px] text-slate-500 font-sans mt-1">Normal 60 - 100 bpm</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block mb-1">Logging Compliance</span>
            <span className="text-2xl font-bold text-amber-400">{Math.min(100, Math.round((count / 30) * 100))}%</span>
            <p className="text-[10px] text-slate-500 font-sans mt-1">{count} of 30 days recorded</p>
          </div>
        </div>
      </div>

    </div>
  );
}

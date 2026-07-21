import React, { useState } from "react";
import { Patient } from "../types";
import { User, FileText, Eye, Search, Stethoscope, ChevronRight, Activity } from "lucide-react";

interface PatientSelectorProps {
  patients: Patient[];
  selectedPatientId: number;
  onSelectPatient: (id: number) => void;
  onViewProfile?: (patient: Patient) => void;
}

export default function PatientSelector({
  patients,
  selectedPatientId,
  onSelectPatient,
  onViewProfile,
}: PatientSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPatients = patients.filter(
    (p) =>
      p.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.Diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.Id.toString().includes(searchTerm)
  );

  return (
    <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl p-6 mb-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-sky-400" />
            Active Patient Roster
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Select a patient profile to review daily health telemetry &amp; records</p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patient or diagnosis..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2 text-xs font-semibold text-white placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
          />
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {filteredPatients.map((p) => {
          const isSelected = p.Id === selectedPatientId;
          const initials = p.Name.split(" ").map((n) => n[0]).join("");

          return (
            <button
              key={p.Id}
              id={`patient-btn-${p.Id}`}
              onClick={() => {
                if (isSelected && onViewProfile) {
                  onViewProfile(p);
                } else {
                  onSelectPatient(p.Id);
                }
              }}
              className={`text-left p-5 rounded-2xl border transition-all duration-200 relative overflow-hidden group cursor-pointer ${
                isSelected
                  ? "border-sky-500 bg-gradient-to-b from-sky-950/40 via-slate-900 to-slate-950 ring-1 ring-sky-500/40 shadow-lg shadow-sky-500/10"
                  : "border-slate-800/80 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/80"
              }`}
            >
              {/* Active Badge */}
              {isSelected && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-sky-500 to-cyan-500 text-white px-2.5 py-0.5 text-[9px] font-extrabold rounded-bl-xl flex items-center gap-1 shadow-md shadow-sky-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  ACTIVE TELEMETRY
                </div>
              )}

              <div className="flex items-start gap-3.5">
                {/* Avatar Badge */}
                <div
                  className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 transition-transform group-hover:scale-105 ${
                    isSelected
                      ? "bg-gradient-to-tr from-sky-500 to-cyan-400 text-white shadow-lg shadow-sky-500/30 border border-sky-300/30"
                      : "bg-slate-800 text-slate-300 border border-slate-700/60"
                  }`}
                >
                  {initials}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-white text-base truncate flex items-center gap-1.5">
                    {p.Name}
                    {isSelected && (
                      <Eye className="w-3.5 h-3.5 text-sky-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                    <span>{p.Age} yrs</span>
                    <span>&bull;</span>
                    <span>{p.Gender}</span>
                    <span>&bull;</span>
                    <span className="font-mono text-[10px] bg-slate-950 px-1.5 py-0.5 rounded text-sky-400 border border-slate-800">
                      ID: #{p.Id}
                    </span>
                  </div>

                  {/* Diagnosis Tag */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <Activity className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="truncate font-semibold text-slate-200">{p.Diagnosis}</span>
                    </div>
                    {p.DiseaseType && (
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider shrink-0 ${
                          p.DiseaseType === "Chronic"
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                            : p.DiseaseType === "Acute"
                            ? "bg-rose-500/10 text-rose-300 border-rose-500/30"
                            : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                        }`}
                      >
                        {p.DiseaseType}
                      </span>
                    )}
                  </div>

                  {/* Meta details */}
                  <div className="mt-2 text-[10px] text-slate-400 font-medium truncate">
                    Dr. <strong className="text-slate-300">{p.PrimaryPhysician}</strong> &bull; {p.Weight}
                  </div>

                  {isSelected && (
                    <div className="mt-3 pt-2 border-t border-dashed border-sky-500/30 flex items-center justify-between text-xs text-sky-400 font-bold group-hover:text-sky-300 transition">
                      <span>View Full Profile</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

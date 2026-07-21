import React, { useState, useEffect } from "react";
import { Patient, PatientVital } from "../types";
import { 
  User, Calendar, Heart, Activity, Search, ArrowUpDown, 
  ChevronDown, ChevronUp, AlertCircle, RefreshCw, FileText,
  Phone, HeartHandshake, ShieldAlert, Eye
} from "lucide-react";

interface MedicalRecordsViewProps {
  patients: Patient[];
  onViewDigitalProfile?: (patient: Patient) => void;
}

export default function MedicalRecordsView({ patients, onViewDigitalProfile }: MedicalRecordsViewProps) {
  const [allVitals, setAllVitals] = useState<Record<number, PatientVital[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  
  // Sorting state for Patient Names
  const [patientSort, setPatientSort] = useState<"name_asc" | "name_desc" | "id_asc">("name_asc");
  
  // Sorting state for Records
  const [recordSort, setRecordSort] = useState<"old_to_new" | "new_to_old">("old_to_new");

  // Expanded patient rows/cards
  const [expandedPatientId, setExpandedPatientId] = useState<number | null>(null);

  const fetchAllVitals = () => {
    setLoading(true);
    setError(null);
    
    Promise.all(
      patients.map((p) =>
        fetch(`/api/vitals/${p.Id}/monthly`)
          .then((res) => {
            if (!res.ok) {
              if (res.status === 404) return { patientId: p.Id, vitals: [] };
              throw new Error(`Failed to load vitals for ${p.Name}`);
            }
            return res.json().then((vitals: PatientVital[]) => ({ patientId: p.Id, vitals }));
          })
          .catch(() => ({ patientId: p.Id, vitals: [] }))
      )
    )
      .then((results) => {
        const recordsMap: Record<number, PatientVital[]> = {};
        results.forEach((res) => {
          recordsMap[res.patientId] = res.vitals;
        });
        setAllVitals(recordsMap);
        setLoading(false);
        if (patients.length > 0 && expandedPatientId === null) {
          setExpandedPatientId(patients[0].Id);
        }
      })
      .catch((err) => {
        setError(err.message || "Could not retrieve medical directory");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (patients.length > 0) {
      fetchAllVitals();
    } else {
      setLoading(false);
    }
  }, [patients]);

  const getSortedPatients = () => {
    let list = [...patients];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(
        (p) => 
          p.Name.toLowerCase().includes(query) || 
          p.Diagnosis.toLowerCase().includes(query) ||
          p.PrimaryPhysician.toLowerCase().includes(query)
      );
    }

    if (patientSort === "name_asc") {
      list.sort((a, b) => a.Name.localeCompare(b.Name));
    } else if (patientSort === "name_desc") {
      list.sort((a, b) => b.Name.localeCompare(a.Name));
    } else if (patientSort === "id_asc") {
      list.sort((a, b) => a.Id - b.Id);
    }
    
    return list;
  };

  const sortedPatientsList = getSortedPatients();

  return (
    <div className="space-y-6 text-white">
      {/* Search & Sort Controls Card */}
      <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-400" />
              Clinical Medical Directory
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Access entire chronological histories &amp; verified health logs of registered patient profiles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patient name, diagnosis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 w-full md:w-64"
              />
            </div>

            {/* Sort Patient Selection */}
            <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-2 border border-slate-800 rounded-xl text-xs font-bold text-slate-300">
              <span className="text-slate-400">Patients:</span>
              <select
                value={patientSort}
                onChange={(e) => setPatientSort(e.target.value as any)}
                className="bg-transparent focus:outline-none text-sky-400 font-bold cursor-pointer"
              >
                <option value="name_asc" className="bg-slate-900">Name: A &rarr; Z</option>
                <option value="name_desc" className="bg-slate-900">Name: Z &rarr; A</option>
                <option value="id_asc" className="bg-slate-900">Registration ID</option>
              </select>
            </div>

            {/* Sort Records Selection */}
            <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-2 border border-slate-800 rounded-xl text-xs font-bold text-slate-300">
              <span className="text-slate-400">Order:</span>
              <select
                value={recordSort}
                onChange={(e) => setRecordSort(e.target.value as any)}
                className="bg-transparent focus:outline-none text-sky-400 font-bold cursor-pointer"
              >
                <option value="old_to_new" className="bg-slate-900">Old &rarr; New (Chronological)</option>
                <option value="new_to_old" className="bg-slate-900">New &rarr; Old (Reverse)</option>
              </select>
            </div>

            <button 
              onClick={fetchAllVitals}
              className="p-2 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl transition-all cursor-pointer text-slate-400 hover:text-white"
              title="Refresh Directory"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Records List */}
      {loading ? (
        <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-20 text-center text-slate-400">
          <Activity className="w-10 h-10 text-sky-400 animate-spin mx-auto mb-3" />
          <p className="font-bold text-white">Loading Clinical Database Directory</p>
          <p className="text-xs text-slate-400 mt-1">Retrieving logs, demographics and clinical histories...</p>
        </div>
      ) : error ? (
        <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-12 text-center text-rose-400">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <p className="font-bold">Database Query Failure</p>
          <p className="text-xs text-rose-300 mt-1">{error}</p>
          <button 
            onClick={fetchAllVitals}
            className="mt-4 px-4 py-2 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-bold hover:bg-rose-500/30 transition cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      ) : sortedPatientsList.length === 0 ? (
        <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-16 text-center text-slate-400">
          <User className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="font-bold text-white">No Matching Patients Found</p>
          <p className="text-xs text-slate-500 mt-1">Try adjusting your search filters or add a new patient profile.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedPatientsList.map((patient) => {
            const rawVitals = allVitals[patient.Id] || [];
            const vitalsList = [...rawVitals];
            
            // Sort vitals per record order
            if (recordSort === "old_to_new") {
              vitalsList.sort((a, b) => new Date(a.DateLogged).getTime() - new Date(b.DateLogged).getTime());
            } else {
              vitalsList.sort((a, b) => new Date(b.DateLogged).getTime() - new Date(a.DateLogged).getTime());
            }

            const isExpanded = expandedPatientId === patient.Id;
            const initials = patient.Name.split(" ").map(n => n[0]).join("");

            return (
              <div 
                key={patient.Id}
                className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-xl overflow-hidden transition-all duration-200"
              >
                {/* Patient Row Header */}
                <div 
                  onClick={() => setExpandedPatientId(isExpanded ? null : patient.Id)}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-sky-500/20">
                      {initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-white text-base">{patient.Name}</h4>
                        <span className="font-mono text-[10px] bg-slate-950 text-sky-400 border border-slate-800 px-2 py-0.5 rounded-md font-semibold">
                          #{patient.Id}
                        </span>
                        {patient.DiseaseType && (
                          <span className="text-[9px] font-bold text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-full uppercase">
                            {patient.DiseaseType}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {patient.Age} yrs &bull; {patient.Gender} &bull; Physician: <span className="font-bold text-slate-200">{patient.PrimaryPhysician}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <span className="text-xs font-mono font-bold text-slate-300">
                        {vitalsList.length} Logged Entries
                      </span>
                      <p className="text-[10px] text-slate-400">
                        {recordSort === "old_to_new" ? "Chronological Order (Old → New)" : "Reverse Chronological (New → Old)"}
                      </p>
                    </div>

                    {onViewDigitalProfile && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDigitalProfile(patient);
                        }}
                        className="px-3 py-1.5 bg-sky-500/10 border border-sky-500/30 hover:bg-sky-500/20 text-sky-300 font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Profile
                      </button>
                    )}

                    <div className="p-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-sky-400" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details & Table */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/60 p-6 space-y-5 animate-in fade-in duration-200">
                    
                    {/* Demographics Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Diagnosis</span>
                        <span className="font-semibold text-slate-200">{patient.Diagnosis}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Weight</span>
                        <span className="font-semibold text-slate-200">{patient.Weight || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">DOB</span>
                        <span className="font-semibold text-slate-200">{patient.DateOfBirth || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Emergency</span>
                        <span className="font-bold text-rose-400">{patient.EmergencyContact || "N/A"}</span>
                      </div>
                    </div>

                    {/* Table of Vital Records */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-sky-400" />
                          Chronological Vital Sign Records ({recordSort === "old_to_new" ? "Oldest → Newest" : "Newest → Oldest"})
                        </h5>
                      </div>

                      {vitalsList.length === 0 ? (
                        <div className="p-6 bg-slate-900 border border-dashed border-slate-800 rounded-2xl text-center text-slate-500 text-xs">
                          No daily vital logs registered for this patient yet.
                        </div>
                      ) : (
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                              <tr>
                                <th className="py-3 px-4"># Log ID</th>
                                <th className="py-3 px-4">Date Logged</th>
                                <th className="py-3 px-4">Heart Rate</th>
                                <th className="py-3 px-4">Blood Pressure</th>
                                <th className="py-3 px-4">Clinical Condition</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800 font-mono">
                              {vitalsList.map((v, idx) => {
                                const isElevated = v.BloodPressureSystolic > 130;
                                const dateStr = new Date(v.DateLogged).toLocaleString(undefined, {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                });

                                return (
                                  <tr key={v.Id || idx} className="hover:bg-slate-800/50 transition">
                                    <td className="py-3 px-4 font-bold text-slate-400">#{v.Id || idx + 1}</td>
                                    <td className="py-3 px-4 text-slate-200 font-sans font-medium">{dateStr}</td>
                                    <td className="py-3 px-4 text-emerald-400 font-bold">
                                      {v.HeartRate} <span className="text-[10px] text-slate-500 font-normal">bpm</span>
                                    </td>
                                    <td className="py-3 px-4 text-white font-bold">
                                      {v.BloodPressureSystolic} / {v.BloodPressureDiastolic} <span className="text-[10px] text-slate-500 font-normal">mmHg</span>
                                    </td>
                                    <td className="py-3 px-4 font-sans">
                                      {isElevated ? (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-full">
                                          Elevated BP
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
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
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

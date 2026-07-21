import React, { useState } from "react";
import { PlusCircle, Activity, Heart, RefreshCw, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";

interface AddVitalFormProps {
  patientId: number;
  patientName: string;
  onSuccess: () => void;
}

export default function AddVitalForm({ patientId, patientName, onSuccess }: AddVitalFormProps) {
  const [heartRate, setHeartRate] = useState("72");
  const [systolic, setSystolic] = useState("120");
  const [diastolic, setDiastolic] = useState("80");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Live health classification calculation
  const sysNum = parseInt(systolic, 10) || 0;
  const diaNum = parseInt(diastolic, 10) || 0;
  const hrNum = parseInt(heartRate, 10) || 0;

  const isElevatedBP = sysNum > 130 || diaNum > 80;
  const isOptimalHR = hrNum >= 60 && hrNum <= 100;

  const handleQuickPreset = (sys: string, dia: string, hr: string) => {
    setSystolic(sys);
    setDiastolic(dia);
    setHeartRate(hr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/vitals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          PatientId: patientId,
          HeartRate: heartRate,
          BloodPressureSystolic: systolic,
          BloodPressureDiastolic: diastolic,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to log daily vital signs");
      }

      setMessage({
        type: "success",
        text: `Daily telemetry successfully logged for ${patientName}!`,
      });
      
      onSuccess();
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "An error occurred while submitting data.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl p-6 relative overflow-hidden text-white">
      {/* Accent Header Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-cyan-400" />

      <div className="flex items-center justify-between mb-1">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-sky-400" />
          Log Daily Telemetry
        </h3>
        <span className="text-[10px] font-mono text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 font-bold">
          ID: #{patientId}
        </span>
      </div>
      <p className="text-xs text-slate-400 mb-5">
        Record biometric vital indicators for <strong className="text-slate-200">{patientName}</strong>
      </p>

      {/* Preset Quick Fill Chips */}
      <div className="mb-4 p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-1.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Quick Preset Log Values:
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleQuickPreset("118", "78", "72")}
            className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 rounded-xl transition cursor-pointer"
          >
            Optimal (118/78, 72 bpm)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset("138", "88", "84")}
            className="text-[11px] font-bold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 px-2.5 py-1 rounded-xl transition cursor-pointer"
          >
            Elevated (138/88, 84 bpm)
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Heart Rate Input */}
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-emerald-400" />
              Heart Rate (bpm)
            </span>
            <span className={`text-[10px] font-bold ${isOptimalHR ? "text-emerald-400" : "text-amber-400"}`}>
              {isOptimalHR ? "Optimal Range" : "Outside Normal Range"}
            </span>
          </label>
          <div className="relative">
            <input
              type="number"
              min="30"
              max="250"
              required
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 rounded-xl py-3 px-3.5 text-sm font-mono font-bold text-white transition outline-none"
              placeholder="e.g. 72"
            />
            <span className="absolute right-3.5 top-3 text-xs text-slate-500 font-semibold">
              bpm
            </span>
          </div>
        </div>

        {/* Blood Pressure Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-rose-400" />
              Systolic (mmHg)
            </label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="250"
                required
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 rounded-xl py-3 px-3.5 text-sm font-mono font-bold text-white transition outline-none"
                placeholder="e.g. 120"
              />
              <span className="absolute right-3.5 top-3 text-xs text-slate-500 font-semibold">
                sys
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              Diastolic (mmHg)
            </label>
            <div className="relative">
              <input
                type="number"
                min="30"
                max="180"
                required
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 rounded-xl py-3 px-3.5 text-sm font-mono font-bold text-white transition outline-none"
                placeholder="e.g. 80"
              />
              <span className="absolute right-3.5 top-3 text-xs text-slate-500 font-semibold">
                dia
              </span>
            </div>
          </div>
        </div>

        {/* Live Status Classification Pill */}
        <div className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
          isElevatedBP ? "bg-rose-500/10 border-rose-500/30 text-rose-300" : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
        }`}>
          <span className="flex items-center gap-1.5">
            {isElevatedBP ? <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            Status: {isElevatedBP ? "Stage 1 / Elevated Blood Pressure" : "Normal Biometric Range"}
          </span>
          <span className="font-mono text-[10px] uppercase">Live Check</span>
        </div>

        {message && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold border ${
              message.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          type="submit"
          id="btn-log-vitals"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white py-3.5 px-4 rounded-xl text-xs font-bold transition-all shadow-lg shadow-sky-500/25 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Logging Telemetry...
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              Submit Daily Telemetry Log
            </>
          )}
        </button>
      </form>
    </div>
  );
}

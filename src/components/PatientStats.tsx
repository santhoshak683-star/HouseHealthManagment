import React, { useState } from "react";
import { PatientVital } from "../types";
import { Heart, Activity, CheckCircle2, TrendingUp, AlertTriangle } from "lucide-react";

interface PatientStatsProps {
  vitals: PatientVital[];
}

export default function PatientStats({ vitals }: PatientStatsProps) {
  const count = vitals.length;
  if (count === 0) return null;

  // Calculate averages
  const avgHeartRate = Math.round(
    vitals.reduce((acc, v) => acc + v.HeartRate, 0) / count
  );
  const avgSystolic = Math.round(
    vitals.reduce((acc, v) => acc + v.BloodPressureSystolic, 0) / count
  );
  const avgDiastolic = Math.round(
    vitals.reduce((acc, v) => acc + v.BloodPressureDiastolic, 0) / count
  );

  const elevatedLogs = vitals.filter((v) => v.BloodPressureSystolic > 130);
  const elevatedPercentage = Math.round((elevatedLogs.length / count) * 100);
  const complianceRate = Math.min(100, Math.round((count / 30) * 100));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
      
      {/* 1. Avg Blood Pressure */}
      <div
        className="bg-slate-900/85 backdrop-blur-2xl p-5 rounded-2xl border border-slate-800 shadow-xl hover:border-rose-500/40 hover:shadow-rose-500/10 transition-all duration-200 relative overflow-hidden group"
        style={{ perspective: "1000px" }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-pink-500" />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 group-hover:scale-110 transition-transform">
              <Activity className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Blood Pressure</p>
          </div>
          {avgSystolic > 130 ? (
            <span className="text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Elevated
            </span>
          ) : (
            <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
              Normal
            </span>
          )}
        </div>
        <div className="flex items-baseline justify-between">
          <p className="text-3xl font-black text-white tracking-tight font-mono">
            {avgSystolic}/{avgDiastolic} <span className="text-xs font-normal text-slate-400">mmHg</span>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Target: &lt;120/80 mmHg</span>
          <span className="font-semibold text-rose-400">30-Day Avg</span>
        </div>
      </div>

      {/* 2. Avg Heart Rate */}
      <div
        className="bg-slate-900/85 backdrop-blur-2xl p-5 rounded-2xl border border-slate-800 shadow-xl hover:border-emerald-500/40 hover:shadow-emerald-500/10 transition-all duration-200 relative overflow-hidden group"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
              <Heart className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Heart Rate</p>
          </div>
          {avgHeartRate >= 60 && avgHeartRate <= 100 ? (
            <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
              Optimal
            </span>
          ) : (
            <span className="text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
              Irregular
            </span>
          )}
        </div>
        <div className="flex items-baseline justify-between">
          <p className="text-3xl font-black text-white tracking-tight font-mono">
            {avgHeartRate} <span className="text-xs font-normal text-slate-400">bpm</span>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Normal: 60 - 100 bpm</span>
          <span className="font-semibold text-emerald-400 flex items-center gap-0.5">
            <CheckCircle2 className="w-3 h-3" /> Steady Stream
          </span>
        </div>
      </div>

      {/* 3. BP Elevation Ratio */}
      <div
        className="bg-slate-900/85 backdrop-blur-2xl p-5 rounded-2xl border border-slate-800 shadow-xl hover:border-amber-500/40 hover:shadow-amber-500/10 transition-all duration-200 relative overflow-hidden group"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Elevated Ratio</p>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
            elevatedPercentage > 30 
              ? "text-rose-400 bg-rose-500/10 border-rose-500/30" 
              : "text-sky-400 bg-sky-500/10 border-sky-500/30"
          }`}>
            {elevatedPercentage > 30 ? "High Frequency" : "Low Risk"}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <p className="text-3xl font-black text-white tracking-tight font-mono">
            {elevatedPercentage}% <span className="text-xs font-normal text-slate-400">Readings</span>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div 
              className={`h-full rounded-full ${elevatedPercentage > 30 ? "bg-rose-500" : "bg-sky-500"}`}
              style={{ width: `${Math.max(5, elevatedPercentage)}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">{elevatedLogs.length}/{count} Logs</span>
        </div>
      </div>

      {/* 4. Logging Compliance */}
      <div
        className="bg-slate-900/85 backdrop-blur-2xl p-5 rounded-2xl border border-slate-800 shadow-xl hover:border-sky-500/40 hover:shadow-sky-500/10 transition-all duration-200 relative overflow-hidden group"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-500" />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Compliance Rate</p>
          </div>
          <span className="text-sky-400 bg-sky-500/10 border border-sky-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
            {complianceRate === 100 ? "Perfect" : "Active"}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <p className="text-3xl font-black text-white tracking-tight font-mono">
            {complianceRate}% <span className="text-xs font-normal text-slate-400">Logs</span>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full"
              style={{ width: `${complianceRate}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-sky-400 font-mono">{count} Days</span>
        </div>
      </div>

    </div>
  );
}

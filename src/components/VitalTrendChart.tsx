import React, { useState } from "react";
import { PatientVital } from "../types";
import { Activity, Heart, Calendar, Zap, AlertCircle } from "lucide-react";

interface VitalTrendChartProps {
  vitals: PatientVital[];
}

export default function VitalTrendChart({ vitals }: VitalTrendChartProps) {
  const [activeMetric, setActiveMetric] = useState<"bp" | "hr" | "all">("all");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const sortedVitals = [...vitals].sort(
    (a, b) => new Date(a.DateLogged).getTime() - new Date(b.DateLogged).getTime()
  );

  const dataPointsCount = sortedVitals.length;

  if (dataPointsCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-dashed border-slate-800 rounded-3xl bg-slate-900/60 text-slate-400">
        <Activity className="w-8 h-8 text-slate-600 mb-2" />
        <p className="text-sm font-semibold">No telemetry records available for this period.</p>
        <p className="text-xs text-slate-500">Log a new daily vital record to populate trends.</p>
      </div>
    );
  }

  // Svg dimensions
  const width = 800;
  const height = 280;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 40;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const yMin = 40;
  const yMax = 180;

  const getX = (index: number) => {
    if (dataPointsCount <= 1) return paddingLeft + chartWidth / 2;
    return paddingLeft + (index / (dataPointsCount - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const ratio = (val - yMin) / (yMax - yMin);
    return paddingTop + chartHeight - ratio * chartHeight;
  };

  // Generate path points
  const sysPoints = sortedVitals.map((v, i) => `${getX(i)},${getY(v.BloodPressureSystolic)}`);
  const diaPoints = sortedVitals.map((v, i) => `${getX(i)},${getY(v.BloodPressureDiastolic)}`);
  const hrPoints = sortedVitals.map((v, i) => `${getX(i)},${getY(v.HeartRate)}`);

  const bpSystolicPath = `M ${sysPoints.join(" L ")}`;
  const bpDiastolicPath = `M ${diaPoints.join(" L ")}`;
  const hrPath = `M ${hrPoints.join(" L ")}`;

  const bpSystolicArea = `${bpSystolicPath} L ${getX(dataPointsCount - 1)},${getY(yMin)} L ${getX(0)},${getY(yMin)} Z`;
  const hrArea = `${hrPath} L ${getX(dataPointsCount - 1)},${getY(yMin)} L ${getX(0)},${getY(yMin)} Z`;

  const yTicks = [60, 90, 120, 150, 180];
  const hoveredVital = hoveredIndex !== null ? sortedVitals[hoveredIndex] : null;

  return (
    <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl p-6 mb-6">
      
      {/* Header & Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-400" />
            30-Day Biometric Telemetry Stream
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time graphical stream of blood pressure &amp; heart rate variations
          </p>
        </div>

        <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveMetric("all")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeMetric === "all" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/25" : "text-slate-400 hover:text-white"
            }`}
          >
            All Metrics
          </button>
          <button
            type="button"
            onClick={() => setActiveMetric("bp")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeMetric === "bp" ? "bg-rose-500 text-white shadow-lg shadow-rose-500/25" : "text-slate-400 hover:text-white"
            }`}
          >
            Blood Pressure
          </button>
          <button
            type="button"
            onClick={() => setActiveMetric("hr")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeMetric === "hr" ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25" : "text-slate-400 hover:text-white"
            }`}
          >
            Heart Rate
          </button>
        </div>
      </div>

      {/* Interactive SVG Chart */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[300px] overflow-visible select-none"
        >
          <defs>
            <linearGradient id="sysGradientDark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="hrGradientDark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Gridlines */}
          {yTicks.map((tick) => {
            const yPos = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={paddingLeft}
                  y1={yPos}
                  x2={width - paddingRight}
                  y2={yPos}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 10}
                  y={yPos + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono font-medium"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Elevated threshold reference line (Systolic > 130) */}
          {(activeMetric === "bp" || activeMetric === "all") && (
            <line
              x1={paddingLeft}
              y1={getY(130)}
              x2={width - paddingRight}
              y2={getY(130)}
              stroke="#f43f5e"
              strokeDasharray="6 6"
              strokeWidth="1.5"
              opacity="0.6"
            />
          )}

          {/* Area Fills */}
          {(activeMetric === "bp" || activeMetric === "all") && (
            <path d={bpSystolicArea} fill="url(#sysGradientDark)" />
          )}
          {(activeMetric === "hr" || activeMetric === "all") && (
            <path d={hrArea} fill="url(#hrGradientDark)" />
          )}

          {/* Lines */}
          {(activeMetric === "bp" || activeMetric === "all") && (
            <>
              <path
                d={bpSystolicPath}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={bpDiastolicPath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="3 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {(activeMetric === "hr" || activeMetric === "all") && (
            <path
              d={hrPath}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points */}
          {sortedVitals.map((v, i) => {
            const x = getX(i);
            const sysY = getY(v.BloodPressureSystolic);
            const diaY = getY(v.BloodPressureDiastolic);
            const hrY = getY(v.HeartRate);
            const isHovered = hoveredIndex === i;

            return (
              <g
                key={v.Id || i}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {/* Vertical hover line */}
                {isHovered && (
                  <line
                    x1={x}
                    y1={paddingTop}
                    x2={x}
                    y2={height - paddingBottom}
                    stroke="#0ea5e9"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}

                {/* Systolic Point */}
                {(activeMetric === "bp" || activeMetric === "all") && (
                  <circle
                    cx={x}
                    cy={sysY}
                    r={isHovered ? "6" : "4"}
                    className="fill-rose-500 stroke-slate-900 stroke-2 transition-all"
                  />
                )}

                {/* Diastolic Point */}
                {(activeMetric === "bp" || activeMetric === "all") && (
                  <circle
                    cx={x}
                    cy={diaY}
                    r={isHovered ? "5" : "3"}
                    className="fill-sky-400 stroke-slate-900 stroke-2 transition-all"
                  />
                )}

                {/* Heart Rate Point */}
                {(activeMetric === "hr" || activeMetric === "all") && (
                  <circle
                    cx={x}
                    cy={hrY}
                    r={isHovered ? "6" : "4"}
                    className="fill-emerald-400 stroke-slate-900 stroke-2 transition-all"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Card */}
        {hoveredVital && hoveredIndex !== null && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 bg-slate-950 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-slate-800 text-xs flex items-center gap-4 animate-in fade-in duration-150 z-20"
          >
            <div className="font-mono text-slate-400">
              {new Date(hoveredVital.DateLogged).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </div>
            <div className="flex items-center gap-3 font-mono">
              <span className="flex items-center gap-1 font-bold text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> BP: {hoveredVital.BloodPressureSystolic}/{hoveredVital.BloodPressureDiastolic} mmHg
              </span>
              <span className="flex items-center gap-1 font-bold text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> HR: {hoveredVital.HeartRate} bpm
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-300">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-rose-500 rounded-full" />
            <span>Systolic BP</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-sky-400 rounded-full" />
            <span>Diastolic BP</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-emerald-400 rounded-full" />
            <span>Heart Rate</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 flex items-center gap-1">
          <Zap className="w-3 h-3 text-sky-400" /> Hover data points for explicit daily logs
        </div>
      </div>

    </div>
  );
}

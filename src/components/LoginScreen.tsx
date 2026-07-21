import React, { useState, useEffect } from "react";
import { Activity, Shield, User, Lock, ArrowRight, AlertCircle, Eye, EyeOff, Mail, HeartPulse, ShieldCheck } from "lucide-react";
import { Patient } from "../types";

const medicalBg = "/assets/medical_bg.png";

interface LoginScreenProps {
  onLoginSuccess: (role: "doctor" | "patient", targetPatientId?: number) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [role, setRole] = useState<"doctor" | "patient">("doctor");
  const [patients, setPatients] = useState<Patient[]>([]);

  // Doctor fields
  const [doctorId, setDoctorId] = useState("doctor123");
  const [doctorPassword, setDoctorPassword] = useState("password123");

  // Patient fields
  const [patientGmail, setPatientGmail] = useState("sarah.jenkins@gmail.com");
  const [patientPassword, setPatientPassword] = useState("patient123");

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 3D Tilt State
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((centerY - y) / centerY) * 12; // Max 12 deg tilt
    const rotateY = ((x - centerX) / centerX) * 12;
    setTilt({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  // Fetch patient list for login matching
  useEffect(() => {
    fetch("/api/patients")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Patient[]) => setPatients(data))
      .catch((err) => console.error(err));
  }, []);

  const handleDoctorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const storedDocId = localStorage.getItem("carepulse_doc_id") || "doctor123";
      const storedDocPass = localStorage.getItem("carepulse_doc_password") || "password123";

      if (doctorId.trim() === storedDocId && doctorPassword === storedDocPass) {
        onLoginSuccess("doctor");
      } else {
        setError("Invalid User ID or Password. (Default: doctor123 / password123)");
        setLoading(false);
      }
    }, 300);
  };

  const handlePatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const email = patientGmail.trim().toLowerCase();
    if (!email) {
      setError("Please enter your Gmail address.");
      setLoading(false);
      return;
    }

    if (!email.endsWith("@gmail.com")) {
      setError("Please enter a valid Gmail address (@gmail.com).");
      setLoading(false);
      return;
    }

    if (patientPassword !== "patient123") {
      setError("Invalid password. (Default: patient123)");
      setLoading(false);
      return;
    }

    const existing = patients.find((p) => p.Email?.toLowerCase() === email);
    if (existing) {
      onLoginSuccess("patient", existing.Id);
    } else {
      try {
        const prefix = email.split("@")[0];
        const derivedName = prefix
          .split(/[._+-]+/)
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" ");

        const res = await fetch("/api/patients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Name: derivedName,
            Email: email,
            Age: 30,
            Gender: "Female",
            Diagnosis: "General Health Checkup",
            PrimaryPhysician: "Dr. Allison Vance",
            Address: "Seattle, WA",
            Weight: "65 kg",
            DateOfBirth: "1996-01-01",
            PhoneNumber: "+1 (555) 012-3456",
            MaritalStatus: "Single",
            EmergencyContact: "+1 (555) 012-9876",
            DiseaseType: "Preventive",
          }),
        });

        if (!res.ok) throw new Error("Could not create profile");
        const newPatient: Patient = await res.json();
        onLoginSuccess("patient", newPatient.Id);
      } catch (err: any) {
        setError(err.message || "Failed to create patient account.");
        setLoading(false);
      }
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center bg-no-repeat flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden selection:bg-sky-500 selection:text-white"
      style={{ backgroundImage: `url(${medicalBg})` }}
    >
      {/* Dark Blur Overlay */}
      <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" />

      {/* Ambient Glow Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* 3D Container with Perspective */}
      <div
        className="w-full max-w-md relative z-10"
        style={{ perspective: "1200px" }}
      >
        {/* Floating 3D Badge - Heart Rate (Top Left Popout) */}
        <div
          className="hidden sm:flex items-center gap-2.5 px-4 py-2.5 bg-slate-900/90 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-xl shadow-sky-950/50 text-white text-xs font-semibold absolute -top-6 -left-10 z-20 transition-transform duration-200 ease-out"
          style={{
            transform: `translate3d(-10px, -10px, 50px) rotateX(${tilt.rotateX * 0.5}deg) rotateY(${tilt.rotateY * 0.5}deg)`,
          }}
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
          </span>
          <HeartPulse className="w-4 h-4 text-rose-400" />
          <span>Vitals Monitoring Active</span>
        </div>

        {/* Floating 3D Badge - Security (Bottom Right Popout) */}
        <div
          className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-slate-900/90 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-xl text-emerald-400 text-xs font-semibold absolute -bottom-5 -right-8 z-20 transition-transform duration-200 ease-out"
          style={{
            transform: `translate3d(10px, 10px, 50px) rotateX(${tilt.rotateX * 0.5}deg) rotateY(${tilt.rotateY * 0.5}deg)`,
          }}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>256-Bit Encrypted Portal</span>
        </div>

        {/* Main Interactive 3D Card */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="bg-slate-900/85 backdrop-blur-2xl rounded-3xl border border-slate-700/70 p-8 shadow-2xl space-y-6 transition-transform duration-200 ease-out transform-gpu cursor-default"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
            boxShadow: `${-tilt.rotateY * 3}px ${tilt.rotateX * 3 + 25}px 50px rgba(14, 165, 233, 0.25), 0 20px 40px rgba(0, 0, 0, 0.6)`,
          }}
        >
          {/* Header */}
          <div
            className="text-center space-y-2"
            style={{ transform: "translateZ(35px)" }}
          >
            <div className="inline-flex h-14 w-14 bg-gradient-to-tr from-sky-500 to-cyan-400 rounded-2xl items-center justify-center text-white shadow-lg shadow-sky-500/30 mb-1 border border-sky-300/30">
              <Activity className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">CarePulse</h1>
            <p className="text-xs font-medium text-slate-400">Clinical Telemetry &amp; Patient Portal</p>
          </div>

          {/* Role Selector Tabs */}
          <div
            className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800"
            style={{ transform: "translateZ(25px)" }}
          >
            <button
              type="button"
              onClick={() => {
                setRole("doctor");
                setError(null);
              }}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === "doctor"
                  ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Shield className="w-4 h-4" />
              Doctor
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("patient");
                setError(null);
              }}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === "patient"
                  ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <User className="w-4 h-4" />
              Patient
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div
              className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs font-semibold text-rose-300 flex items-center gap-2.5"
              style={{ transform: "translateZ(30px)" }}
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Doctor Form */}
          {role === "doctor" ? (
            <form
              onSubmit={handleDoctorSubmit}
              className="space-y-4"
              style={{ transform: "translateZ(30px)" }}
            >
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  User ID
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm font-semibold text-white placeholder-slate-600 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                    placeholder="doctor123"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={doctorPassword}
                    onChange={(e) => setDoctorPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-sm font-semibold text-white placeholder-slate-600 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white font-bold rounded-xl text-sm transition-all duration-200 shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{ transform: "translateZ(10px)" }}
              >
                {loading ? "Authenticating..." : "Sign In to Workspace"}
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Quick Demo Hint */}
              <div className="pt-2 text-center text-xs text-slate-400">
                Demo Login:{" "}
                <button
                  type="button"
                  onClick={() => {
                    setDoctorId("doctor123");
                    setDoctorPassword("password123");
                  }}
                  className="text-sky-400 hover:underline font-bold"
                >
                  doctor123 / password123
                </button>
              </div>
            </form>
          ) : (
            /* Patient Form */
            <form
              onSubmit={handlePatientSubmit}
              className="space-y-4"
              style={{ transform: "translateZ(30px)" }}
            >
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Gmail Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={patientGmail}
                    onChange={(e) => setPatientGmail(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm font-semibold text-white placeholder-slate-600 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                    placeholder="name@gmail.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={patientPassword}
                    onChange={(e) => setPatientPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-sm font-semibold text-white placeholder-slate-600 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition outline-none"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white font-bold rounded-xl text-sm transition-all duration-200 shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{ transform: "translateZ(10px)" }}
              >
                {loading ? "Accessing Workspace..." : "Access Patient Portal"}
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Quick Demo Hint */}
              <div className="pt-2 text-center text-xs text-slate-400 space-x-1">
                <span>Demo Patient:</span>
                <button
                  type="button"
                  onClick={() => {
                    setPatientGmail("sarah.jenkins@gmail.com");
                    setPatientPassword("patient123");
                  }}
                  className="text-sky-400 hover:underline font-bold"
                >
                  sarah.jenkins@gmail.com
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

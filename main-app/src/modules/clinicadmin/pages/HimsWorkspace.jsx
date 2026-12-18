import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  Calendar,
  Stethoscope,
  ClipboardList,
  Building2,
  BedDouble,
  LogOut as DischargeIcon,
  Receipt,
  BarChart3,
  Search,
  Plus,
  Activity,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  X,
  LogOut,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const ACTIVITY_DATA = [
  { date: "5 Dec", registered: 9, inpatients: 0 },
  { date: "6 Dec", registered: 10, inpatients: 0 },
  { date: "7 Dec", registered: 11, inpatients: 0 },
  { date: "8 Dec", registered: 12, inpatients: 0 },
  { date: "9 Dec", registered: 13, inpatients: 0 },
  { date: "10 Dec", registered: 14, inpatients: 0 },
  { date: "11 Dec", registered: 15, inpatients: 1 },
  { date: "12 Dec", registered: 16, inpatients: 0 },
  { date: "13 Dec", registered: 17, inpatients: 0 },
  { date: "14 Dec", registered: 18, inpatients: 0 },
  { date: "15 Dec", registered: 18, inpatients: 12 },
  { date: "16 Dec", registered: 18, inpatients: 12 },
  { date: "17 Dec", registered: 23, inpatients: 12 },
  { date: "18 Dec", registered: 23, inpatients: 12 },
];

const INITIAL_PATIENTS = [
  { id: "MC-1021", name: "Aarav Patel", age: 34, gender: "Male", phone: "+91 98765 43210", status: "Admitted", ward: "General - G2" },
  { id: "MC-1022", name: "Priya Nair", age: 29, gender: "Female", phone: "+91 98234 56789", status: "Outpatient", ward: "-" },
  { id: "MC-1023", name: "Rohan Deshmukh", age: 52, gender: "Male", phone: "+91 97654 32109", status: "Admitted", ward: "Intensive care - I1" },
  { id: "MC-1024", name: "Sneha Kulkarni", age: 41, gender: "Female", phone: "+91 99887 76655", status: "Admitted", ward: "Private - P3" },
  { id: "MC-1025", name: "Vikram Singh", age: 63, gender: "Male", phone: "+91 91234 56780", status: "Discharged", ward: "-" },
];

const INITIAL_APPOINTMENTS = [
  { id: "APT-301", patient: "Priya Nair", doctor: "Dr. Arjun Mehta", department: "Cardiology", time: "10:30 AM", status: "Scheduled" },
  { id: "APT-302", patient: "Kavita Joshi", doctor: "Dr. Neha Kapoor", department: "General Medicine", time: "11:15 AM", status: "Checked in" },
  { id: "APT-303", patient: "Suresh Iyer", doctor: "Dr. Arjun Mehta", department: "Cardiology", time: "12:00 PM", status: "Scheduled" },
];

const DOCTORS = [
  { id: "DOC-01", name: "Dr. Arjun Mehta", specialty: "Cardiology", status: "Available", patientsToday: 8 },
  { id: "DOC-02", name: "Dr. Neha Kapoor", specialty: "General Medicine", status: "In Consultation", patientsToday: 11 },
  { id: "DOC-03", name: "Dr. Siddharth Rao", specialty: "Orthopedics", status: "Available", patientsToday: 5 },
  { id: "DOC-04", name: "Dr. Ananya Sen", specialty: "Pediatrics", status: "On Rounds", patientsToday: 7 },
];

const INVOICES = [
  { id: "INV-881", patient: "Aarav Patel", amount: 12500.0, due: 6500.0, status: "Partial" },
  { id: "INV-882", patient: "Rohan Deshmukh", amount: 24999.79, due: 24999.79, status: "Open" },
  { id: "INV-883", patient: "Sneha Kulkarni", amount: 6500.0, due: 6500.0, status: "Open" },
  { id: "INV-884", patient: "Vikram Singh", amount: 18200.0, due: 0, status: "Paid" },
];

const WARDS = [
  {
    name: "General",
    occupied: 4,
    total: 8,
    beds: ["occupied", "available", "occupied", "available", "occupied", "available", "occupied", "available"],
  },
  {
    name: "Intensive care",
    occupied: 4,
    total: 8,
    beds: ["occupied", "available", "occupied", "available", "occupied", "offline", "occupied", "available"],
  },
  {
    name: "Private",
    occupied: 4,
    total: 8,
    beds: ["occupied", "available", "occupied", "available", "occupied", "available", "occupied", "offline"],
  },
];

const NAV_SECTIONS = [
  {
    title: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: LayoutGrid },
      { id: "patients", label: "Patients", icon: Users },
      { id: "appointments", label: "Appointments", icon: Calendar },
      { id: "doctors", label: "Doctors", icon: Stethoscope },
      { id: "consultations", label: "Consultations", icon: ClipboardList },
    ],
  },
  {
    title: "Inpatient care",
    items: [
      { id: "admissions", label: "Admissions", icon: Building2 },
      { id: "wards", label: "Wards & beds", icon: BedDouble },
      { id: "discharges", label: "Discharges", icon: DischargeIcon },
    ],
  },
  {
    title: "Finance & insights",
    items: [
      { id: "billing", label: "Billing", icon: Receipt },
      { id: "reports", label: "Reports", icon: BarChart3 },
    ],
  },
];

export default function HimsWorkspace() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);

  const [newPatient, setNewPatient] = useState({ name: "", age: "", gender: "Male", phone: "" });
  const [newAppointment, setNewAppointment] = useState({
    patient: "",
    doctor: DOCTORS[0].name,
    department: "Cardiology",
    time: "02:30 PM",
  });

  const currentUser = useMemo(() => {
    try {
      const demo = localStorage.getItem("demoUser");
      if (demo) return JSON.parse(demo);
      const user = localStorage.getItem("user");
      if (user) {
        const parsed = JSON.parse(user);
        return {
          name: parsed.name || parsed.fullName || "Aditi Sharma",
          initials: (parsed.name || "AS").slice(0, 2).toUpperCase(),
          role: localStorage.getItem("role") || "Admin",
        };
      }
    } catch {
      // fallback
    }
    return { name: "Aditi Sharma", initials: "AS", role: "Admin" };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("global-patient-search")?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients;
    const q = searchQuery.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  const handleRegisterPatient = (e) => {
    e.preventDefault();
    if (!newPatient.name.trim()) return;
    const created = {
      id: `MC-${1021 + patients.length}`,
      name: newPatient.name.trim(),
      age: Number(newPatient.age) || 30,
      gender: newPatient.gender,
      phone: newPatient.phone.trim() || "+91 90000 00000",
      status: "Outpatient",
      ward: "-",
    };
    setPatients([created, ...patients]);
    setNewPatient({ name: "", age: "", gender: "Male", phone: "" });
    setShowPatientModal(false);
  };

  const handleBookAppointment = (e) => {
    e.preventDefault();
    if (!newAppointment.patient.trim()) return;
    const created = {
      id: `APT-${301 + appointments.length}`,
      patient: newAppointment.patient.trim(),
      doctor: newAppointment.doctor,
      department: newAppointment.department,
      time: newAppointment.time,
      status: "Scheduled",
    };
    setAppointments([created, ...appointments]);
    setNewAppointment({ patient: "", doctor: DOCTORS[0].name, department: "Cardiology", time: "02:30 PM" });
    setShowAppointmentModal(false);
  };

  const handleSignOut = () => {
    localStorage.removeItem("demoUser");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const activeLabel =
    NAV_SECTIONS.flatMap((s) => s.items).find((i) => i.id === activeTab)?.label || "Overview";

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0D3B36] text-slate-200 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand */}
          <div className="px-5 py-5 flex items-center gap-2.5 border-b border-white/10">
            <div className="w-8 h-8 rounded-lg bg-[#10B981] flex items-center justify-center text-[#0D3B36]">
              <Activity className="w-5 h-5" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white tracking-tight">MediCore</span>
              <span className="text-[11px] font-semibold text-[#6EE7B7] uppercase">HIMS</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3 py-4 space-y-5">
            {NAV_SECTIONS.map((section) => (
              <div key={section.title}>
                <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {section.title}
                </p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#A7F3D0] text-[#064E3B] font-semibold"
                            : "text-slate-200 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#A7F3D0] text-[#064E3B] font-bold text-xs flex items-center justify-center shrink-0">
              {currentUser.initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser.role}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Workspace</span>
            <span>&gt;</span>
            <span className="font-semibold text-slate-900">{activeLabel}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-64 sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="global-patient-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patients..."
                className="w-full pl-9 pr-14 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 border border-slate-200 rounded px-1.5 py-0.5 bg-white">
                Ctrl K
              </span>
            </div>
            <span className="hidden md:inline-block text-xs text-slate-400">
              Live HIMS Workspace
            </span>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          {activeTab === "overview" && (
            <>
              {/* Title & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
                  <p className="text-sm text-slate-500">Friday, 18 December 2026</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowAppointmentModal(true)}
                    className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-slate-600" />
                    Book appointment
                  </button>
                  <button
                    onClick={() => setShowPatientModal(true)}
                    className="px-4 py-2 text-sm font-semibold bg-[#047857] hover:bg-[#065f46] text-white rounded-lg flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Register patient
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border-2 border-[#047857]/30 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <Users className="w-4 h-4 text-[#047857]" />
                    Registered patients
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{18 + patients.length}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {patients.length - INITIAL_PATIENTS.length} added today
                  </p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    Today&apos;s appointments
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{appointments.length}</p>
                  <p className="text-xs text-slate-400 mt-1">0 completed</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <BedDouble className="w-4 h-4 text-emerald-600" />
                    Active admissions
                  </div>
                  <p className="text-3xl font-bold text-slate-900">12</p>
                  <p className="text-xs text-slate-400 mt-1">10 available beds</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <Receipt className="w-4 h-4 text-amber-600" />
                    Outstanding dues
                  </div>
                  <p className="text-3xl font-bold text-slate-900">₹37,999.79</p>
                  <p className="text-xs text-slate-400 mt-1">6 open invoices</p>
                </div>
              </div>

              {/* Charts & Bed Occupancy */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Patient Activity */}
                <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Patient activity</h2>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#047857]" />
                          Registered patients
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6]" />
                          Inpatients
                        </span>
                      </div>
                    </div>
                    <select className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-600">
                      <option>Last 14 days</option>
                      <option>Last 7 days</option>
                    </select>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={ACTIVITY_DATA}>
                        <defs>
                          <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#047857" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#047857" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="inpGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="registered"
                          stroke="#047857"
                          strokeWidth={2}
                          fill="url(#regGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="inpatients"
                          stroke="#3B82F6"
                          strokeWidth={2}
                          fill="url(#inpGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Bed Occupancy */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-base font-bold text-slate-900">Bed occupancy</h2>
                      <button
                        onClick={() => setActiveTab("wards")}
                        className="text-xs font-medium text-[#047857] hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        View beds <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-baseline gap-2 mb-5">
                      <span className="text-3xl font-bold text-slate-900">50%</span>
                      <span className="text-xs text-slate-500">12 occupied / 10 available</span>
                    </div>

                    <div className="space-y-4">
                      {WARDS.map((ward) => (
                        <div key={ward.name}>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-medium text-slate-700">{ward.name}</span>
                            <span className="text-slate-500">
                              {ward.occupied} / {ward.total}
                            </span>
                          </div>
                          <div className="grid grid-cols-8 gap-1.5">
                            {ward.beds.map((status, idx) => (
                              <div
                                key={idx}
                                className={`h-3 rounded-sm ${
                                  status === "occupied"
                                    ? "bg-[#047857]"
                                    : status === "available"
                                    ? "bg-[#6EE7B7]"
                                    : "bg-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-4 mt-4 border-t border-slate-100 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#047857]" /> Occupied
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#6EE7B7]" /> Available
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-200" /> Offline
                    </span>
                  </div>
                </div>
              </div>

              {/* Today's Schedule & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-slate-900">Today&apos;s schedule</h2>
                    <button
                      onClick={() => setActiveTab("appointments")}
                      className="text-xs font-medium text-[#047857] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {appointments.map((apt) => (
                      <div key={apt.id} className="py-3 flex items-center justify-between text-sm">
                        <div>
                          <p className="font-semibold text-slate-900">{apt.patient}</p>
                          <p className="text-xs text-slate-500">
                            {apt.doctor} • {apt.department}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {apt.time}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                            {apt.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 mb-4">Quick actions</h2>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setShowPatientModal(true)}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium flex items-center justify-between cursor-pointer"
                    >
                      <span>Register new patient</span>
                      <Plus className="w-4 h-4 text-[#047857]" />
                    </button>
                    <button
                      onClick={() => setShowAppointmentModal(true)}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium flex items-center justify-between cursor-pointer"
                    >
                      <span>Schedule appointment</span>
                      <Calendar className="w-4 h-4 text-[#047857]" />
                    </button>
                    <button
                      onClick={() => setActiveTab("billing")}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium flex items-center justify-between cursor-pointer"
                    >
                      <span>Review open invoices</span>
                      <Receipt className="w-4 h-4 text-[#047857]" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "patients" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Patients Directory</h2>
                <button
                  onClick={() => setShowPatientModal(true)}
                  className="px-3.5 py-2 text-sm font-semibold bg-[#047857] text-white rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Register patient
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Age / Gender</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Ward</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPatients.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-700">{p.id}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{p.name}</td>
                        <td className="px-4 py-3 text-slate-600">{p.age} / {p.gender}</td>
                        <td className="px-4 py-3 text-slate-600">{p.phone}</td>
                        <td className="px-4 py-3 text-slate-600">{p.ward}</td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "appointments" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Appointments</h2>
                <button
                  onClick={() => setShowAppointmentModal(true)}
                  className="px-3.5 py-2 text-sm font-semibold bg-[#047857] text-white rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Book appointment
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {appointments.map((apt) => (
                  <div key={apt.id} className="py-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{apt.patient}</p>
                      <p className="text-xs text-slate-500">{apt.id} • {apt.doctor} • {apt.department}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-600">{apt.time}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "doctors" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DOCTORS.map((doc) => (
                <div key={doc.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.specialty} • {doc.patientsToday} patients today</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "billing" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Billing & Invoices</h2>
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                  <tr>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Due</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {INVOICES.map((inv) => (
                    <tr key={inv.id}>
                      <td className="px-4 py-3 font-medium">{inv.id}</td>
                      <td className="px-4 py-3 font-semibold">{inv.patient}</td>
                      <td className="px-4 py-3">₹{inv.amount.toFixed(2)}</td>
                      <td className="px-4 py-3">₹{inv.due.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          inv.status === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {["consultations", "admissions", "wards", "discharges", "reports"].includes(activeTab) && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-2 text-[#047857] mb-2">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="text-lg font-bold text-slate-900">{activeLabel}</h2>
              </div>
              <p className="text-sm text-slate-600">
                {activeLabel} module is active in MediCore HIMS. All records are synchronized with your hospital workspace.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Register Patient Modal */}
      {showPatientModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Register patient</h3>
              <button onClick={() => setShowPatientModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRegisterPatient} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full name"
                value={newPatient.name}
                onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Age"
                  value={newPatient.age}
                  onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <select
                  value={newPatient.gender}
                  onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Phone number"
                value={newPatient.phone}
                onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#047857] text-white text-sm font-semibold rounded-lg hover:bg-[#065f46] cursor-pointer"
              >
                Save patient
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {showAppointmentModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Book appointment</h3>
              <button onClick={() => setShowAppointmentModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBookAppointment} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Patient name"
                value={newAppointment.patient}
                onChange={(e) => setNewAppointment({ ...newAppointment, patient: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <select
                value={newAppointment.doctor}
                onChange={(e) => setNewAppointment({ ...newAppointment, doctor: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              >
                {DOCTORS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name} ({d.specialty})</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Time (e.g. 02:30 PM)"
                value={newAppointment.time}
                onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#047857] text-white text-sm font-semibold rounded-lg hover:bg-[#065f46] cursor-pointer"
              >
                Confirm appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

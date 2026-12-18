import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Headset,
  Stethoscope,
  Activity,
  LoaderCircle,
} from "lucide-react";
import { authApi } from "../../auth/api/authApi";
import { getDashboardPathForRole, normalizeRole } from "../../../shared/utils/roleRedirects";

const DEMO_ACCOUNTS = {
  Admin: {
    email: "admin@medicore.test",
    password: "password1234",
    name: "Aditi Sharma",
    initials: "AS",
    role: "Admin",
  },
  Reception: {
    email: "reception@medicore.test",
    password: "password1234",
    name: "Riya Verma",
    initials: "RV",
    role: "Reception",
  },
  Doctor: {
    email: "doctor@medicore.test",
    password: "password1234",
    name: "Dr. Arjun Mehta",
    initials: "AM",
    role: "Doctor",
  },
};

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSelectDemo = (roleKey) => {
    const account = DEMO_ACCOUNTS[roleKey];
    setSelectedDemo(roleKey);
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email address and password.");
      return;
    }

    // Check if logging in with a demo account
    const matchedDemo = Object.values(DEMO_ACCOUNTS).find(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (matchedDemo) {
      localStorage.setItem("demoUser", JSON.stringify(matchedDemo));
      localStorage.setItem("role", matchedDemo.role.toUpperCase());
      localStorage.setItem("userEmail", matchedDemo.email);
      navigate("/workspace");
      return;
    }

    // Otherwise attempt real backend authentication
    setLoading(true);
    try {
      const response = await authApi.login({
        email: email.trim(),
        password,
      });
      const role = normalizeRole(response.user?.role || response.role);
      localStorage.setItem("role", role);
      localStorage.setItem("user", JSON.stringify(response.user || {}));
      localStorage.setItem("userEmail", email.trim());
      if (response.token) {
        localStorage.setItem("token", response.token);
      }
      navigate(getDashboardPathForRole(role) || "/workspace");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Invalid credentials. Try a demo account below or check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left: Login Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-between">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-2.5 mb-8">
              <div className="w-9 h-9 rounded-lg bg-[#047857] flex items-center justify-center text-white shadow-sm">
                <Activity className="w-5 h-5" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  MediCore
                </span>
                <span className="text-xs font-semibold tracking-wider text-[#047857] uppercase">
                  HIMS
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500 mt-1.5 mb-7">
              Sign in to your hospital workspace.
            </p>

            {error && (
              <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSelectedDemo(null);
                    }}
                    placeholder="name@hospital.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857] text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#047857] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857] text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#047857] hover:bg-[#065f46] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <LoaderCircle className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Demo Account Selector */}
            <div className="mt-7">
              <div className="relative flex items-center justify-center mb-4">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-xs text-slate-400 whitespace-nowrap">
                  Use a demo account
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectDemo("Admin")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    selectedDemo === "Admin"
                      ? "border-[#047857] bg-[#ECFDF5] text-[#047857]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDemo("Reception")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    selectedDemo === "Reception"
                      ? "border-[#047857] bg-[#ECFDF5] text-[#047857]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Headset className="w-3.5 h-3.5" />
                  Reception
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDemo("Doctor")}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    selectedDemo === "Doctor"
                      ? "border-[#047857] bg-[#ECFDF5] text-[#047857]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  Doctor
                </button>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-8">
            For evaluation only. Use fictional patient data.
          </p>
        </div>

        {/* Right: Hospital Visual */}
        <div className="hidden lg:block p-4">
          <div className="relative h-full min-h-[520px] rounded-xl overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#0D9488]">
            <img
              src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80"
              alt="Modern Hospital Building"
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8">
              <p className="text-2xl font-bold text-white leading-snug">
                Hospital operations,
                <br />
                seamlessly connected.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

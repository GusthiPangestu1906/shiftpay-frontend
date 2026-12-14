import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck, KeyRound, CheckCircle2, Eye, EyeOff, UserCheck } from "lucide-react";
import { authService } from "../services/auth.service";
import loginDeskSvg from "../assets/login-desk.svg";

type AuthMode = "login" | "activate" | "totp-setup" | "totp-login";

interface TotpCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}

function TotpCodeInput({ value, onChange, autoFocus = false }: TotpCodeInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <input
      type="text"
      inputMode="numeric"
      maxLength={6}
      required
      autoFocus={autoFocus}
      placeholder={focused ? "" : "000000"}
      value={value}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      className="w-full px-4 py-3 rounded-xl bg-[#f4f5f7] border border-transparent text-center text-lg font-bold tracking-[0.4em] text-slate-800 placeholder:text-slate-300 focus:placeholder:text-transparent focus:placeholder:opacity-0 focus:outline-none focus:bg-white focus:border-[#4353e8]/40 focus:ring-2 focus:ring-[#4353e8]/20 transition"
    />
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("admin@payroll.local");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [totpSetup, setTotpSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.login(email, password, mode === "totp-login" ? totpCode : undefined);
      if (res.requiresTotp) {
        setMode("totp-login");
        setTotpCode("");
      } else if (res.token) {
        localStorage.setItem("authToken", res.token);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleActivate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.register(email, password);
      setTotpSetup({ secret: res.data.totpSecret, uri: res.data.otpauthUri });
      setTotpCode("");
      setMode("totp-setup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Activation failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyTotpSetup(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.verifyTotpSetup(email, totpCode);
      localStorage.setItem("authToken", res.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid Authenticator code");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#eceff8] p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-[28px] shadow-2xl shadow-indigo-950/10 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden">
        {/* Left Indigo Showcase Panel */}
        <div className="rounded-3xl bg-gradient-to-br from-[#616ff9] via-[#5362f2] to-[#4353e8] p-8 lg:p-10 text-white flex flex-col justify-between min-h-[420px]">
          <div className="space-y-3">
            <h2 className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
              Simplify payroll with our dashboard
            </h2>
            <p className="text-xs lg:text-sm text-indigo-100 leading-relaxed max-w-sm">
              Track employee work hours, automate salaries with RBAC guardrails, and sync cashflow effortlessly.
            </p>
          </div>

          <div className="mt-6 bg-white/95 rounded-2xl p-4 shadow-lg flex items-center justify-center">
            <img
              src={loginDeskSvg}
              alt="ShiftPay Workspace"
              className="w-full max-w-[260px] h-44 object-contain select-none"
            />
          </div>
        </div>

        {/* Right Authentication Form Panel */}
        <div className="relative flex flex-col justify-center px-6 py-8 sm:px-10 lg:px-12 overflow-hidden">
          {/* Subtle Ambient Glow Orb */}
          <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-indigo-400/15 blur-3xl" />

          {/* Brand & Heading */}
          <div className="text-center mb-7 relative z-10">
            <div className="inline-flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#4353e8] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                S
              </div>
              <span className="text-lg font-bold text-[#4353e8] tracking-tight">ShiftPay</span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              {mode === "login" && "Welcome Back"}
              {mode === "activate" && "Activate Account"}
              {mode === "totp-setup" && "Setup 2FA"}
              {mode === "totp-login" && "2FA Verification"}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {mode === "login" && "Please login to your account"}
              {mode === "activate" && "Claim your account using your registered work email"}
              {mode === "totp-setup" && "Scan QR code with Google or Microsoft Authenticator"}
              {mode === "totp-login" && "Enter the 6-digit code from your Authenticator app"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium relative z-10">
              {error}
            </div>
          )}

          {/* Login / Activate Form */}
          {(mode === "login" || mode === "activate") && (
            <form onSubmit={mode === "login" ? handleLogin : handleActivate} className="space-y-3.5 relative z-10">
              <div>
                <input
                  type="email"
                  required
                  placeholder={mode === "activate" ? "Registered Work Email" : "Email"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#f4f5f7] border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4353e8]/40 focus:ring-2 focus:ring-[#4353e8]/15 transition"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder={mode === "activate" ? "Create Password" : "Password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 pr-11 py-3 rounded-xl bg-[#f4f5f7] border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4353e8]/40 focus:ring-2 focus:ring-[#4353e8]/15 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {mode === "login" && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setEmail("");
                      setPassword("");
                      setMode("activate");
                    }}
                    className="text-[11px] font-medium text-slate-400 hover:text-[#4353e8] transition"
                  >
                    New employee? Activate account
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#5564f2] hover:bg-[#4353e8] text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition disabled:opacity-50"
              >
                {loading ? "Processing..." : mode === "activate" ? "Continue to 2FA Setup" : "Login"}
              </button>
            </form>
          )}

          {/* TOTP Setup QR Step */}
          {mode === "totp-setup" && totpSetup && (
            <form onSubmit={handleVerifyTotpSetup} className="space-y-4 relative z-10">
              <div className="bg-[#f4f5f7] rounded-2xl p-4 flex flex-col items-center gap-2.5">
                <div className="bg-white p-2.5 rounded-xl shadow-xs">
                  <QRCodeSVG value={totpSetup.uri} size={148} />
                </div>
                <div className="text-center">
                  <p className="text-[11px] text-slate-500">Or enter key manually:</p>
                  <code className="text-xs font-bold text-[#4353e8] tracking-wider select-all">
                    {totpSetup.secret}
                  </code>
                </div>
              </div>

              <TotpCodeInput value={totpCode} onChange={setTotpCode} />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                {loading ? "Verifying..." : "Verify & Activate Account"}
              </button>
            </form>
          )}

          {/* TOTP Login Verification Step */}
          {mode === "totp-login" && (
            <form onSubmit={handleLogin} className="space-y-4 relative z-10">
              <div className="p-3 rounded-xl bg-[#eef0fd] text-[#4353e8] text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>2FA is active for <strong>{email}</strong></span>
              </div>

              <TotpCodeInput value={totpCode} onChange={setTotpCode} autoFocus />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#5564f2] hover:bg-[#4353e8] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 transition disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4" />
                {loading ? "Verifying..." : "Verify & Login"}
              </button>
            </form>
          )}

          {/* Bottom Switcher */}
          <div className="mt-6 relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px flex-1 bg-slate-100" />
              <span className="text-[11px] text-slate-400">
                {mode === "login" ? "or employee onboarding" : "or return"}
              </span>
              <span className="h-px flex-1 bg-slate-100" />
            </div>

            {mode === "login" ? (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setEmail("");
                  setPassword("");
                  setMode("activate");
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:border-[#4353e8]/40 hover:bg-[#f8f9fd] text-slate-600 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <UserCheck className="w-4 h-4 text-[#4353e8]" />
                Activate Employee Account (2FA)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("login");
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"
              >
                Back to Login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

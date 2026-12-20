import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageWrapper from "../ui/PageWrapper";
import GlobalLoader from "../ui/GlobalLoader";
import {
  loginLeader,
  getLeaderSession,
  logoutLeader,
  LEADER_AUTH_ENDPOINTS,
} from "../../services/leaderAuthApi";

const MAX_ATTEMPTS = 5;
const DEFAULT_LOCKOUT_SECONDS = 900; // 15 minutes
const DEFAULT_TOKEN_TTL_SECONDS = 900; // 15 minutes

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatMMSS = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

const formatTTL = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}m ${secs}s remaining`;
};

const Icons = {
  ShieldPerson: (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 18.2a5 5 0 0 1 10 0" />
    </svg>
  ),
  Cookie: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
      <path d="M8.5 8.5v.01" />
      <path d="M16 15.5v.01" />
      <path d="M12 12v.01" />
      <path d="M11 17v.01" />
      <path d="M7 14v.01" />
    </svg>
  ),
  Speed: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  ),
  Database: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14a9 3 0 0 0 18 0V5" />
      <path d="M3 12a9 3 0 0 0 18 0" />
    </svg>
  ),
  Mail: (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  Key: (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  ),
  Eye: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  EyeOff: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  ),
  Lock: (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  VerifiedUser: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Logout: (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  ),
  Close: (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  ),
  Error: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  ),
  Warning: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Success: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Block: (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m4.9 4.9 14.2 14.2" />
    </svg>
  ),
};

const ALERT_STYLES = {
  error: "border-[#EF4444]/50 bg-[#2D1218] text-[#FCA5A5]",
  warning: "border-[#F59E0B]/50 bg-[#2A1F0D] text-[#FCD34D]",
  success: "border-[#22C55E]/50 bg-[#0E291C] text-[#86EFAC]",
};

const LeaderLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [alert, setAlert] = useState(() =>
    location.state?.reason === "expired"
      ? {
          variant: "warning",
          icon: "Warning",
          title: "Session expired",
          desc: "Your session has ended. Please sign in again to open your team dashboard.",
        }
      : location.state?.reason === "logged_out"
        ? {
            variant: "success",
            icon: "Success",
            title: "Signed out",
            desc: "You have been signed out securely.",
          }
        : null,
  ); // { variant, icon, title, desc }

  const [attemptsRemaining, setAttemptsRemaining] = useState(MAX_ATTEMPTS);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoaderTransition, setShowLoaderTransition] = useState(false);

  const [session, setSession] = useState(null); // { email, role, leaderName, teamName, isPreview }
  const [tokenTtlSeconds, setTokenTtlSeconds] = useState(
    DEFAULT_TOKEN_TTL_SECONDS,
  );

  const loaderTimeoutRef = useRef(null);

  const triggerLoaderTransition = useCallback((onComplete) => {
    if (loaderTimeoutRef.current) clearTimeout(loaderTimeoutRef.current);
    setShowLoaderTransition(true);
    loaderTimeoutRef.current = setTimeout(() => {
      setShowLoaderTransition(false);
      if (typeof onComplete === "function") onComplete();
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (loaderTimeoutRef.current) clearTimeout(loaderTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    document.title = "Team Leader Login | CodeBug Hackathon";
  }, []);

  // Check for an existing HttpOnly cookie session on mount
  useEffect(() => {
    let isMounted = true;

    const verifyExistingSession = async () => {
      try {
        const res = await getLeaderSession();
        if (!isMounted) return;

        const user = res?.data?.leader || res?.data?.user || res?.data;
        if (user?.email) {
          // Already signed in: go straight to the team dashboard
          navigate("/dashboard", { replace: true });
          return;
        }
      } catch (err) {
        if (!isMounted) return;
        if (err.status === 401 && err.code === "TOKEN_EXPIRED") {
          setAlert({
            variant: "warning",
            icon: "Warning",
            title: "HTTP 401 — Expired JWT session",
            desc: "Your HTTP-only session cookie has expired. Re-authenticate with your system-generated password.",
          });
        } else if (err.status === 403) {
          setAlert({
            variant: "error",
            icon: "Block",
            title: "HTTP 403 — Unauthorized role access",
            desc: "Only registered team leaders with an active team_leader role may access this portal.",
          });
        }
        // Ignore 401 (no cookie yet) or network errors on initial silent check
      }
    };

    verifyExistingSession();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // Lockout countdown interval
  useEffect(() => {
    if (lockoutSeconds <= 0) return;

    const timer = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setAttemptsRemaining(MAX_ATTEMPTS);
          setAlert(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Active session TTL countdown
  useEffect(() => {
    if (!session || tokenTtlSeconds <= 0) return;

    const timer = setInterval(() => {
      setTokenTtlSeconds((prev) => {
        if (prev <= 1) {
          setSession(null);
          setAlert({
            variant: "warning",
            icon: "Warning",
            title: "HTTP 401 — Expired JWT session",
            desc: "Your HTTP-only session cookie has expired. Re-authenticate with your system-generated password.",
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [session, tokenTtlSeconds]);

  const validateForm = () => {
    const trimmedEmail = email.trim();
    const nextErrors = { email: "", password: "" };

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid registered team leader email address";
    }
    if (!password) {
      nextErrors.password = "System-generated password is required";
    }

    setFieldErrors(nextErrors);
    return !nextErrors.email && !nextErrors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0 || isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    setAlert(null);

    try {
      await loginLeader({ email, password });

      setAttemptsRemaining(MAX_ATTEMPTS);
      setPassword("");

      triggerLoaderTransition(() => {
        // Authenticated: redirect to the personalised team dashboard
        navigate("/dashboard", { replace: true });
      });
    } catch (err) {
      if (err.status === 429) {
        const lockSecs = err.retryAfterSeconds || DEFAULT_LOCKOUT_SECONDS;
        setAttemptsRemaining(0);
        setLockoutSeconds(lockSecs);
        setAlert({
          variant: "error",
          icon: "Error",
          title: "HTTP 429 — Too many failed login attempts",
          desc:
            err.message ||
            "Brute-force protection active. Sign-in is temporarily locked for 15 minutes.",
        });
      } else if (err.status === 403) {
        setAlert({
          variant: "error",
          icon: "Block",
          title: "HTTP 403 — Unauthorized role access",
          desc:
            err.message ||
            "Account found, but role is not team_leader. Only registered team leaders may access this portal.",
        });
      } else if (err.status === 401 && err.code === "TOKEN_EXPIRED") {
        setAlert({
          variant: "warning",
          icon: "Warning",
          title: "HTTP 401 — Expired JWT session",
          desc:
            err.message ||
            "Your HTTP-only session cookie has expired. Re-authenticate with your system-generated password.",
        });
      } else if (err.status === 401 || err.status === 400) {
        const nextAttempts =
          typeof err.attemptsRemaining === "number"
            ? err.attemptsRemaining
            : Math.max(0, attemptsRemaining - 1);

        if (nextAttempts === 0) {
          setAttemptsRemaining(0);
          setLockoutSeconds(err.retryAfterSeconds || DEFAULT_LOCKOUT_SECONDS);
          setAlert({
            variant: "error",
            icon: "Error",
            title: "HTTP 429 — Too many failed login attempts",
            desc: "Brute-force protection active. Sign-in is temporarily locked for 15 minutes.",
          });
        } else {
          setAttemptsRemaining(nextAttempts);
          setAlert({
            variant: "error",
            icon: "Error",
            title: `HTTP ${err.status} — Invalid team leader credentials`,
            desc:
              err.message ||
              `Email or system-generated password did not match. ${nextAttempts} attempts remaining before lockout.`,
          });
        }
      } else {
        setAlert({
          variant: "warning",
          icon: "Warning",
          title: "Backend auth service unreachable",
          desc: "Unable to reach the Team Leader authentication API yet. You can inspect all auth responses below using the preview controls.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      if (!session?.isPreview) {
        await logoutLeader();
      }
    } catch {
      // Clear client session view even if backend is offline in preview
    } finally {
      setIsLoggingOut(false);
      setSession(null);
      setPassword("");
      setAlert({
        variant: "success",
        icon: "Success",
        title: "HTTP 200 — Logged out securely",
        desc: "Your HTTP-only JWT cookie has been cleared and the server session was terminated.",
      });
    }
  };

  const resetAll = () => {
    if (loaderTimeoutRef.current) clearTimeout(loaderTimeoutRef.current);
    setShowLoaderTransition(false);
    setLockoutSeconds(0);
    setAttemptsRemaining(MAX_ATTEMPTS);
    setFieldErrors({ email: "", password: "" });
    setAlert(null);
    setSession(null);
  };

  const handleSimulateState = (state) => {
    const previewEmail = email.trim() || "arjun.mehta@codebug.dev";

    if (state === "valid") {
      resetAll();
      setSession({
        email: previewEmail,
        role: "team_leader",
        leaderName: "Arjun Mehta",
        teamName: "Team Kernel",
        isPreview: true,
      });
      setTokenTtlSeconds(DEFAULT_TOKEN_TTL_SECONDS);
    } else if (state === "invalid") {
      setLockoutSeconds(0);
      setSession(null);
      const nextAttempts = Math.max(1, attemptsRemaining - 1);
      setAttemptsRemaining(nextAttempts);
      setAlert({
        variant: "error",
        icon: "Error",
        title: "HTTP 401 — Invalid credentials",
        desc: `Registered email or system-generated password is incorrect. ${nextAttempts} attempts remaining.`,
      });
    } else if (state === "unauthorized") {
      setLockoutSeconds(0);
      setSession(null);
      setAlert({
        variant: "error",
        icon: "Block",
        title: "HTTP 403 — Unauthorized role access",
        desc: "Account found, but role is not team_leader. Only registered team leaders may access this portal.",
      });
    } else if (state === "expired") {
      setLockoutSeconds(0);
      setSession(null);
      setAlert({
        variant: "warning",
        icon: "Warning",
        title: "HTTP 401 — Expired JWT session",
        desc: "Your HTTP-only session cookie has expired. Re-authenticate with your system-generated password.",
      });
    } else if (state === "ratelimit") {
      setSession(null);
      setAttemptsRemaining(0);
      setLockoutSeconds(898);
      setAlert({
        variant: "error",
        icon: "Error",
        title: "HTTP 429 — Too many failed login attempts",
        desc: "Brute-force protection active. Sign-in is temporarily locked for 15 minutes.",
      });
    } else if (state === "loader") {
      triggerLoaderTransition(() => {
        setSession({
          email: previewEmail,
          role: "team_leader",
          leaderName: "Arjun Mehta",
          teamName: "Team Kernel",
          isPreview: true,
        });
        setTokenTtlSeconds(DEFAULT_TOKEN_TTL_SECONDS);
      });
    }
  };

  const isLocked = lockoutSeconds > 0;
  const rateLimitBadgeClass = isLocked
    ? "bg-[#2D1218] border-[#EF4444]/50 text-[#FCA5A5]"
    : attemptsRemaining <= 2
      ? "bg-[#2A1F0D] border-[#F59E0B]/50 text-[#FCD34D]"
      : "bg-[#131624] border-[#262C45] text-[#B4BCD0]";

  return (
    <PageWrapper className="flex min-h-screen flex-col justify-center bg-[#050509]">
      <div
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: "radial-gradient(#6d28d9 1px, transparent 1px)",
          backgroundSize: "46px 46px",
        }}
      />
      {showLoaderTransition && <GlobalLoader />}

      <main className="relative z-10 flex w-full flex-1 items-center justify-center px-4 py-10">
        <section className="relative w-full max-w-[590px] rounded-xl border border-fuchsia-500 bg-[#090910] p-6 shadow-[10px_12px_0_#a21caf,0_0_45px_rgba(168,85,247,0.14)] sm:p-10">
          <div className="absolute -left-px -top-px h-8 w-8 rounded-tl-xl border-l-2 border-t-2 border-lime-400" />
          <div className="absolute -bottom-px -right-px h-8 w-8 rounded-br-xl border-b-2 border-r-2 border-lime-400" />

          {!session ? (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="font-['Outfit'] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Team Leader Login
                </h1>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Sign in using the registered team leader email and password
                  sent to your inbox.
                </p>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#10101a] px-4 py-3">
                <span className="text-xs font-medium text-slate-400">
                  SECURITY STATUS
                </span>
                <span
                  className={`text-xs font-bold ${isLocked ? "text-red-400" : "text-lime-400"}`}
                >
                  {isLocked
                    ? `LOCKED · ${formatMMSS(lockoutSeconds)}`
                    : `${attemptsRemaining}/${MAX_ATTEMPTS} ATTEMPTS LEFT`}
                </span>
              </div>

              {alert && (
                <div
                  role="alert"
                  className={`flex items-start gap-3 rounded-lg border p-4 ${ALERT_STYLES[alert.variant] || ALERT_STYLES.error}`}
                >
                  <span className="mt-0.5 shrink-0">
                    {Icons[alert.icon] || Icons.Error}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{alert.title}</p>
                    <p className="mt-1 text-xs leading-5">{alert.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAlert(null)}
                    aria-label="Dismiss alert"
                    className="rounded p-1 hover:bg-white/10"
                  >
                    {Icons.Close}
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <label className="block space-y-2">
                  <span className="text-sm font-bold text-lime-400">Email</span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {Icons.Mail}
                    </span>
                    <input
                      id="leader-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email)
                          setFieldErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      placeholder="Enter your registered email"
                      aria-describedby="email-hint"
                      aria-invalid={Boolean(fieldErrors.email)}
                      required
                      className="w-full rounded-lg border border-[#526fe8] bg-[#111119] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20"
                    />
                  </div>

                  {fieldErrors.email && (
                    <span role="alert" className="block text-xs text-red-400">
                      {fieldErrors.email}
                    </span>
                  )}
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-bold text-lime-400">
                    Password
                  </span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {Icons.Key}
                    </span>
                    <input
                      id="leader-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password)
                          setFieldErrors((prev) => ({ ...prev, password: "" }));
                      }}
                      placeholder="Enter password received by email"
                      aria-describedby="password-hint"
                      aria-invalid={Boolean(fieldErrors.password)}
                      required
                      className="w-full rounded-lg border border-[#526fe8] bg-[#111119] py-4 pl-12 pr-14 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-2 text-slate-400 hover:text-white"
                    >
                      {showPassword ? Icons.EyeOff : Icons.Eye}
                    </button>
                  </div>

                  {fieldErrors.password && (
                    <span role="alert" className="block text-xs text-red-400">
                      {fieldErrors.password}
                    </span>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={isLocked || isSubmitting}
                  className="flex w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-[#526ff0] to-[#6b5df0] px-6 py-4 font-['Outfit'] text-sm font-extrabold tracking-[0.16em] text-white shadow-lg shadow-indigo-950/50 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting
                    ? "VERIFYING..."
                    : isLocked
                      ? "LOGIN TEMPORARILY LOCKED"
                      : "LOGIN  →"}
                </button>
              </form>

              <div className="-mt-3 text-right">
                <button
                  type="button"
                  onClick={() => navigate("/leader-forgot-password")}
                  className="text-sm font-semibold text-[#CE4DF0] hover:text-[#A9E93F] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <p className="text-center text-xs leading-5 text-slate-500">
                Access is restricted to registered team leaders. Authentication
                is protected and monitored.
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-green-500/50 bg-green-500/10 text-green-400">
                  {Icons.VerifiedUser}
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
                  Access granted
                </p>
                <h1 className="mt-2 text-3xl font-extrabold text-white">
                  Welcome back
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  Your team leader session is active.
                </p>
              </div>
              <div className="space-y-4 rounded-lg border border-slate-800 bg-[#10101a] p-5 text-sm">
                <div>
                  <p className="text-xs text-slate-500">TEAM LEADER</p>
                  <p className="mt-1 break-all font-semibold text-white">
                    {session.email}
                  </p>
                </div>
                {session.leaderName && (
                  <div>
                    <p className="text-xs text-slate-500">NAME</p>
                    <p className="mt-1 text-white">{session.leaderName}</p>
                  </div>
                )}
                {session.teamName && (
                  <div>
                    <p className="text-xs text-slate-500">TEAM</p>
                    <p className="mt-1 text-white">{session.teamName}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-slate-500">SESSION EXPIRES IN</p>
                  <p className="mt-1 font-mono text-lime-400">
                    {formatTTL(tokenTtlSeconds)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/dashboard", { replace: true })}
                className="w-full rounded-lg bg-gradient-to-r from-[#526ff0] to-[#6b5df0] px-5 py-4 text-sm font-bold text-white hover:brightness-110"
              >
                OPEN TEAM DASHBOARD →
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-full rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-fuchsia-500 hover:text-white disabled:opacity-50"
              >
                {isLoggingOut ? "SIGNING OUT..." : "SIGN OUT"}
              </button>
            </div>
          )}
        </section>
      </main>
      <footer className="relative z-10 pb-5 text-center text-[11px] tracking-wide text-slate-600">
        CODEBUG HACKATHON · TEAM LEADER PORTAL
      </footer>
    </PageWrapper>
  );
};

export default LeaderLogin;

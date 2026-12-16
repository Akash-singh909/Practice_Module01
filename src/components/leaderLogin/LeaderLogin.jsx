import { useState, useEffect, useRef, useCallback } from "react";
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
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 18.2a5 5 0 0 1 10 0" />
    </svg>
  ),
  Cookie: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
      <path d="M8.5 8.5v.01" />
      <path d="M16 15.5v.01" />
      <path d="M12 12v.01" />
      <path d="M11 17v.01" />
      <path d="M7 14v.01" />
    </svg>
  ),
  Speed: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  ),
  Database: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14a9 3 0 0 0 18 0V5" />
      <path d="M3 12a9 3 0 0 0 18 0" />
    </svg>
  ),
  Mail: (
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  Key: (
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  ),
  Eye: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  EyeOff: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  ),
  Lock: (
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  VerifiedUser: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Logout: (
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  ),
  Close: (
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  ),
  Error: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  ),
  Warning: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Success: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Block: (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [alert, setAlert] = useState(null); // { variant, icon, title, desc }

  const [attemptsRemaining, setAttemptsRemaining] = useState(MAX_ATTEMPTS);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoaderTransition, setShowLoaderTransition] = useState(false);

  const [session, setSession] = useState(null); // { email, role, leaderName, teamName, isPreview }
  const [tokenTtlSeconds, setTokenTtlSeconds] = useState(DEFAULT_TOKEN_TTL_SECONDS);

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

  // Check for an existing HttpOnly cookie session on mount
  useEffect(() => {
    let isMounted = true;

    const verifyExistingSession = async () => {
      try {
        const res = await getLeaderSession();
        if (!isMounted) return;

        const user = res?.data?.leader || res?.data?.user || res?.data;
        if (user?.email) {
          const ttl =
            typeof res?.data?.expiresInSeconds === "number"
              ? res.data.expiresInSeconds
              : DEFAULT_TOKEN_TTL_SECONDS;
          setSession({
            email: user.email,
            role: user.role || "team_leader",
            leaderName: user.name || user.leaderName || "",
            teamName: user.team_name || user.teamName || "",
            isPreview: false,
          });
          setTokenTtlSeconds(ttl);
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
  }, []);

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
      const res = await loginLeader({ email, password });
      const user = res?.data?.leader || res?.data?.user || res?.data || {};
      const ttl =
        typeof res?.data?.expiresInSeconds === "number"
          ? res.data.expiresInSeconds
          : DEFAULT_TOKEN_TTL_SECONDS;

      setAttemptsRemaining(MAX_ATTEMPTS);
      setPassword("");

      triggerLoaderTransition(() => {
        setSession({
          email: user.email || email.trim().toLowerCase(),
          role: user.role || "team_leader",
          leaderName: user.name || user.leaderName || "",
          teamName: user.team_name || user.teamName || "",
          isPreview: false,
        });
        setTokenTtlSeconds(ttl);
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
          desc:
            "Unable to reach the Team Leader authentication API yet. You can inspect all auth responses below using the preview controls.",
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
    <PageWrapper className="flex flex-col justify-center">
      {/* Subtle Cyber Grid & Radial Vignette matching GlobalLoader */}
      <div
        className="fixed inset-0 z-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#5c6eea 1px, transparent 1px), linear-gradient(90deg, #5c6eea 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-r from-[#030402] via-transparent to-[#030402] pointer-events-none" />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-[#030402] via-transparent to-[#030402] pointer-events-none" />

      {showLoaderTransition && <GlobalLoader />}

      <main className="relative z-10 w-full px-4 py-10 md:px-8 md:py-14">
        <div className="w-full max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: CODEBUG Security & Role-Gate Context Panel (5 cols) */}
          <section className="lg:col-span-5 bg-[#0B0D14]/95 border border-[#262C45] rounded-xl p-6 md:p-8 flex flex-col justify-between gap-8 relative backdrop-blur-sm">
            <div className="absolute top-3 left-3 w-2.5 h-2.5 border-l border-t border-[#5C6EEA]/60 pointer-events-none" />
            <div className="absolute top-3 right-3 w-2.5 h-2.5 border-r border-t border-[#5C6EEA]/60 pointer-events-none" />

            <div className="flex flex-col gap-6">
              {/* Brand & Role Exclusivity */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                    <div className="absolute inset-0 border-2 border-t-[#A9E93F] border-r-transparent border-b-[#CE4DF0] border-l-transparent rounded-full animate-spin" />
                    <span className="text-[#F8FAFC]">{Icons.ShieldPerson}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-['Outfit'] font-black text-base tracking-tight text-[#F8FAFC]">
                      CODEBUG
                    </span>
                    <span className="font-['Source_Code_Pro',monospace] text-xs text-[#B4BCD0]">
                      SYS.32.90 · SEC.MAIN
                    </span>
                  </div>
                </div>

                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#131624] border border-[#5C6EEA]/40 text-[#F8FAFC]"
                >
                  <span className="text-xs font-medium">Team Leaders Only</span>
                </span>
              </div>

              {/* Title & Intro */}
              <div className="flex flex-col gap-2">
                <h1 className="font-['Outfit'] font-extrabold text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px] tracking-[-0.5px] text-[#F8FAFC]">
                  Team Leader Access Gate
                </h1>
                <p className="text-[15px] leading-[22px] text-[#B4BCD0]">
                  Exclusive authentication for registered team leaders using your verified email and system-generated password received by email.
                </p>
              </div>

              {/* Backend Security Architecture Highlights */}
              <div className="flex flex-col gap-4 pt-4 border-t border-[#262C45]">
                <div className="flex items-start gap-3">
                  <span className="text-[#A9E93F] shrink-0 mt-0.5">{Icons.Cookie}</span>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      HTTP-Only JWT Cookies
                    </span>
                    <span className="text-[13px] leading-[19px] text-[#B4BCD0]">
                      Signed tokens stored in{" "}
                      <code className="font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                        HttpOnly
                      </code>
                      ,{" "}
                      <code className="font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                        Secure
                      </code>
                      ,{" "}
                      <code className="font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                        SameSite=Strict
                      </code>{" "}
                      cookies.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-[#CE4DF0] shrink-0 mt-0.5">{Icons.Speed}</span>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      Brute-Force Rate Limiting
                    </span>
                    <span className="text-[13px] leading-[19px] text-[#B4BCD0]">
                      Express rate limiter locks sign-in for 15 minutes after 5 consecutive failed attempts.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-[#5C6EEA] shrink-0 mt-0.5">{Icons.Database}</span>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      Hashed MongoDB Credentials
                    </span>
                    <span className="text-[13px] leading-[19px] text-[#B4BCD0]">
                      Backend verifies bcrypt-hashed passwords and enforces an active{" "}
                      <code className="font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                        team_leader
                      </code>{" "}
                      role.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Backend Endpoint Reference Footer */}
            <div className="pt-4 border-t border-[#262C45] flex items-center justify-between gap-2 flex-wrap">
              <span className="font-['Source_Code_Pro',monospace] text-xs text-[#B4BCD0]">
                POST /api/v1/auth/leader/login
              </span>
              <span className="text-xs font-medium text-[#B4BCD0]">
                Node.js · Express · MongoDB
              </span>
            </div>
          </section>

          {/* Right Column: Primary Authentication Card (7 cols) */}
          <section className="lg:col-span-7 bg-[#0B0D14]/95 border border-[#262C45] rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6 relative backdrop-blur-sm">
            <div className="absolute bottom-3 left-3 w-2.5 h-2.5 border-l border-b border-[#5C6EEA]/60 pointer-events-none" />
            <div className="absolute bottom-3 right-3 w-2.5 h-2.5 border-r border-b border-[#5C6EEA]/60 pointer-events-none" />

            {!session ? (
              /* Unauthenticated Login View */
              <div className="flex flex-col gap-6">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-['Outfit'] font-semibold text-[22px] leading-[28px] text-[#F8FAFC]">
                      Team Leader Sign In
                    </h2>
                    <p className="text-[13px] leading-[19px] text-[#B4BCD0]">
                      Authorized team leaders only. All authentication attempts are logged.
                    </p>
                  </div>

                  {/* Rate Limit Counter Pill */}
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-md border tabular-nums ${rateLimitBadgeClass}`}
                  >
                    <span className="font-['Source_Code_Pro',monospace] text-xs">
                      {isLocked
                        ? `Locked ${formatMMSS(lockoutSeconds)}`
                        : `${attemptsRemaining}/${MAX_ATTEMPTS} attempts left`}
                    </span>
                  </span>
                </div>

                {/* Dynamic Backend Status Alert */}
                {alert && (
                  <div
                    role="alert"
                    className={`flex items-start gap-3 p-4 rounded-lg border ${
                      ALERT_STYLES[alert.variant] || ALERT_STYLES.error
                    }`}
                  >
                    <span className="shrink-0 mt-0.5">
                      {Icons[alert.icon] || Icons.Error}
                    </span>
                    <div className="flex-1 flex flex-col gap-1">
                      <span className="text-sm font-semibold">{alert.title}</span>
                      <span className="text-[13px] leading-[19px]">{alert.desc}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAlert(null)}
                      aria-label="Dismiss alert"
                      className="inline-flex items-center justify-center p-1 rounded hover:bg-white/10 transition-colors"
                    >
                      {Icons.Close}
                    </button>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                  {/* Email Field */}
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      Registered Team Leader Email
                    </span>
                    <div className="relative flex items-center">
                      <span className="text-[#B4BCD0] absolute left-3 pointer-events-none">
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
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: "" }));
                          }
                        }}
                        placeholder="arjun.mehta@codebug.dev"
                        aria-describedby="email-hint"
                        aria-invalid={Boolean(fieldErrors.email)}
                        required
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#262C45] bg-[#080A10] text-[15px] text-[#F8FAFC] placeholder:text-[#B4BCD0]/60 focus:border-[#5C6EEA] focus:ring-2 focus:ring-[#5C6EEA]/30 focus:outline-none transition-colors"
                      />
                    </div>
                    <span id="email-hint" className="text-[13px] text-[#B4BCD0]">
                      Must match an active team_leader record in MongoDB
                    </span>
                    {fieldErrors.email && (
                      <span role="alert" className="text-[13px] text-[#FCA5A5]">
                        {fieldErrors.email}
                      </span>
                    )}
                  </label>

                  {/* System-Generated Password Field */}
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      System-Generated Password
                    </span>
                    <div className="relative flex items-center">
                      <span className="text-[#B4BCD0] absolute left-3 pointer-events-none">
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
                          if (fieldErrors.password) {
                            setFieldErrors((prev) => ({ ...prev, password: "" }));
                          }
                        }}
                        placeholder="Enter password received by email"
                        aria-describedby="password-hint"
                        aria-invalid={Boolean(fieldErrors.password)}
                        required
                        className="w-full pl-10 pr-12 py-3 rounded-lg border border-[#262C45] bg-[#080A10] text-[15px] text-[#F8FAFC] placeholder:text-[#B4BCD0]/60 focus:border-[#5C6EEA] focus:ring-2 focus:ring-[#5C6EEA]/30 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="inline-flex items-center justify-center p-2 rounded text-[#B4BCD0] hover:bg-[#131624] hover:text-[#F8FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C6EEA] transition-colors absolute right-1.5"
                      >
                        {showPassword ? Icons.EyeOff : Icons.Eye}
                      </button>
                    </div>
                    <span id="password-hint" className="text-[13px] text-[#B4BCD0]">
                      Issued via automated onboarding email; verified against bcrypt hash
                    </span>
                    {fieldErrors.password && (
                      <span role="alert" className="text-[13px] text-[#FCA5A5]">
                        {fieldErrors.password}
                      </span>
                    )}
                  </label>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLocked || isSubmitting}
                      className={
                        isLocked || isSubmitting
                          ? "w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#131624] text-[#B4BCD0] opacity-60 cursor-not-allowed"
                          : "w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#4C5EDB] text-white hover:bg-[#5C6EEA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C6EEA] active:scale-[0.99] transition-colors"
                      }
                    >
                      {Icons.Lock}
                      <span className="text-sm font-semibold">
                        {isLocked
                          ? "Locked (Rate Limited)"
                          : isSubmitting
                            ? "Verifying Credentials..."
                            : "Authenticate & Issue Session"}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Authenticated Session & Logout View */
              <div className="flex flex-col gap-6">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-['Outfit'] font-semibold text-[22px] leading-[28px] text-[#F8FAFC]">
                      Active Team Leader Session
                    </h2>
                    <p className="text-[13px] leading-[19px] text-[#B4BCD0]">
                      Authenticated via Express middleware and HTTP-only JWT cookie.
                    </p>
                  </div>
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#0E291C] border border-[#22C55E]/40 text-[#86EFAC]"
                  >
                    <span className="font-['Source_Code_Pro',monospace] text-xs">
                      200 OK · ACCESS GRANTED
                    </span>
                  </span>
                </div>

                <div
                  role="status"
                  className="flex items-start gap-3 p-4 rounded-lg border border-[#22C55E]/40 bg-[#0E291C] text-[#86EFAC]"
                >
                  <span className="shrink-0 mt-0.5">{Icons.VerifiedUser}</span>
                  <div className="flex-1 flex flex-col gap-1">
                    <span className="text-sm font-semibold">
                      Session cookie issued securely
                    </span>
                    <span className="text-[13px] leading-[19px]">
                      Token is hidden from{" "}
                      <code className="font-['Source_Code_Pro',monospace] text-xs">
                        document.cookie
                      </code>{" "}
                      and sent automatically on credentialed requests.
                    </span>
                  </div>
                </div>

                {/* Session Details Grid */}
                <div className="bg-[#131624] border border-[#262C45] rounded-lg p-4 flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#B4BCD0]">
                        Authenticated Leader
                      </span>
                      <span className="text-sm font-semibold text-[#F8FAFC] break-all">
                        {session.email}
                      </span>
                      {session.teamName && (
                        <span className="text-xs text-[#B4BCD0]">
                          {session.leaderName ? `${session.leaderName} · ` : ""}
                          {session.teamName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#B4BCD0]">
                        Authorized Role
                      </span>
                      <span className="font-['Source_Code_Pro',monospace] text-xs font-medium text-[#A9E93F]">
                        {session.role}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#B4BCD0]">
                        Token TTL
                      </span>
                      <span className="font-['Source_Code_Pro',monospace] text-xs font-medium text-[#F8FAFC] tabular-nums">
                        {formatTTL(tokenTtlSeconds)}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#B4BCD0]">
                        Cookie Policy
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-[#080A10] border border-[#262C45] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                          HttpOnly
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#080A10] border border-[#262C45] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                          Secure
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#080A10] border border-[#262C45] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC]">
                          SameSite=Strict
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure Logout Action */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="font-['Source_Code_Pro',monospace] text-xs text-[#B4BCD0]">
                    POST /api/v1/auth/leader/logout
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#262C45] bg-[#131624] text-[#F8FAFC] hover:bg-[#262C45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C6EEA] transition-colors disabled:opacity-60"
                  >
                    {Icons.Logout}
                    <span className="text-sm font-semibold">
                      {isLoggingOut ? "Clearing Session..." : "End Session & Clear Cookie"}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Backend Auth State Preview Bar (for testing states before backend integration) */}
            <div className="pt-4 border-t border-[#262C45] flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-medium text-[#B4BCD0]">
                  Preview Backend Auth Responses &amp; Loader
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-xs font-medium text-[#A9E93F] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A9E93F] rounded-sm"
                >
                  Reset State
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSimulateState("valid")}
                  className="px-3 py-1 rounded-md border border-[#262C45] bg-[#131624] hover:border-[#5C6EEA] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC] transition-colors"
                >
                  200 Valid Login
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateState("invalid")}
                  className="px-3 py-1 rounded-md border border-[#262C45] bg-[#131624] hover:border-[#5C6EEA] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC] transition-colors"
                >
                  401 Invalid
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateState("unauthorized")}
                  className="px-3 py-1 rounded-md border border-[#262C45] bg-[#131624] hover:border-[#5C6EEA] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC] transition-colors"
                >
                  403 Non-Leader
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateState("expired")}
                  className="px-3 py-1 rounded-md border border-[#262C45] bg-[#131624] hover:border-[#5C6EEA] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC] transition-colors"
                >
                  401 Expired JWT
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateState("ratelimit")}
                  className="px-3 py-1 rounded-md border border-[#262C45] bg-[#131624] hover:border-[#5C6EEA] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC] transition-colors"
                >
                  429 Rate Limit
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateState("loader")}
                  className="px-3 py-1 rounded-md border border-[#CE4DF0]/50 bg-[#131624] hover:border-[#CE4DF0] font-['Source_Code_Pro',monospace] text-xs text-[#F8FAFC] transition-colors"
                >
                  GlobalLoader
                </button>
              </div>
              <span className="font-['Source_Code_Pro',monospace] text-[11px] text-[#B4BCD0]/70">
                Target API: {LEADER_AUTH_ENDPOINTS.login}
              </span>
            </div>
          </section>
        </div>
      </main>
    </PageWrapper>
  );
};

export default LeaderLogin;

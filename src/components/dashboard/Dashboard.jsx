import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { m } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import { getTeamDashboard, logoutLeader } from "../../services/leaderAuthApi";
import ChangePassword from "./ChangePassword";
import { updateTeamMember } from "../../services/leaderAuthApi";

const STATUS_STYLES = {
  registered: "border-[#5c6eea] text-[#c7cdfb] bg-[#5c6eea]/15",
  verified: "border-[#a9e93f] text-[#a9e93f] bg-[#a9e93f]/10",
  rejected: "border-red-400 text-red-300 bg-red-500/10",
};

const EMAIL_STYLES = {
  sent: "text-[#a9e93f]",
  failed: "text-red-300",
  pending: "text-white/60",
};

const EMAIL_ICONS = { sent: "✓", failed: "✕", pending: "…" };

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const StatusBadge = ({ status, label }) => (
  <span
    className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-sm font-['Outfit'] uppercase tracking-wider ${
      STATUS_STYLES[status] || STATUS_STYLES.registered
    }`}
  >
    <span aria-hidden="true">●</span>
    {label}
  </span>
);

const EmailStatus = ({ status, label }) => (
  <span
    className={`text-xs font-['Outfit'] ${EMAIL_STYLES[status] || EMAIL_STYLES.pending}`}
  >
    <span aria-hidden="true">{EMAIL_ICONS[status] || "…"} </span>
    {label}
  </span>
);

const InfoTile = ({ label, children, wide = false }) => (
  <div
    className={`bg-[#0b0b1e]/90 border border-[#5c6eea] p-5 shadow-[3px_3px_0_#ce4df0] min-w-0 ${
      wide ? "sm:col-span-2" : ""
    }`}
  >
    <dt className="text-[#a9e93f] font-['Outfit'] text-xs sm:text-sm uppercase tracking-widest mb-2">
      {label}
    </dt>
    <dd className="text-white font-['Outfit'] text-lg md:text-xl leading-snug break-words">
      {children}
    </dd>
  </div>
);

const TeamEditModal = ({
  members,
  onClose,
  onSave,
  saving,
  error,
  deadline,
}) => {
  const [mode, setMode] = useState("correct");
  const [memberKey, setMemberKey] = useState("member2");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  const options = [
    {
      key: "leader",
      label: "Team Leader",
      member: members.find((m) => m.is_leader),
    },
    ...members
      .filter((m) => !m.is_leader)
      .map((m, index) => ({
        key: `member${index + 2}`,
        label: m.role,
        member: m,
      })),
  ];
  const availableOptions =
    mode === "replace"
      ? options.filter((item) => item.key !== "leader")
      : options;

  useEffect(() => {
    const first = availableOptions[0];
    const selected =
      availableOptions.find((item) => item.key === memberKey) || first;
    if (selected) {
      if (selected.key !== memberKey) setMemberKey(selected.key);
      setForm({
        name: selected.member?.name || "",
        email: selected.member?.email || "",
        phone: selected.member?.phone || "",
      });
    }
    // Update fields when switching mode or member.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, memberKey]);

  const handleMemberChange = (key) => {
    const selected = availableOptions.find((item) => item.key === key);
    setMemberKey(key);
    if (selected)
      setForm({
        name: selected.member?.name || "",
        email: selected.member?.email || "",
        phone: selected.member?.phone || "",
      });
  };

  const submit = (event) => {
    event.preventDefault();
    onSave({ memberKey, mode, ...form });
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-edit-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0b0b1e] border-2 border-[#5c6eea] shadow-[5px_5px_0_#ce4df0] p-5 md:p-7">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[#a9e93f] text-xs uppercase tracking-[0.2em]">
              Team registration
            </p>
            <h2
              id="team-edit-title"
              className="text-white text-2xl font-['Outfit'] mt-1"
            >
              Manage Team Members
            </h2>
            <p className="text-white/60 text-sm mt-1">
              Exactly four registered members must be maintained.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white text-2xl"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => setMode("correct")}
            className={`border p-3 text-left ${mode === "correct" ? "border-[#a9e93f] text-[#a9e93f] bg-[#a9e93f]/10" : "border-white/20 text-white"}`}
          >
            <span className="block font-semibold">
              Correct Member Information
            </span>
            <span className="block text-xs opacity-70 mt-1">
              Edit a registered member's details.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode("replace")}
            className={`border p-3 text-left ${mode === "replace" ? "border-[#a9e93f] text-[#a9e93f] bg-[#a9e93f]/10" : "border-white/20 text-white"}`}
          >
            <span className="block font-semibold">Replace Team Member</span>
            <span className="block text-xs opacity-70 mt-1">
              Replace one member without changing team size.
            </span>
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="text-white/80 text-sm">
            {mode === "replace" ? "Select member to replace" : "Select member"}
            <select
              value={memberKey}
              onChange={(event) => handleMemberChange(event.target.value)}
              className="mt-1 block w-full bg-black border border-[#5c6eea] text-white p-3"
            >
              {availableOptions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label} — {option.member?.name || "Unnamed"}
                </option>
              ))}
            </select>
          </label>
          <label className="text-white/80 text-sm">
            Full name
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              className="mt-1 block w-full bg-black border border-[#5c6eea] text-white p-3"
            />
          </label>
          <label className="text-white/80 text-sm">
            Email address
            <input
              required
              type="email"
              maxLength={254}
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              className="mt-1 block w-full bg-black border border-[#5c6eea] text-white p-3"
            />
          </label>
          <label className="text-white/80 text-sm">
            Contact number
            <input
              required
              type="tel"
              maxLength={20}
              value={form.phone}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              className="mt-1 block w-full bg-black border border-[#5c6eea] text-white p-3"
            />
          </label>
          {mode === "replace" && (
            <p className="text-amber-200 text-xs border border-amber-500/40 bg-amber-500/10 p-3">
              The selected member will be replaced in the same team slot. The
              team will remain at exactly four members.
            </p>
          )}
          {error && (
            <p role="alert" className="text-red-300 text-sm">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border border-white/30 text-white px-5 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#a9e93f] text-black font-semibold px-5 py-2 disabled:opacity-60"
            >
              {saving
                ? "SAVING..."
                : mode === "replace"
                  ? "CONFIRM REPLACEMENT"
                  : "SAVE CHANGES"}
            </button>
          </div>
          <p className="text-white/40 text-xs">
            Registration editing closes automatically at the configured deadline
            {deadline
              ? ` (${new Date(deadline).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST)`
              : ""}
            .
          </p>
        </form>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: "",
  });
  const [copied, setCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const load = useCallback(
    async (signal) => {
      setState((s) => ({ ...s, status: "loading", error: "" }));
      try {
        const res = await getTeamDashboard({ signal });
        setState({ status: "ready", data: res.data, error: "" });
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.status === 401 || err.status === 403) {
          // Not signed in, session expired, or not a team leader
          navigate("/leader-login", {
            replace: true,
            state: { reason: "expired" },
          });
          return;
        }
        setState({
          status: "error",
          data: null,
          error:
            err.status === 404
              ? err.message
              : "Your team dashboard could not be loaded. Please check your connection and try again.",
        });
      }
    },
    [navigate],
  );

  useEffect(() => {
    document.title = "Team Dashboard | CodeBug Hackathon";
    window.scrollTo(0, 0);
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logoutLeader();
    } catch {
      /* cookie is cleared server-side when reachable; continue to login page either way */
    }
    navigate("/leader-login", {
      replace: true,
      state: { reason: "logged_out" },
    });
  };

  const copyTeamId = async (teamId) => {
    try {
      await navigator.clipboard.writeText(teamId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  };

  const handleSaveMember = async (payload) => {
    setEditSaving(true);
    setEditError("");
    try {
      await updateTeamMember(payload);
      setEditOpen(false);
      await load();
    } catch (error) {
      setEditError(error.message || "Unable to save team member details.");
    } finally {
      setEditSaving(false);
    }
  };

  if (state.status === "loading") {
    return (
      <PageWrapper className="pt-24 pb-16 min-h-screen">
        <p
          role="status"
          className="text-center text-[#a9e93f] font-['Outfit'] text-lg animate-pulse py-24"
        >
          Loading your team dashboard…
        </p>
      </PageWrapper>
    );
  }

  if (state.status === "error") {
    return (
      <PageWrapper className="pt-24 pb-16 min-h-screen">
        <div
          role="alert"
          className="max-w-xl mx-auto text-center flex flex-col items-center gap-5 py-24 px-4"
        >
          <p className="text-red-300 font-['Outfit'] text-lg">{state.error}</p>
          <button
            type="button"
            onClick={() => load()}
            className="border-2 border-[#5c6eea] px-6 py-2 text-white font-['Outfit'] uppercase tracking-wider hover:border-[#a9e93f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9e93f]"
          >
            Try again
          </button>
        </div>
      </PageWrapper>
    );
  }

  const { team, leader, members } = state.data;

  return (
    <PageWrapper className="pt-24 pb-16 min-h-screen">
      <div className="w-full max-w-6xl mx-auto px-4 md:px-8 flex flex-col gap-12">
        {/* ---------- Header ---------- */}
        <m.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6"
        >
          <div className="flex flex-col gap-2 min-w-0">
            <p className="text-[#a9e93f] font-['Outfit'] text-sm md:text-base tracking-[0.3em] uppercase">
              Team Dashboard
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl text-[#ce4df0] font-['Outfit'] leading-tight break-words">
              {team.team_name}
            </h1>
            <p className="text-white/70 font-['Outfit'] text-lg">
              Welcome,{" "}
              <span className="text-white">{leader.name || "Team Leader"}</span>
              {team.college_name ? ` · ${team.college_name}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="self-start md:self-auto border-2 border-[#a9e93f] text-[#a9e93f] px-5 py-2 font-['Outfit'] uppercase tracking-wider shadow-[2px_2px_0_#5c6eea] hover:bg-[#a9e93f] hover:text-black transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9e93f]"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </m.header>

        {/* ---------- 5.1 Team information ---------- */}
        <section
          aria-labelledby="team-info-heading"
          className="flex flex-col gap-6"
        >
          <h2
            id="team-info-heading"
            className="text-2xl md:text-3xl text-white font-['Outfit'] uppercase tracking-wider"
          >
            Team Information
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <InfoTile label="Team Name">{team.team_name}</InfoTile>
            <InfoTile label="Unique Team ID">
              <span className="flex items-center gap-3 flex-wrap">
                <span className="font-mono tracking-wider">{team.team_id}</span>
                <button
                  type="button"
                  onClick={() => copyTeamId(team.team_id)}
                  className="text-xs border border-[#5c6eea] px-2 py-0.5 uppercase tracking-wider text-white/80 hover:border-[#a9e93f] hover:text-[#a9e93f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9e93f]"
                  aria-label={`Copy team ID ${team.team_id}`}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <span className="sr-only" role="status">
                  {copied ? "Team ID copied" : ""}
                </span>
              </span>
            </InfoTile>
            <InfoTile label="Registration Status">
              <StatusBadge status={team.status} label={team.status_label} />
            </InfoTile>
            <InfoTile label="Team Leader">
              <span className="block">{leader.name || "—"}</span>
              <a
                href={`mailto:${leader.email}`}
                className="block text-base text-white/70 underline decoration-[#5c6eea] underline-offset-4 hover:text-[#a9e93f] break-all"
              >
                {leader.email}
              </a>
            </InfoTile>
            <InfoTile label="Total Team Members">{team.total_members}</InfoTile>
            <InfoTile label="Registration Date">
              <time dateTime={team.registered_at || undefined}>
                {formatDate(team.registered_at)}
              </time>
            </InfoTile>
          </dl>
        </section>

        {/* ---------- 5.2 Team members ---------- */}
        <section
          aria-labelledby="members-heading"
          className="flex flex-col gap-6"
        >
          <div className="flex items-baseline justify-between gap-4 flex-wrap">
            <h2
              id="members-heading"
              className="text-2xl md:text-3xl text-white font-['Outfit'] uppercase tracking-wider"
            >
              Team Members
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-white/60 font-['Outfit'] text-sm uppercase tracking-widest">
                {members.length} registered
              </span>
              {team.registration_editing?.enabled && members.length === 4 ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditError("");
                    setEditOpen(true);
                  }}
                  className="border border-[#a9e93f] text-[#a9e93f] px-4 py-2 text-xs font-['Outfit'] uppercase tracking-wider hover:bg-[#a9e93f] hover:text-black transition-colors"
                >
                  Edit Team
                </button>
              ) : (
                <span
                  title={
                    team.registration_editing?.reason ||
                    "Team editing is locked."
                  }
                  className="border border-white/20 text-white/50 px-4 py-2 text-xs font-['Outfit'] uppercase tracking-wider cursor-not-allowed"
                >
                  Team Locked
                </span>
              )}
            </div>
          </div>
          {!team.registration_editing?.enabled && (
            <p className="text-white/50 text-sm font-['Outfit']" role="status">
              {team.registration_editing?.reason ||
                "Team information is locked."}
            </p>
          )}

          {/* Table on larger screens */}
          <div className="hidden md:block overflow-x-auto border border-[#5c6eea] bg-[#0b0b1e]/90">
            <table className="w-full text-left font-['Outfit']">
              <caption className="sr-only">
                Registered members of {team.team_name}
              </caption>
              <thead>
                <tr className="text-[#a9e93f] text-sm uppercase tracking-widest border-b border-[#5c6eea]">
                  <th scope="col" className="px-5 py-3 font-medium">
                    Full Name
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Email Address
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Contact
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr
                    key={m.email || m.role}
                    className="border-b border-white/10 last:border-0 align-top"
                  >
                    <th
                      scope="row"
                      className="px-5 py-4 font-normal text-white"
                    >
                      <span className="block text-lg">{m.name || "—"}</span>
                      <span
                        className={`text-xs uppercase tracking-widest ${m.is_leader ? "text-[#ce4df0]" : "text-white/50"}`}
                      >
                        {m.role}
                      </span>
                    </th>
                    <td className="px-5 py-4 text-white/85 break-all">
                      {m.email || "—"}
                    </td>
                    <td className="px-5 py-4 text-white/85">
                      {m.phone ? (
                        <a
                          href={`tel:${m.phone}`}
                          className="hover:text-[#a9e93f]"
                        >
                          {m.phone}
                        </a>
                      ) : (
                        <span className="text-white/40">Not provided</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1.5 items-start">
                        <StatusBadge
                          status={m.registration_status}
                          label={m.registration_status_label}
                        />
                        <EmailStatus
                          status={m.confirmation_email}
                          label={m.confirmation_email_label}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards on phones */}
          <ul
            className="md:hidden flex flex-col gap-4"
            aria-label={`Registered members of ${team.team_name}`}
          >
            {members.map((m) => (
              <li
                key={m.email || m.role}
                className="bg-[#0b0b1e]/90 border border-[#5c6eea] p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-white text-lg font-['Outfit'] break-words">
                      {m.name || "—"}
                    </h3>
                    <p
                      className={`text-xs uppercase tracking-widest font-['Outfit'] ${m.is_leader ? "text-[#ce4df0]" : "text-white/50"}`}
                    >
                      {m.role}
                    </p>
                  </div>
                  <StatusBadge
                    status={m.registration_status}
                    label={m.registration_status_label}
                  />
                </div>
                <dl className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-sm font-['Outfit']">
                  <dt className="text-white/50">Email</dt>
                  <dd className="text-white/85 break-all">{m.email || "—"}</dd>
                  <dt className="text-white/50">Contact</dt>
                  <dd className="text-white/85">
                    {m.phone || (
                      <span className="text-white/40">Not provided</span>
                    )}
                  </dd>
                </dl>
                <EmailStatus
                  status={m.confirmation_email}
                  label={m.confirmation_email_label}
                />
              </li>
            ))}
          </ul>
        </section>
        {editOpen && (
          <TeamEditModal
            members={members}
            onClose={() => setEditOpen(false)}
            onSave={handleSaveMember}
            saving={editSaving}
            error={editError}
            deadline={team.registration_editing?.deadline}
          />
        )}

        {/* ---------- 5.3 Change Password ---------- */}
        <ChangePassword />
      </div>
    </PageWrapper>
  );
};

export default Dashboard;

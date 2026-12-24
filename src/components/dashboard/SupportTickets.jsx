import { useCallback, useEffect, useState } from "react";
import PageWrapper from "../ui/PageWrapper";
import { API_BASE_URL } from "../../config/api";

const CATEGORIES = [
  ["technical", "Technical issue"],
  ["registration", "Registration"],
  ["team", "Team details"],
  ["event", "Event"],
  ["account", "Account access"],
  ["other", "Other"],
];
const STATUSES = {
  open: "Open",
  in_progress: "In Progress",
  awaiting_response: "Awaiting Response",
  resolved: "Resolved",
  closed: "Closed",
};
const inputClass = "w-full rounded-lg border border-[#34365b] bg-[#090912] px-4 py-3 text-white outline-none focus:border-[#a9e93f] focus:ring-2 focus:ring-[#a9e93f]/20";

async function memberRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/support-tickets/member${path}`, {
    method: options.method || "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  let payload = {};
  try {
    if (response.headers.get("content-type")?.includes("application/json")) payload = await response.json();
  } catch {
    payload = {};
  }
  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function SupportTickets() {
  const [member, setMember] = useState(null);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "technical", priority: "normal", description: "" });
  const [reply, setReply] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const result = await memberRequest("");
      setTickets(result.data || []);
    } catch (err) {
      if (err.status === 401) setMember(null);
      else setError(err.message || "Could not load your support tickets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Support Tickets | CodeBug Hackathon";
    window.scrollTo(0, 0);
    memberRequest("/me")
      .then((result) => setMember(result.data))
      .catch(() => setMember(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (member) loadTickets();
  }, [member, loadTickets]);

  const requestOtp = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await memberRequest("/request-otp", { method: "POST", body: { email: email.trim() } });
      setOtpSent(true);
      setNotice(result.message || "If registered, an OTP has been sent to your email.");
    } catch (err) {
      setError(err.message || "Could not send verification code.");
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await memberRequest("/verify-otp", { method: "POST", body: { email: email.trim(), otp: otp.trim() } });
      const result = await memberRequest("/me");
      setMember(result.data);
      setOtp("");
      setOtpSent(false);
      setNotice("Welcome to CodeBug Support.");
    } catch (err) {
      setError(err.message || "Email verification failed.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    try { await memberRequest("/logout", { method: "POST" }); } catch { /* local sign-out still proceeds */ }
    setMember(null);
    setTickets([]);
    setSelected(null);
    setOtpSent(false);
    setNotice("You have been signed out.");
  };

  const openTicket = async (id) => {
    setBusy(true);
    setError("");
    try {
      const result = await memberRequest(`/${id}`);
      setSelected(result.data);
    } catch (err) {
      setError(err.message || "Could not open this ticket.");
    } finally {
      setBusy(false);
    }
  };

  const createTicket = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await memberRequest("", {
        method: "POST",
        body: {
          subject: form.subject.trim(),
          category: form.category,
          priority: form.priority,
          description: form.description.trim(),
        },
      });
      setNotice(result.message || "Your support ticket has been submitted.");
      setForm({ subject: "", category: "technical", priority: "normal", description: "" });
      setShowForm(false);
      await loadTickets();
      if (result.data?._id) await openTicket(result.data._id);
    } catch (err) {
      setError(err.message || "Could not submit your ticket.");
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    if (!selected || !reply.trim()) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await memberRequest(`/${selected._id}/replies`, { method: "POST", body: { message: reply.trim() } });
      setSelected(result.data);
      setReply("");
      setNotice("Your reply has been sent.");
      await loadTickets();
    } catch (err) {
      setError(err.message || "Could not send your reply.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageWrapper className="min-h-screen pt-24 pb-16">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-4 md:px-8">
        {!member ? (
          <section className="mx-auto mt-10 w-full max-w-lg rounded-xl border border-[#5c6eea] bg-[#0b0b1e]/95 p-6 shadow-[4px_4px_0_#ce4df0] sm:p-8">
            <p className="font-['Outfit'] text-sm uppercase tracking-[0.25em] text-[#a9e93f]">CodeBug Helpdesk</p>
            <h1 className="mt-3 font-['Outfit'] text-3xl font-bold text-white">Member Login</h1>
            <p className="mt-3 text-sm leading-relaxed text-white/60">Any registered team member can sign in using the email address submitted during team registration. We will send a one-time verification code to that email.</p>
            {error && <p role="alert" className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
            {notice && <p role="status" className="mt-5 rounded-lg border border-[#a9e93f]/40 bg-[#a9e93f]/10 p-3 text-sm text-[#d6f7a8]">{notice}</p>}
            {!otpSent ? (
              <form onSubmit={requestOtp} className="mt-6 space-y-4">
                <label className="block font-['Outfit'] text-sm text-white">Registered team email
                  <input className={`${inputClass} mt-2`} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                </label>
                <button disabled={busy} className="w-full rounded-lg bg-[#a9e93f] px-5 py-3 font-['Outfit'] font-bold text-black disabled:opacity-60">{busy ? "Sending..." : "Send Verification Code"}</button>
              </form>
            ) : (
              <form onSubmit={verifyOtp} className="mt-6 space-y-4">
                <label className="block font-['Outfit'] text-sm text-white">6-digit verification code
                  <input className={`${inputClass} mt-2 text-center text-xl tracking-[0.4em]`} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" />
                </label>
                <button disabled={busy || otp.length !== 6} className="w-full rounded-lg bg-[#5c6eea] px-5 py-3 font-['Outfit'] font-bold text-white disabled:opacity-60">{busy ? "Verifying..." : "Verify & Continue"}</button>
                <button type="button" onClick={() => { setOtpSent(false); setOtp(""); setNotice(""); }} className="w-full text-sm text-white/60 hover:text-white">Change email address</button>
              </form>
            )}
          </section>
        ) : (
          <>
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-['Outfit'] text-sm uppercase tracking-[0.25em] text-[#a9e93f]">CodeBug Helpdesk</p>
                <h1 className="mt-2 font-['Outfit'] text-3xl font-bold text-white md:text-4xl">My Support Tickets</h1>
                <p className="mt-2 font-['Outfit'] text-white/60">{member.name} · {member.team_name} · {member.email}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={signOut} className="rounded-lg border border-white/30 px-4 py-3 font-['Outfit'] font-semibold text-white/80 hover:border-red-400 hover:text-red-300">Sign out</button>
                <button type="button" onClick={() => { setShowForm((value) => !value); setSelected(null); setError(""); setNotice(""); }} className="rounded-lg border border-[#a9e93f] px-5 py-3 font-['Outfit'] font-semibold text-[#a9e93f] transition hover:bg-[#a9e93f] hover:text-black">{showForm ? "Cancel" : "+ Create Support Ticket"}</button>
              </div>
            </header>

            {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 font-['Outfit'] text-red-200">{error}</p>}
            {notice && <p role="status" className="rounded-lg border border-[#a9e93f]/40 bg-[#a9e93f]/10 p-3 font-['Outfit'] text-[#d6f7a8]">{notice}</p>}

            {showForm && (
              <section className="rounded-xl border border-[#5c6eea] bg-[#0b0b1e]/90 p-5 shadow-[3px_3px_0_#ce4df0] sm:p-6">
                <h2 className="mb-5 font-['Outfit'] text-xl font-semibold text-white">Submit a support request</h2>
                <form onSubmit={createTicket} className="grid gap-4 md:grid-cols-2">
                  <label className="font-['Outfit'] text-sm text-white md:col-span-2">Subject
                    <input className={`${inputClass} mt-2`} required maxLength={160} value={form.subject} onChange={(event) => setForm((old) => ({ ...old, subject: event.target.value }))} placeholder="Briefly describe the issue" />
                  </label>
                  <label className="font-['Outfit'] text-sm text-white">Category
                    <select className={`${inputClass} mt-2`} value={form.category} onChange={(event) => setForm((old) => ({ ...old, category: event.target.value }))}>{CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
                  </label>
                  <label className="font-['Outfit'] text-sm text-white">Priority
                    <select className={`${inputClass} mt-2`} value={form.priority} onChange={(event) => setForm((old) => ({ ...old, priority: event.target.value }))}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select>
                  </label>
                  <label className="font-['Outfit'] text-sm text-white md:col-span-2">Describe your issue
                    <textarea className={`${inputClass} mt-2 min-h-36 resize-y`} required maxLength={5000} value={form.description} onChange={(event) => setForm((old) => ({ ...old, description: event.target.value }))} placeholder="Include the steps you tried and any relevant details..." />
                    <span className="mt-1 block text-right text-xs text-white/40">{form.description.length}/5000</span>
                  </label>
                  <button disabled={busy} className="rounded-lg bg-[#a9e93f] px-5 py-3 font-['Outfit'] font-bold text-black disabled:opacity-60 md:col-span-2">{busy ? "Submitting..." : "Submit Ticket"}</button>
                </form>
              </section>
            )}

            <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.5fr)]">
              <section aria-label="Your tickets" className="space-y-3">
                <div className="flex items-center justify-between"><h2 className="font-['Outfit'] text-lg font-semibold text-white">Your requests</h2><button type="button" onClick={loadTickets} className="text-sm text-[#a9e93f] hover:underline">Refresh</button></div>
                {loading && <p className="py-8 text-center font-['Outfit'] text-white/60">Loading your tickets...</p>}
                {!loading && tickets.length === 0 && <div className="rounded-xl border border-white/10 bg-[#0b0b1e]/80 p-6 font-['Outfit'] text-white/60">You haven't submitted any support tickets yet.</div>}
                {tickets.map((ticket) => <button key={ticket._id} type="button" onClick={() => { setShowForm(false); openTicket(ticket._id); }} className={`w-full rounded-xl border bg-[#0b0b1e]/90 p-4 text-left transition hover:border-[#a9e93f] ${selected?._id === ticket._id ? "border-[#a9e93f]" : "border-[#34365b]"}`}>
                  <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold tracking-wider text-[#a9e93f]">{ticket.ticket_number || "Support request"}</span><span className="text-xs text-white/60">{STATUSES[ticket.status] || ticket.status}</span></div>
                  <p className="mt-2 font-['Outfit'] font-semibold text-white">{ticket.subject}</p>
                  <p className="mt-2 text-xs text-white/40">Updated {formatDate(ticket.updated_at)}</p>
                </button>)}
              </section>

              <section className="min-h-80 rounded-xl border border-[#5c6eea] bg-[#0b0b1e]/90 p-5 sm:p-6">
                {!selected ? <div className="flex min-h-64 items-center justify-center text-center font-['Outfit'] text-white/50">Select one of your tickets to view its conversation.</div> : <>
                  <div className="border-b border-white/10 pb-4"><p className="text-xs tracking-wider text-[#a9e93f]">{selected.ticket_number}</p><h2 className="mt-2 font-['Outfit'] text-xl font-semibold text-white">{selected.subject}</h2><div className="mt-2 flex flex-wrap gap-3 text-sm text-white/60"><span>Status: {STATUSES[selected.status] || selected.status}</span><span>Priority: {selected.priority}</span><span>Created: {formatDate(selected.created_at)}</span><span>Agent: {selected.assigned_name || "Waiting for an agent"}</span></div></div>
                  <div className="my-5 max-h-[420px] space-y-3 overflow-y-auto">{(selected.messages || []).filter((message) => !message.internal).map((message, index) => <article key={`${message.created_at || index}-${index}`} className="rounded-lg border border-white/10 bg-[#090912] p-4"><div className="mb-2 flex flex-wrap justify-between gap-2 text-xs"><span className="font-semibold text-[#a9e93f]">{message.sender_name || "Support team"}</span><time className="text-white/40">{formatDate(message.created_at)}</time></div><p className="whitespace-pre-wrap font-['Outfit'] text-sm leading-relaxed text-white/85">{message.body}</p></article>)}</div>
                  {selected.status === "closed" ? <p className="rounded-lg border border-white/10 p-3 text-sm text-white/50">This ticket is closed. Please create a new ticket if you need further help.</p> : <form onSubmit={sendReply} className="border-t border-white/10 pt-4"><label className="mb-2 block font-['Outfit'] text-sm text-white">Your reply</label><textarea className={`${inputClass} min-h-24 resize-y`} maxLength={5000} required value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write a reply to the support team..." /><div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-white/40">{reply.length}/5000</span><button disabled={busy || !reply.trim()} className="rounded-lg bg-[#5c6eea] px-5 py-2.5 font-['Outfit'] font-semibold text-white hover:bg-[#7180f0] disabled:opacity-60">{busy ? "Sending..." : "Send Reply"}</button></div></form>}
                </>}
              </section>
            </div>
          </>
        )}
      </main>
    </PageWrapper>
  );
}

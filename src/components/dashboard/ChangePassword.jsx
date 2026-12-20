import { useState } from 'react';
import { changeLeaderPassword } from '../../services/leaderAuthApi';

const inputClass = 'w-full rounded-lg border border-[#34365b] bg-[#090912] px-4 py-3 text-white outline-none focus:border-[#a9e93f] focus:ring-2 focus:ring-[#a9e93f]/20';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault(); setError(''); setMessage('');
    if (newPassword !== confirmPassword) { setError('New password and confirmation do not match.'); return; }
    if (newPassword === currentPassword) { setError('Choose a password different from your current password.'); return; }
    setBusy(true);
    try { const result = await changeLeaderPassword({ currentPassword, newPassword }); setMessage(result.message); setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <section aria-labelledby="change-password-heading" className="rounded-xl border border-[#5c6eea] bg-[#0b0b1e]/90 p-5 sm:p-6 shadow-[3px_3px_0_#ce4df0]">
      <h2 id="change-password-heading" className="mb-2 text-xl font-semibold text-white">Change Password</h2>
      <p className="mb-5 text-sm text-white/60">Update the password for your team leader account.</p>
      {message && <p role="status" className="mb-4 rounded-lg border border-[#a9e93f]/40 bg-[#a9e93f]/10 p-3 text-sm text-[#c8f58a]">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-white sm:col-span-2">Current password<input className={`${inputClass} mt-2`} type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} /></label>
        <label className="block text-sm text-white">New password<input className={`${inputClass} mt-2`} type="password" autoComplete="new-password" minLength={10} maxLength={128} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} /></label>
        <label className="block text-sm text-white">Confirm new password<input className={`${inputClass} mt-2`} type="password" autoComplete="new-password" minLength={10} maxLength={128} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} /></label>
        <p className="text-xs text-white/50 sm:col-span-2">Minimum 10 characters. Your current session will be refreshed after a successful change.</p>
        <button disabled={busy} className="rounded-lg bg-[#4c5edb] px-5 py-3 font-semibold text-white hover:bg-[#6475f0] disabled:opacity-60 sm:col-span-2">{busy ? 'Updating…' : 'Update password'}</button>
      </form>
    </section>
  );
}

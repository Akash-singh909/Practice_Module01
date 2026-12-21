import { useState } from 'react';
import { changeLeaderPassword } from '../../services/leaderAuthApi';

const inputClass = 'w-full rounded-lg border border-[#34365b] bg-[#090912] px-4 py-3 text-white outline-none focus:border-[#a9e93f] focus:ring-2 focus:ring-[#a9e93f]/20';

export default function ChangePassword() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="change-password-panel"
        className="flex w-full items-center justify-between gap-4 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a9e93f]"
      >
        <span>
          <span id="change-password-heading" className="block text-xl font-semibold text-white">Change Password</span>
          <span className="mt-1 block text-sm text-white/60">Update the password for your team leader account.</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 rounded-lg border border-[#5c6eea]/70 px-3 py-2 text-sm font-semibold text-[#c7cdfb] transition-colors hover:border-[#a9e93f] hover:text-[#a9e93f]">
          {isOpen ? 'Close' : 'Change'}
          <svg className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {isOpen && (
        <div id="change-password-panel" className="mt-6 border-t border-white/10 pt-5">
          {message && <p role="status" className="mb-4 rounded-lg border border-[#a9e93f]/40 bg-[#a9e93f]/10 p-3 text-sm text-[#c8f58a]">{message}</p>}
          {error && <p role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-white sm:col-span-2">Current password<div className="relative mt-2"><input className={`${inputClass} pr-12`} type={showCurrentPassword ? 'text' : 'password'} autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} /><button type="button" onClick={()=>setShowCurrentPassword(value=>!value)} className="absolute inset-y-0 right-3 flex items-center text-white/60 hover:text-[#a9e93f]" aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'} title={showCurrentPassword ? 'Hide password' : 'Show password'}>{showCurrentPassword ? <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-3.2 4.2M6.2 6.2C3.5 8 2 12 2 12s3 7 10 7c1.5 0 2.8-.3 4-.8"/></svg> : <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>}</button></div></label>
        <label className="block text-sm text-white">New password<div className="relative mt-2"><input className={`${inputClass} pr-12`} type={showNewPassword ? 'text' : 'password'} autoComplete="new-password" minLength={10} maxLength={128} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} /><button type="button" onClick={()=>setShowNewPassword(value=>!value)} className="absolute inset-y-0 right-3 flex items-center text-white/60 hover:text-[#a9e93f]" aria-label={showNewPassword ? 'Hide new password' : 'Show new password'} title={showNewPassword ? 'Hide password' : 'Show password'}>{showNewPassword ? <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-3.2 4.2M6.2 6.2C3.5 8 2 12 2 12s3 7 10 7c1.5 0 2.8-.3 4-.8"/></svg> : <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>}</button></div></label>
        <label className="block text-sm text-white">Confirm new password<div className="relative mt-2"><input className={`${inputClass} pr-12`} type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" minLength={10} maxLength={128} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} /><button type="button" onClick={()=>setShowConfirmPassword(value=>!value)} className="absolute inset-y-0 right-3 flex items-center text-white/60 hover:text-[#a9e93f]" aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} title={showConfirmPassword ? 'Hide password' : 'Show password'}>{showConfirmPassword ? <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-3.2 4.2M6.2 6.2C3.5 8 2 12 2 12s3 7 10 7c1.5 0 2.8-.3 4-.8"/></svg> : <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>}</button></div></label>
        <p className="text-xs text-white/50 sm:col-span-2">Minimum 10 characters. Your current session will be refreshed after a successful change.</p>
        <button disabled={busy} className="rounded-lg bg-[#4c5edb] px-5 py-3 font-semibold text-white hover:bg-[#6475f0] disabled:opacity-60 sm:col-span-2">{busy ? 'Updating…' : 'Update password'}</button>
          </form>
        </div>
      )}
    </section>
  );
}

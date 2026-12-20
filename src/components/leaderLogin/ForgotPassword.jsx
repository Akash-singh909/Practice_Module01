import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageWrapper from '../ui/PageWrapper';
import { requestLeaderPasswordReset, resetLeaderPassword } from '../../services/leaderAuthApi';

const fieldClass = 'w-full rounded-lg border border-[#34365b] bg-[#090912] px-4 py-3 text-white outline-none focus:border-[#a9e93f] focus:ring-2 focus:ring-[#a9e93f]/20';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submitEmail = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { const result = await requestLeaderPasswordReset(email); setMessage(result.message); setStep('reset'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const submitReset = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    if (newPassword !== confirmPassword) { setError('New password and confirmation do not match.'); setBusy(false); return; }
    try { const result = await resetLeaderPassword({ email, otp, newPassword }); setMessage(result.message); setStep('done'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <PageWrapper className="min-h-screen flex items-center justify-center px-4 py-24">
      <section className="w-full max-w-md rounded-2xl border border-[#ce4df0]/70 bg-[#090912]/95 p-6 sm:p-8 shadow-[5px_5px_0_#ce4df0,0_0_40px_rgba(206,77,240,.12)]">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[.25em] text-[#a9e93f]">CodeBug · Account security</p>
        <h1 className="mb-2 text-2xl font-bold text-white">{step === 'done' ? 'Password updated' : 'Reset your password'}</h1>
        <p className="mb-6 text-sm text-white/60">{step === 'email' ? 'Enter the email address registered to your team leader account. We will send a one-time code if the account is eligible.' : step === 'reset' ? 'Enter the six-digit code sent to your email and choose a new password.' : 'Your password has been reset. Sign in with your new password.'}</p>
        {message && <p role="status" className="mb-4 rounded-lg border border-[#a9e93f]/40 bg-[#a9e93f]/10 p-3 text-sm text-[#c8f58a]">{message}</p>}
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
        {step === 'email' && <form onSubmit={submitEmail} className="space-y-4"><label className="block text-sm text-white">Registered email<input className={`${fieldClass} mt-2`} type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label><button disabled={busy} className="w-full rounded-lg bg-[#4c5edb] px-4 py-3 font-semibold text-white hover:bg-[#6475f0] disabled:opacity-60">{busy ? 'Sending…' : 'Send reset code'}</button></form>}
        {step === 'reset' && <form onSubmit={submitReset} className="space-y-4"><label className="block text-sm text-white">Six-digit email code<input className={`${fieldClass} mt-2 tracking-[.35em]`} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="000000" /></label><label className="block text-sm text-white">New password<input className={`${fieldClass} mt-2`} type="password" autoComplete="new-password" minLength={10} maxLength={128} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} /></label><label className="block text-sm text-white">Confirm new password<input className={`${fieldClass} mt-2`} type="password" autoComplete="new-password" minLength={10} maxLength={128} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} /></label><p className="text-xs text-white/50">Use at least 10 characters. The code expires after 10 minutes.</p><button disabled={busy} className="w-full rounded-lg bg-[#4c5edb] px-4 py-3 font-semibold text-white hover:bg-[#6475f0] disabled:opacity-60">{busy ? 'Updating…' : 'Verify code & reset password'}</button><button type="button" onClick={()=>{setStep('email');setOtp('');setMessage('');setError('');}} className="w-full text-sm text-[#ce4df0] hover:underline">Request another code</button></form>}
        {step === 'done' && <button onClick={()=>navigate('/leader-login',{replace:true})} className="w-full rounded-lg bg-[#4c5edb] px-4 py-3 font-semibold text-white">Back to login</button>}
        <div className="mt-6 border-t border-white/10 pt-4 text-center"><Link to="/leader-login" className="text-sm text-[#a9e93f] hover:underline">Back to Team Leader Login</Link></div>
      </section>
    </PageWrapper>
  );
}

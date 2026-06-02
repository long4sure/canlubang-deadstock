import { useState } from 'react';

export function AuthView({ onLogin, onSignup, onVerifyOtp, onResendOtp, pendingEmail, error, loading }) {
  const [tab, setTab] = useState('login');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ fullName: '', email: '', password: '' });
  const [otp, setOtp] = useState('');

  const submitSignup = async () => {
    const ok = await onSignup(signupForm);
    if (ok) setTab('otp');
  };

  const handleOtp = (value) => {
    const next = value.replace(/\D/g, '').slice(0, 8);
    setOtp(next);
    if (next.length === 8) onVerifyOtp(next);
  };

  return (
    <div id="view-auth">
      <div className="row justify-content-center">
        <div className="col-lg-5 col-md-7">
          <div className="cd-auth-card">
            <div className="auth-skull" aria-hidden="true">CD</div>
            <div className="cd-auth-tabs">
              <button className={`cd-auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>LOG IN</button>
              <button className={`cd-auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => setTab('signup')}>SIGN UP</button>
            </div>
            {tab === 'login' && (
              <form onSubmit={(event) => { event.preventDefault(); onLogin(loginForm); }}>
                <p className="cd-section-sub mb-3">Enter your credentials to sell on the rack.</p>
                <label className="cd-label">Email</label>
                <input type="email" className="cd-input mb-3" value={loginForm.email} onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })} placeholder="you@email.com" />
                <label className="cd-label">Password</label>
                <input type="password" className="cd-input mb-4" value={loginForm.password} onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })} placeholder="minimum 8 characters" />
                <button type="submit" className="cd-btn-primary w-100" disabled={loading}>{loading ? '...' : 'LOG IN ->'}</button>
              </form>
            )}
            {tab === 'signup' && (
              <form onSubmit={(event) => { event.preventDefault(); submitSignup(); }}>
                <p className="cd-section-sub mb-3">Create your seller account. We will email you a verification code.</p>
                <label className="cd-label">Full Name</label>
                <input type="text" className="cd-input mb-3" value={signupForm.fullName} onChange={(event) => setSignupForm({ ...signupForm, fullName: event.target.value })} placeholder="Juan dela Cruz" />
                <label className="cd-label">Email</label>
                <input type="email" className="cd-input mb-3" value={signupForm.email} onChange={(event) => setSignupForm({ ...signupForm, email: event.target.value })} placeholder="you@email.com" />
                <label className="cd-label">Password</label>
                <input type="password" className="cd-input mb-4" value={signupForm.password} onChange={(event) => setSignupForm({ ...signupForm, password: event.target.value })} placeholder="min. 8 characters" />
                <button type="submit" className="cd-btn-primary w-100" disabled={loading}>{loading ? '...' : 'CREATE ACCOUNT ->'}</button>
              </form>
            )}
            {tab === 'otp' && (
              <form onSubmit={(event) => { event.preventDefault(); onVerifyOtp(otp); }}>
                <p className="cd-section-sub mb-1">We sent a verification code to</p>
                <p className="otp-email-display mb-3">{pendingEmail}</p>
                <label className="cd-label">Verification Code</label>
                <input type="text" className="cd-input otp-input mb-4" value={otp} onChange={(event) => handleOtp(event.target.value)} placeholder="_ _ _ _ _ _ _ _" maxLength="8" inputMode="numeric" autoComplete="one-time-code" />
                <button type="submit" className="cd-btn-primary w-100" disabled={loading}>{loading ? '...' : 'VERIFY ->'}</button>
                <p className="cd-section-sub mt-3 text-center">Didn't get it? <button type="button" className="cd-link-text link-button" onClick={onResendOtp}>Resend code</button></p>
              </form>
            )}
            {error && <div className="alert cd-alert mt-3">{error}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

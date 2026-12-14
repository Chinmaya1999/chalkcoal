import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../store';
import { useSeo } from '../seo';

export default function Login({ register = false }) {
  useSeo({ title: 'Sign in', noindex: true });
  const { user, login, register: signup } = useApp();
  const nav = useNavigate();
  const from = useLocation().state?.from || '/account';
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  if (user) return <Navigate to={user.role === 'admin' && !register ? '/admin' : from} replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { register ? await signup(f.name, f.email, f.password) : await login(f.email, f.password); nav(from, { replace: true }); }
    catch (err) { setError(err.message); setBusy(false); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <form className="auth" onSubmit={submit}>
      <h1>{register ? 'Create account' : 'Sign in'}</h1>
      {register && <label className="field"><span>Name</span><input className="input" required value={f.name} onChange={set('name')} autoComplete="name" /></label>}
      <label className="field"><span>Email</span><input className="input" type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></label>
      <div className="field">
        <span><label htmlFor="password">Password</label></span>
        <div className="pw">
          <input id="password" className="input" type={show ? 'text' : 'password'} required minLength={8} value={f.password} onChange={set('password')} autoComplete={register ? 'new-password' : 'current-password'} autoCapitalize="none" spellCheck={false} />
          <button type="button" className="pw-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
              {show && <path d="M4 4l16 16" />}
            </svg>
          </button>
        </div>
      </div>
      {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
      <button className="btn block" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      <p className="muted" style={{ textAlign: 'center', margin: 0 }}>{register ? <>Already a member? <Link to="/login" className="link">Sign in</Link></> : <>New here? <Link to="/register" className="link">Create an account</Link></>}</p>
    </form>
  );
}

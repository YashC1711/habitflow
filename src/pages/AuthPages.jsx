import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuthContext';
import toast from 'react-hot-toast';

const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
    <div style={{
      width: 44, height: 44, borderRadius: 12,
      background: 'var(--gradient-main)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 22, boxShadow: '0 4px 20px var(--accent-glow)'
    }}>🔥</div>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>
      HabitFlow
    </span>
  </div>
);

const AuthLayout = ({ children, title, subtitle }) => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '24px', position: 'relative'
  }}>
    <div style={{
      position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none'
    }}>
      <div style={{
        position: 'absolute', width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
        top: '-200px', right: '-100px'
      }}/>
      <div style={{
        position: 'absolute', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)',
        bottom: '-100px', left: '-100px'
      }}/>
    </div>

    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ width: '100%', maxWidth: 440 }}
    >
      <Logo />
      <div className="card" style={{ padding: '36px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>{title}</h1>
        {subtitle && <p style={{ color: 'var(--text-secondary)', marginBottom: 28, fontSize: 15 }}>{subtitle}</p>}
        {children}
      </div>
    </motion.div>
  </div>
);

const InputField = ({ label, type = 'text', icon: Icon, placeholder, value, onChange, name }) => {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const autoComplete = name === 'email' ? 'email'
    : name === 'password' ? 'current-password'
    : name === 'username' ? 'username'
    : name === 'full_name' ? 'name'
    : 'off';
  return (
    <div style={{ marginBottom: 18 }}>
      <label className="label">{label}</label>
      <div style={{ position: 'relative' }}>
        {Icon && <Icon size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />}
        <input
          className="input"
          type={isPassword && show ? 'text' : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          name={name}
          autoComplete={autoComplete}
          style={{ paddingLeft: Icon ? 40 : 16, paddingRight: isPassword ? 40 : 16 }}
        />
        {isPassword && (
          <button onClick={() => setShow(!show)} type="button" style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)'
          }}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );
};

export const LoginPage = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(form);
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success('Welcome back! 🔥'); navigate('/'); }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Track your habits, build your life.">
      <form onSubmit={submit}>
        <InputField label="Email" type="email" icon={Mail} placeholder="you@example.com" value={form.email} onChange={handle} name="email" />
        <InputField label="Password" type="password" icon={Lock} placeholder="••••••••" value={form.password} onChange={handle} name="password" />
        <div style={{ textAlign: 'right', marginBottom: 24, marginTop: -10 }}>
          <Link to="/forgot-password" style={{ fontSize: 13, color: 'var(--accent-light)', textDecoration: 'none' }}>
            Forgot password?
          </Link>
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }} disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--accent-light)', fontWeight: 600, textDecoration: 'none' }}>Sign up free</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export const SignupPage = () => {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', username: '', full_name: '' });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.username.length < 3) { toast.error('Username must be at least 3 characters'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    const { error } = await signUp(form);
    setLoading(false);
    if (error) toast.error(error.message);
    else {
      toast.success('Account created! Check your email to verify. 🎉');
      navigate('/login');
    }
  };

  return (
    <AuthLayout title="Start your journey" subtitle="Build habits that stick. Forever free.">
      <form onSubmit={submit}>
        <InputField label="Full Name" icon={User} placeholder="Yash Sharma" value={form.full_name} onChange={handle} name="full_name" />
        <InputField label="Username" icon={User} placeholder="yash" value={form.username} onChange={handle} name="username" />
        <InputField label="Email" type="email" icon={Mail} placeholder="you@example.com" value={form.email} onChange={handle} name="email" />
        <InputField label="Password" type="password" icon={Lock} placeholder="Min. 6 characters" value={form.password} onChange={handle} name="password" />
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }} disabled={loading}>
          <Sparkles size={16} />
          {loading ? 'Creating account...' : 'Create Free Account'}
        </button>
        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-light)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export const ForgotPasswordPage = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) toast.error(error.message);
    else setSent(true);
  };

  return (
    <AuthLayout title="Reset password" subtitle="We'll send you a link to reset it.">
      {sent ? (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
          <h3 style={{ marginBottom: 8 }}>Check your inbox</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            We sent a password reset link to <strong>{email}</strong>
          </p>
          <Link to="/login" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={16} /> Back to login
          </Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <InputField label="Email" type="email" icon={Mail} placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }} disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Link to="/login" style={{ color: 'var(--text-secondary)', fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ArrowLeft size={14} /> Back to login
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

export const ResetPasswordPage = () => {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success('Password updated!'); navigate('/'); }
  };

  return (
    <AuthLayout title="New password" subtitle="Choose a strong password.">
      <form onSubmit={submit}>
        <InputField label="New Password" type="password" icon={Lock} placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
        <InputField label="Confirm Password" type="password" icon={Lock} placeholder="Repeat password" value={confirm} onChange={e => setConfirm(e.target.value)} />
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }} disabled={loading}>
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </AuthLayout>
  );
};

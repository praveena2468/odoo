import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bus, Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    // Simulate async
    await new Promise(r => setTimeout(r, 600));
    const result = login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@transitops.com');
      setPassword('admin123');
    } else {
      setEmail('manager@transitops.com');
      setPassword('manager123');
    }
    setError('');
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1e1b4b 50%, #0F172A 100%)' }}>
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-sky-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-indigo-500 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-400 rounded-full blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-glow-sky">
            <Bus className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-xl tracking-tight">TransitOps</span>
            <p className="text-sky-400 text-xs">Transport Management System</p>
          </div>
        </div>

        {/* Center content */}
        <div className="relative">
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Manage Your Fleet<br />
            <span className="text-sky-400">Smarter & Faster</span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed mb-8">
            A complete transport management solution for vehicles, drivers, trips, maintenance, and fuel — all in one dashboard.
          </p>

          {/* Feature list */}
          <div className="space-y-3">
            {[
              'Real-time fleet tracking',
              'Driver management & assignments',
              'Automated maintenance alerts',
              'Fuel consumption analytics',
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-slate-300 text-sm">
                <div className="w-5 h-5 bg-sky-500/20 border border-sky-500/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 bg-sky-400 rounded-full" />
                </div>
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-4">
          {[
            { label: 'Vehicles Tracked', value: '500+' },
            { label: 'Trips Managed', value: '50K+' },
            { label: 'Companies', value: '200+' },
          ].map((s, i) => (
            <div key={i} className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 bg-sky-500 rounded-xl flex items-center justify-center shadow-glow-sky">
              <Bus className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-white font-bold text-xl">TransitOps</span>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
              <p className="text-gray-500 mt-1 text-sm">Sign in to your TransitOps account</p>
            </div>

            {/* Demo credentials */}
            <div className="mb-6 p-3 bg-sky-50 rounded-xl border border-sky-100">
              <p className="text-xs font-semibold text-sky-700 mb-2">Demo Credentials</p>
              <div className="flex gap-2">
                <button
                  id="demo-admin-btn"
                  onClick={() => fillDemo('admin')}
                  className="flex-1 py-1.5 px-3 text-xs bg-sky-500 text-white rounded-lg font-medium hover:bg-sky-600 transition-colors"
                >
                  Admin Login
                </button>
                <button
                  id="demo-manager-btn"
                  onClick={() => fillDemo('manager')}
                  className="flex-1 py-1.5 px-3 text-xs bg-white text-sky-600 border border-sky-200 rounded-lg font-medium hover:bg-sky-50 transition-colors"
                >
                  Manager Login
                </button>
              </div>
            </div>

            <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-lg text-sm text-rose-600">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="email-input" className="label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="email-input"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input-field pl-10"
                    placeholder="admin@transitops.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password-input" className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input-field pl-10 pr-10"
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    id="toggle-password-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" className="rounded border-gray-300 text-sky-500 focus:ring-sky-400" />
                  Remember me
                </label>
                <a href="#" className="text-sm text-sky-600 hover:text-sky-700 font-medium">Forgot password?</a>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6">
            © 2026 TransitOps. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

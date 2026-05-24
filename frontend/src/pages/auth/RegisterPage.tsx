import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', first_name: '', last_name: '', password: '', password_confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key: string, val: string) => setForm({ ...form, [key]: val });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try { await register(form); navigate('/'); }
    catch (err: any) { setError(err.response?.data?.errors?.[0]?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-primary-600/8 to-transparent rounded-full blur-[100px]" />

      <div className="w-full max-w-[420px] relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-cyan-400 mb-5 shadow-glow-lg">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create account</h1>
          <p className="text-dark-400 mt-1.5 text-sm">Start managing properties with PropManager</p>
        </div>

        <div className="card p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-500/8 border border-red-500/15 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">First Name</label><input value={form.first_name} onChange={(e) => set('first_name', e.target.value)} className="input" required /></div>
              <div><label className="label">Last Name</label><input value={form.last_name} onChange={(e) => set('last_name', e.target.value)} className="input" required /></div>
            </div>
            <div><label className="label">Email</label><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="input" required /></div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => set('password', e.target.value)} className="input pr-11" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div><label className="label">Confirm Password</label><input type="password" value={form.password_confirm} onChange={(e) => set('password_confirm', e.target.value)} className="input" required /></div>
            <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Account'}
            </button>
          </form>
          <p className="text-center mt-5 text-sm text-dark-500">Already have an account? <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}

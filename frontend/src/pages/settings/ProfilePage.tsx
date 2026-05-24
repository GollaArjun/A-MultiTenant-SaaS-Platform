import { useState } from 'react';
import { User, Lock, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api/endpoints';

export default function ProfilePage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'profile' | 'password'>('profile');
  const [pf, setPf] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '' });
  const [pw, setPw] = useState({ old_password: '', new_password: '', new_password_confirm: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setErr(''); setMsg('');
    try { await authAPI.updateProfile(pf); setMsg('Profile updated'); }
    catch { setErr('Failed to update'); }
    finally { setLoading(false); }
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.new_password !== pw.new_password_confirm) { setErr('Passwords do not match'); return; }
    setLoading(true); setErr(''); setMsg('');
    try { await authAPI.changePassword(pw); setMsg('Password changed'); setPw({ old_password: '', new_password: '', new_password_confirm: '' }); }
    catch (e: any) { setErr(e.response?.data?.errors?.[0]?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div><h1 className="text-2xl font-bold text-white">Settings</h1><p className="text-dark-400 text-sm mt-1">Manage your account</p></div>

      <div className="flex gap-0.5 bg-dark-800 rounded-xl p-0.5 w-fit border border-white/[0.06]">
        <button onClick={() => { setTab('profile'); setMsg(''); setErr(''); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'profile' ? 'bg-primary-500/10 text-primary-400' : 'text-dark-400 hover:text-white'}`}><User className="w-4 h-4" />Profile</button>
        <button onClick={() => { setTab('password'); setMsg(''); setErr(''); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'password' ? 'bg-primary-500/10 text-primary-400' : 'text-dark-400 hover:text-white'}`}><Lock className="w-4 h-4" />Password</button>
      </div>

      {msg && <div className="bg-emerald-500/8 border border-emerald-500/15 rounded-xl px-4 py-3 text-sm text-emerald-400 animate-fade-in">{msg}</div>}
      {err && <div className="bg-red-500/8 border border-red-500/15 rounded-xl px-4 py-3 text-sm text-red-400 animate-fade-in">{err}</div>}

      {tab === 'profile' && (
        <div className="card p-7 animate-fade-in">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center text-xl font-bold text-white">{user?.first_name?.charAt(0) || 'U'}</div>
            <div><h3 className="text-base font-semibold text-white">{user?.full_name}</h3><p className="text-dark-500 text-sm">{user?.email}</p></div>
          </div>
          <form onSubmit={handleProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">First Name</label><input value={pf.first_name} onChange={e => setPf({...pf, first_name: e.target.value})} className="input" /></div>
              <div><label className="label">Last Name</label><input value={pf.last_name} onChange={e => setPf({...pf, last_name: e.target.value})} className="input" /></div>
            </div>
            <div><label className="label">Phone</label><input value={pf.phone} onChange={e => setPf({...pf, phone: e.target.value})} className="input" placeholder="+1 (555) 123-4567" /></div>
            <button type="submit" disabled={loading} className="btn-primary btn-md"><Save className="w-4 h-4" />{loading ? 'Saving...' : 'Save Changes'}</button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div className="card p-7 animate-fade-in">
          <form onSubmit={handlePassword} className="space-y-4">
            <div><label className="label">Current Password</label><input type="password" value={pw.old_password} onChange={e => setPw({...pw, old_password: e.target.value})} className="input" required /></div>
            <div><label className="label">New Password</label><input type="password" value={pw.new_password} onChange={e => setPw({...pw, new_password: e.target.value})} className="input" required /></div>
            <div><label className="label">Confirm</label><input type="password" value={pw.new_password_confirm} onChange={e => setPw({...pw, new_password_confirm: e.target.value})} className="input" required /></div>
            <button type="submit" disabled={loading} className="btn-primary btn-md"><Lock className="w-4 h-4" />{loading ? 'Changing...' : 'Change Password'}</button>
          </form>
        </div>
      )}
    </div>
  );
}

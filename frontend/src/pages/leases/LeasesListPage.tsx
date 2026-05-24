import { useState, useEffect } from 'react';
import { FileText, Plus, Search } from 'lucide-react';
import { leasesAPI, tenantsAPI, unitsAPI } from '../../api/endpoints';
import type { Lease, TenantProfile, Unit } from '../../types';
import Modal from '../../components/ui/Modal';

export default function LeasesListPage() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tenantsList, setTenantsList] = useState<TenantProfile[]>([]);
  const [unitsList, setUnitsList] = useState<Unit[]>([]);
  const [form, setForm] = useState({ unit: '', tenant: '', start_date: '', end_date: '', monthly_rent: '', security_deposit: '', status: 'active', is_auto_renew: false });

  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await leasesAPI.list(); setLeases(r.data.results || []); } catch { setLeases([]); } finally { setLoading(false); } };

  const openCreate = async () => {
    setShowCreate(true); setError('');
    try { const [t, u] = await Promise.all([tenantsAPI.list(), unitsAPI.list()]); setTenantsList(t.data.results || []); setUnitsList(u.data.results || []); } catch {}
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await leasesAPI.create({ unit: form.unit, tenant: form.tenant, start_date: form.start_date, end_date: form.end_date, monthly_rent: form.monthly_rent, security_deposit: form.security_deposit || '0', status: form.status, is_auto_renew: form.is_auto_renew } as any);
      setShowCreate(false); load();
    } catch (err: any) { setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed'); }
    finally { setSaving(false); }
  };

  const filtered = leases.filter(l => { const m = !search || l.tenant_details?.user?.full_name?.toLowerCase().includes(search.toLowerCase()); return (status === 'all' || l.status === status) && m; });
  const badge = (s: string) => ({ active: 'badge-success', expired: 'badge-danger', terminated: 'badge-neutral', pending: 'badge-warning' }[s] || 'badge-neutral');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Leases</h1><p className="text-dark-400 text-sm mt-1">{leases.length} lease agreements</p></div>
        <button onClick={openCreate} className="btn-primary btn-md"><Plus className="w-4 h-4" /> New Lease</button>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" /><input value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" placeholder="Search leases..." /></div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="select w-auto"><option value="all">All Status</option><option value="active">Active</option><option value="pending">Pending</option><option value="expired">Expired</option></select>
      </div>
      {loading ? <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
      : filtered.length === 0 ? <div className="card p-12 text-center"><FileText className="w-12 h-12 text-dark-600 mx-auto mb-4" /><h3 className="text-base font-semibold text-white mb-1">No leases found</h3><p className="text-dark-500 text-sm mb-4">Create lease agreements</p><button onClick={openCreate} className="btn-primary btn-md">New Lease</button></div>
      : <div className="card overflow-hidden"><table className="w-full"><thead><tr className="border-b border-white/[0.06]"><th className="table-head">Tenant</th><th className="table-head">Unit</th><th className="table-head">Period</th><th className="table-head">Rent</th><th className="table-head">Status</th></tr></thead>
        <tbody>{filtered.map(l => <tr key={l.id} className="table-row"><td className="table-cell font-medium text-white text-sm">{l.tenant_details?.user?.full_name || '—'}</td><td className="table-cell text-dark-400 text-sm">{l.unit_details?.unit_number || '—'}</td><td className="table-cell text-dark-400 text-xs">{new Date(l.start_date).toLocaleDateString()} → {new Date(l.end_date).toLocaleDateString()}</td><td className="table-cell text-white font-medium text-sm">${Number(l.monthly_rent).toLocaleString()}/mo</td><td className="table-cell"><span className={`badge ${badge(l.status)}`}>{l.status}</span></td></tr>)}</tbody></table></div>}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Lease" maxWidth="max-w-lg"
        footer={<><button onClick={() => setShowCreate(false)} className="btn-secondary btn-md">Cancel</button><button onClick={handleCreate as any} disabled={saving} className="btn-primary btn-md">{saving ? 'Creating...' : 'Create Lease'}</button></>}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="bg-red-500/10 border border-red-500/15 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          <div><label className="label">Tenant *</label><select value={form.tenant} onChange={e => setForm({...form, tenant: e.target.value})} className="select" required><option value="">Select tenant</option>{tenantsList.map(t => <option key={t.id} value={t.id}>{t.user?.full_name}</option>)}</select></div>
          <div><label className="label">Unit *</label><select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="select" required><option value="">Select unit</option>{unitsList.map(u => <option key={u.id} value={u.id}>{u.property_name} — {u.unit_number}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label">Start *</label><input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} className="input" required /></div><div><label className="label">End *</label><input type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} className="input" required /></div></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label">Monthly Rent *</label><input type="number" step="0.01" value={form.monthly_rent} onChange={e => setForm({...form, monthly_rent: e.target.value})} className="input" required /></div><div><label className="label">Security Deposit</label><input type="number" step="0.01" value={form.security_deposit} onChange={e => setForm({...form, security_deposit: e.target.value})} className="input" /></div></div>
          <div className="flex items-center gap-4"><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="select w-auto"><option value="active">Active</option><option value="pending">Pending</option></select>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_auto_renew} onChange={e => setForm({...form, is_auto_renew: e.target.checked})} className="w-4 h-4 rounded" /><span className="text-sm text-dark-300">Auto-renew</span></label></div>
        </form>
      </Modal>
    </div>
  );
}

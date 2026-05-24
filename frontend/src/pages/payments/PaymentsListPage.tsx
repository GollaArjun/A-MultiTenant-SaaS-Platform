import { useState, useEffect } from 'react';
import { CreditCard, Plus, Search, DollarSign } from 'lucide-react';
import { paymentsAPI, tenantsAPI, leasesAPI } from '../../api/endpoints';
import type { Payment, TenantProfile, Lease } from '../../types';
import Modal from '../../components/ui/Modal';

export default function PaymentsListPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tenantsList, setTenantsList] = useState<TenantProfile[]>([]);
  const [leasesList, setLeasesList] = useState<Lease[]>([]);
  const [form, setForm] = useState({ lease: '', tenant: '', amount: '', due_date: '', payment_date: '', status: 'pending', method: 'bank_transfer', notes: '' });

  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await paymentsAPI.list(); setPayments(r.data.results || []); } catch { setPayments([]); } finally { setLoading(false); } };

  const openCreate = async () => {
    setShowCreate(true); setError('');
    try { const [t, l] = await Promise.all([tenantsAPI.list(), leasesAPI.list()]); setTenantsList(t.data.results || []); setLeasesList(l.data.results || []); } catch {}
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await paymentsAPI.create({ lease: form.lease, tenant: form.tenant, amount: form.amount, due_date: form.due_date, payment_date: form.payment_date || null, status: form.status, method: form.method, notes: form.notes } as any);
      setShowCreate(false); setForm({ lease: '', tenant: '', amount: '', due_date: '', payment_date: '', status: 'pending', method: 'bank_transfer', notes: '' }); load();
    } catch (err: any) { setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed'); }
    finally { setSaving(false); }
  };

  const filtered = payments.filter(p => { const m = !search || p.tenant_details?.user?.full_name?.toLowerCase().includes(search.toLowerCase()); return (status === 'all' || p.status === status) && m; });
  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + Number(p.amount), 0);
  const totalOverdue = payments.filter(p => p.status === 'overdue').reduce((s, p) => s + Number(p.amount), 0);
  const badge = (s: string) => ({ paid: 'badge-success', pending: 'badge-warning', overdue: 'badge-danger', partial: 'badge-info' }[s] || 'badge-neutral');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Payments</h1><p className="text-dark-400 text-sm mt-1">{payments.length} payment records</p></div>
        <button onClick={openCreate} className="btn-primary btn-md"><Plus className="w-4 h-4" /> Record Payment</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[{ label: 'Collected', val: totalPaid, glow: 'emerald', icon: DollarSign },
          { label: 'Pending', val: totalPending, glow: 'amber', icon: CreditCard },
          { label: 'Overdue', val: totalOverdue, glow: 'rose', icon: CreditCard }].map((s, i) => (
          <div key={i} className="stat-card"><div className={`stat-glow ${s.glow}`} />
            <div className="flex items-center justify-between relative z-10"><div><p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">{s.label}</p><p className="text-xl font-bold text-white mt-1">${s.val.toLocaleString()}</p></div>
            <div className="w-9 h-9 rounded-xl bg-white/[0.04] flex items-center justify-center"><s.icon className="w-4 h-4 text-dark-400" /></div></div></div>))}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" /><input value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" placeholder="Search payments..." /></div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="select w-auto"><option value="all">All Status</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="overdue">Overdue</option></select>
      </div>

      {loading ? <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
      : filtered.length === 0 ? <div className="card p-12 text-center"><CreditCard className="w-12 h-12 text-dark-600 mx-auto mb-4" /><h3 className="text-base font-semibold text-white mb-1">No payments found</h3><p className="text-dark-500 text-sm">Payment records will appear here</p></div>
      : <div className="card overflow-hidden"><table className="w-full"><thead><tr className="border-b border-white/[0.06]"><th className="table-head">Tenant</th><th className="table-head">Amount</th><th className="table-head">Due Date</th><th className="table-head">Paid On</th><th className="table-head">Method</th><th className="table-head">Status</th></tr></thead>
        <tbody>{filtered.map(p => <tr key={p.id} className="table-row"><td className="table-cell font-medium text-white text-sm">{p.tenant_details?.user?.full_name || '—'}</td><td className="table-cell text-white font-semibold text-sm">${Number(p.amount).toLocaleString()}</td><td className="table-cell text-dark-400 text-sm">{new Date(p.due_date).toLocaleDateString()}</td><td className="table-cell text-dark-400 text-sm">{p.payment_date ? new Date(p.payment_date).toLocaleDateString() : '—'}</td><td className="table-cell text-dark-400 text-sm capitalize">{p.method?.replace('_', ' ') || '—'}</td><td className="table-cell"><span className={`badge ${badge(p.status)}`}>{p.status}</span></td></tr>)}</tbody></table></div>}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Record Payment" maxWidth="max-w-lg"
        footer={<><button onClick={() => setShowCreate(false)} className="btn-secondary btn-md">Cancel</button><button onClick={handleCreate as any} disabled={saving} className="btn-primary btn-md">{saving ? 'Saving...' : 'Record Payment'}</button></>}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="bg-red-500/10 border border-red-500/15 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          <div><label className="label">Tenant *</label><select value={form.tenant} onChange={e => setForm({...form, tenant: e.target.value})} className="select" required><option value="">Select tenant</option>{tenantsList.map(t => <option key={t.id} value={t.id}>{t.user?.full_name}</option>)}</select></div>
          <div><label className="label">Lease *</label><select value={form.lease} onChange={e => setForm({...form, lease: e.target.value})} className="select" required><option value="">Select lease</option>{leasesList.map(l => <option key={l.id} value={l.id}>{l.tenant_details?.user?.full_name} — ${Number(l.monthly_rent).toLocaleString()}/mo</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label">Amount *</label><input type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="input" required /></div><div><label className="label">Due Date *</label><input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="input" required /></div></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label">Payment Date</label><input type="date" value={form.payment_date} onChange={e => setForm({...form, payment_date: e.target.value})} className="input" /></div>
            <div><label className="label">Method</label><select value={form.method} onChange={e => setForm({...form, method: e.target.value})} className="select"><option value="bank_transfer">Bank Transfer</option><option value="credit_card">Credit Card</option><option value="check">Check</option><option value="cash">Cash</option></select></div></div>
          <div><label className="label">Status</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="select"><option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option></select></div>
          <div><label className="label">Notes</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="input min-h-[50px] resize-y" /></div>
        </form>
      </Modal>
    </div>
  );
}

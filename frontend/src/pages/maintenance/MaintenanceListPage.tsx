import { useState, useEffect } from 'react';
import { Wrench, Plus, Search, AlertTriangle } from 'lucide-react';
import { maintenanceAPI, unitsAPI } from '../../api/endpoints';
import type { MaintenanceTicket, Unit } from '../../types';
import Modal from '../../components/ui/Modal';

export default function MaintenanceListPage() {
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [unitsList, setUnitsList] = useState<Unit[]>([]);
  const [form, setForm] = useState({ title: '', description: '', unit: '', priority: 'medium', category: 'general' });

  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await maintenanceAPI.list(); setTickets(r.data.results || []); } catch { setTickets([]); } finally { setLoading(false); } };

  const openCreate = async () => {
    setShowCreate(true); setError('');
    try { const r = await unitsAPI.list(); setUnitsList(r.data.results || []); } catch {}
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await maintenanceAPI.create({ title: form.title, description: form.description, unit: form.unit, priority: form.priority, category: form.category } as any);
      setShowCreate(false); setForm({ title: '', description: '', unit: '', priority: 'medium', category: 'general' }); load();
    } catch (err: any) { setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed'); }
    finally { setSaving(false); }
  };

  const filtered = tickets.filter(t => (status === 'all' || t.status === status) && t.title.toLowerCase().includes(search.toLowerCase()));
  const prioBadge = (p: string) => ({ urgent: 'badge-danger', high: 'badge-warning', medium: 'badge-info', low: 'badge-neutral' }[p] || 'badge-neutral');
  const statBadge = (s: string) => ({ open: 'badge-warning', in_progress: 'badge-info', resolved: 'badge-success', closed: 'badge-neutral' }[s] || 'badge-neutral');
  const counts = { open: tickets.filter(t => t.status === 'open').length, progress: tickets.filter(t => t.status === 'in_progress').length, resolved: tickets.filter(t => t.status === 'resolved').length, urgent: tickets.filter(t => t.priority === 'urgent' && t.status !== 'resolved').length };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Maintenance</h1><p className="text-dark-400 text-sm mt-1">{tickets.length} tickets</p></div>
        <button onClick={openCreate} className="btn-primary btn-md"><Plus className="w-4 h-4" /> New Ticket</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[{ l: 'Open', v: counts.open, c: 'text-amber-400' }, { l: 'In Progress', v: counts.progress, c: 'text-sky-400' }, { l: 'Resolved', v: counts.resolved, c: 'text-emerald-400' }, { l: 'Urgent', v: counts.urgent, c: 'text-red-400' }].map((s, i) => (
          <div key={i} className="card p-4 text-center"><p className={`text-xl font-bold ${s.c}`}>{s.v}</p><p className="text-[10px] text-dark-500 uppercase tracking-wider font-semibold mt-1">{s.l}</p></div>))}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" /><input value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" placeholder="Search tickets..." /></div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="select w-auto"><option value="all">All Status</option><option value="open">Open</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option></select>
      </div>

      {loading ? <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
      : filtered.length === 0 ? <div className="card p-12 text-center"><Wrench className="w-12 h-12 text-dark-600 mx-auto mb-4" /><h3 className="text-base font-semibold text-white mb-1">No tickets found</h3><p className="text-dark-500 text-sm mb-4">Maintenance requests will appear here</p><button onClick={openCreate} className="btn-primary btn-md">New Ticket</button></div>
      : <div className="space-y-2">
          {filtered.map((t, i) => (
            <div key={t.id} className="card p-4 flex items-center justify-between animate-slide-up" style={{ animationDelay: `${i * 30}ms` }}>
              <div className="flex items-center gap-3.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${t.priority === 'urgent' ? 'bg-red-500/10' : t.priority === 'high' ? 'bg-amber-500/10' : 'bg-primary-500/10'}`}>
                  {t.priority === 'urgent' ? <AlertTriangle className="w-4 h-4 text-red-400" /> : <Wrench className={`w-4 h-4 ${t.priority === 'high' ? 'text-amber-400' : 'text-primary-400'}`} />}
                </div>
                <div><h3 className="text-sm font-medium text-white">{t.title}</h3><p className="text-xs text-dark-500 mt-0.5">{t.unit_details?.unit_number || 'Unknown'} · {t.category} · {new Date(t.created_at).toLocaleDateString()}</p></div>
              </div>
              <div className="flex items-center gap-2"><span className={`badge ${prioBadge(t.priority)}`}>{t.priority}</span><span className={`badge ${statBadge(t.status)}`}>{t.status.replace('_', ' ')}</span></div>
            </div>))}
        </div>}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Maintenance Ticket" maxWidth="max-w-lg"
        footer={<><button onClick={() => setShowCreate(false)} className="btn-secondary btn-md">Cancel</button><button onClick={handleCreate as any} disabled={saving} className="btn-primary btn-md">{saving ? 'Creating...' : 'Submit Ticket'}</button></>}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="bg-red-500/10 border border-red-500/15 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          <div><label className="label">Title *</label><input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input" placeholder="Brief description of the issue" required /></div>
          <div><label className="label">Unit *</label><select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="select" required><option value="">Select unit</option>{unitsList.map(u => <option key={u.id} value={u.id}>{u.property_name} — Unit {u.unit_number}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Priority</label><select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="select"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
            <div><label className="label">Category</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="select"><option value="general">General</option><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="hvac">HVAC</option><option value="appliance">Appliance</option><option value="structural">Structural</option><option value="pest">Pest Control</option><option value="other">Other</option></select></div>
          </div>
          <div><label className="label">Description</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input min-h-[80px] resize-y" placeholder="Detailed description of the issue..." /></div>
        </form>
      </Modal>
    </div>
  );
}

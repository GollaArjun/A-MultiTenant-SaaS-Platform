import { useState, useEffect } from 'react';
import { Users, Plus, Search, Mail, Phone } from 'lucide-react';
import { tenantsAPI, propertiesAPI, unitsAPI } from '../../api/endpoints';
import type { TenantProfile, Property, Unit } from '../../types';
import Modal from '../../components/ui/Modal';

export default function TenantsListPage() {
  const [tenants, setTenants] = useState<TenantProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [units, setUnits] = useState<Unit[]>([]);
  const [form, setForm] = useState({
    email: '', first_name: '', last_name: '', phone: '',
    unit: '', move_in_date: '', emergency_contact_name: '',
    emergency_contact_phone: '', notes: '',
  });

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const r = await tenantsAPI.list(); setTenants(r.data.results || []); }
    catch { setTenants([]); }
    finally { setLoading(false); }
  };

  const openCreateModal = async () => {
    setShowCreate(true);
    setError('');
    try { const r = await unitsAPI.list(); setUnits(r.data.results || []); }
    catch { setUnits([]); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await tenantsAPI.create({
        user: { email: form.email, first_name: form.first_name, last_name: form.last_name, phone: form.phone } as any,
        unit: form.unit || null,
        move_in_date: form.move_in_date || null,
        emergency_contact_name: form.emergency_contact_name,
        emergency_contact_phone: form.emergency_contact_phone,
        notes: form.notes,
      } as any);
      setShowCreate(false);
      setForm({ email: '', first_name: '', last_name: '', phone: '', unit: '', move_in_date: '', emergency_contact_name: '', emergency_contact_phone: '', notes: '' });
      load();
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.email?.[0] || JSON.stringify(err.response?.data) || 'Failed to create tenant');
    }
    finally { setSaving(false); }
  };

  const filtered = tenants.filter(t =>
    t.user?.full_name?.toLowerCase().includes(search.toLowerCase()) || t.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tenants</h1>
          <p className="text-dark-400 text-sm mt-1">{tenants.length} registered tenants</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary btn-md"><Plus className="w-4 h-4" /> Add Tenant</button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" placeholder="Search tenants..." />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-12 h-12 text-dark-600 mx-auto mb-4" />
          <h3 className="text-base font-semibold text-white mb-1">No tenants yet</h3>
          <p className="text-dark-500 text-sm mb-4">Add tenant profiles to manage residents</p>
          <button onClick={openCreateModal} className="btn-primary btn-md">Add Tenant</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-white/[0.06]">
              <th className="table-head">Tenant</th><th className="table-head">Contact</th><th className="table-head">Unit</th><th className="table-head">Move In</th><th className="table-head">Status</th>
            </tr></thead>
            <tbody>{filtered.map((t, i) => (
              <tr key={t.id} className="table-row animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                <td className="table-cell">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500/20 to-teal-400/15 flex items-center justify-center text-xs font-bold text-primary-400">{t.user?.first_name?.charAt(0) || '?'}</div>
                    <span className="font-medium text-white text-sm">{t.user?.full_name || 'Unknown'}</span>
                  </div>
                </td>
                <td className="table-cell">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs text-dark-400"><Mail className="w-3 h-3" />{t.user?.email}</div>
                    {t.user?.phone && <div className="flex items-center gap-1.5 text-xs text-dark-500"><Phone className="w-3 h-3" />{t.user.phone}</div>}
                  </div>
                </td>
                <td className="table-cell text-dark-300 text-sm">{t.unit ? `${(t.unit as any).property_name || ''} - ${(t.unit as any).unit_number || ''}` : '—'}</td>
                <td className="table-cell text-dark-400 text-sm">{t.move_in_date ? new Date(t.move_in_date).toLocaleDateString() : '—'}</td>
                <td className="table-cell"><span className={`badge ${t.is_active ? 'badge-success' : 'badge-neutral'}`}>{t.is_active ? 'Active' : 'Inactive'}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {/* Create Tenant Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add Tenant" maxWidth="max-w-lg"
        footer={<><button onClick={() => setShowCreate(false)} className="btn-secondary btn-md">Cancel</button><button onClick={handleCreate as any} disabled={saving} className="btn-primary btn-md">{saving ? 'Creating...' : 'Create Tenant'}</button></>}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="bg-red-500/10 border border-red-500/15 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">First Name *</label><input value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} className="input" required /></div>
            <div><label className="label">Last Name *</label><input value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} className="input" required /></div>
          </div>
          <div><label className="label">Email *</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="input" required /></div>
          <div><label className="label">Phone</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="input" placeholder="+1 (555) 123-4567" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Assign Unit</label>
              <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="select">
                <option value="">No unit</option>
                {units.map(u => <option key={u.id} value={u.id}>{u.property_name} — Unit {u.unit_number}</option>)}
              </select>
            </div>
            <div><label className="label">Move In Date</label><input type="date" value={form.move_in_date} onChange={e => setForm({...form, move_in_date: e.target.value})} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Emergency Contact</label><input value={form.emergency_contact_name} onChange={e => setForm({...form, emergency_contact_name: e.target.value})} className="input" /></div>
            <div><label className="label">Emergency Phone</label><input value={form.emergency_contact_phone} onChange={e => setForm({...form, emergency_contact_phone: e.target.value})} className="input" /></div>
          </div>
          <div><label className="label">Notes</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="input min-h-[60px] resize-y" /></div>
        </form>
      </Modal>
    </div>
  );
}

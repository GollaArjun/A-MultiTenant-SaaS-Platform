import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Plus, MapPin, Search, LayoutGrid, List } from 'lucide-react';
import { propertiesAPI } from '../../api/endpoints';
import type { Property } from '../../types';
import Modal from '../../components/ui/Modal';

export default function PropertiesListPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', city: '', state: '', zip_code: '', property_type: 'residential', total_units: '1', description: '' });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const r = await propertiesAPI.list(); setProperties(r.data.results || []); }
    catch { setProperties([]); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await propertiesAPI.create({ ...form, total_units: Number(form.total_units) } as any);
      setShowCreate(false);
      setForm({ name: '', address: '', city: '', state: '', zip_code: '', property_type: 'residential', total_units: '1', description: '' });
      load();
    } catch {}
    finally { setSaving(false); }
  };

  const filtered = properties.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.city.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Properties</h1>
          <p className="text-dark-400 text-sm mt-1">{properties.length} properties in your portfolio</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-md"><Plus className="w-4 h-4" /> Add Property</button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" placeholder="Search properties..." />
        </div>
        <div className="flex bg-dark-800 rounded-xl border border-white/[0.06] p-0.5">
          <button onClick={() => setView('grid')} className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'bg-primary-500/10 text-primary-400' : 'text-dark-500 hover:text-white'}`}><LayoutGrid className="w-4 h-4" /></button>
          <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'bg-primary-500/10 text-primary-400' : 'text-dark-500 hover:text-white'}`}><List className="w-4 h-4" /></button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-60" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Building2 className="w-12 h-12 text-dark-600 mx-auto mb-4" />
          <h3 className="text-base font-semibold text-white mb-1">No properties yet</h3>
          <p className="text-dark-500 text-sm mb-5">Add your first property to get started</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary btn-md">Add Property</button>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p, i) => (
            <div key={p.id} onClick={() => navigate(`/properties/${p.id}`)} className="card card-interactive cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="h-32 bg-gradient-to-br from-primary-600/15 to-cyan-600/10 rounded-t-2xl flex items-center justify-center">
                <Building2 className="w-10 h-10 text-primary-400/40" />
              </div>
              <div className="p-5">
                <h3 className="text-sm font-semibold text-white">{p.name}</h3>
                <div className="flex items-center gap-1 text-xs text-dark-500 mt-1"><MapPin className="w-3 h-3" />{p.city}, {p.state}</div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.04]">
                  <div className="text-center"><p className="text-base font-bold text-white">{p.unit_count}</p><p className="text-[10px] text-dark-500">Units</p></div>
                  <div className="text-center"><p className="text-base font-bold text-emerald-400">{p.occupancy_rate}%</p><p className="text-[10px] text-dark-500">Occupied</p></div>
                  <span className={`badge ${p.property_type === 'residential' ? 'badge-teal' : p.property_type === 'commercial' ? 'badge-violet' : 'badge-neutral'}`}>{p.property_type}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-white/[0.06]"><th className="table-head">Property</th><th className="table-head">Location</th><th className="table-head">Type</th><th className="table-head">Units</th><th className="table-head">Occupancy</th></tr></thead>
            <tbody>{filtered.map(p => (
              <tr key={p.id} onClick={() => navigate(`/properties/${p.id}`)} className="table-row cursor-pointer">
                <td className="table-cell font-medium text-white">{p.name}</td>
                <td className="table-cell text-dark-400">{p.city}, {p.state}</td>
                <td className="table-cell"><span className="badge badge-teal capitalize">{p.property_type}</span></td>
                <td className="table-cell text-dark-300">{p.unit_count}</td>
                <td className="table-cell"><span className="text-emerald-400 font-semibold">{p.occupancy_rate}%</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add Property" maxWidth="max-w-md"
        footer={<><button onClick={() => setShowCreate(false)} className="btn-secondary btn-md">Cancel</button><button onClick={handleCreate as any} disabled={saving} className="btn-primary btn-md">{saving ? 'Creating...' : 'Create Property'}</button></>}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div><label className="label">Name</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input" required /></div>
          <div><label className="label">Address</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="input" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">City</label><input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="input" /></div>
            <div><label className="label">State</label><input value={form.state} onChange={e => setForm({...form, state: e.target.value})} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Zip Code</label><input value={form.zip_code} onChange={e => setForm({...form, zip_code: e.target.value})} className="input" /></div>
            <div><label className="label">Type</label><select value={form.property_type} onChange={e => setForm({...form, property_type: e.target.value})} className="select"><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="mixed">Mixed</option></select></div>
          </div>
          <div><label className="label">Total Units</label><input type="number" min="1" value={form.total_units} onChange={e => setForm({...form, total_units: e.target.value})} className="input" /></div>
        </form>
      </Modal>
    </div>
  );
}

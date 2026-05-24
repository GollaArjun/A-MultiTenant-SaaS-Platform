import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Calendar } from 'lucide-react';
import { propertiesAPI } from '../../api/endpoints';
import type { Property } from '../../types';

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (id) propertiesAPI.get(id).then(r => setProperty(r.data)).catch(() => navigate('/properties')).finally(() => setLoading(false)); }, [id]);

  if (loading) return <div className="skeleton h-96" />;
  if (!property) return null;

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('/properties')} className="btn-ghost btn-sm -ml-2"><ArrowLeft className="w-4 h-4" /> Back to Properties</button>

      <div className="card p-7">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/15 to-cyan-400/10 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-8 h-8 text-primary-400" />
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">{property.name}</h1>
            <div className="flex items-center gap-4 mt-1.5 flex-wrap">
              <span className="flex items-center gap-1 text-dark-400 text-sm"><MapPin className="w-3.5 h-3.5" />{property.address}, {property.city}, {property.state} {property.zip_code}</span>
              {property.year_built && <span className="flex items-center gap-1 text-dark-400 text-sm"><Calendar className="w-3.5 h-3.5" />Built {property.year_built}</span>}
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span className="badge badge-teal capitalize">{property.property_type}</span>
              <span className="badge badge-success">{property.occupancy_rate}% Occupied</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mt-7 pt-6 border-t border-white/[0.04]">
          {[
            { l: 'Total Units', v: property.unit_count, c: 'text-white' },
            { l: 'Occupied', v: property.occupied_units, c: 'text-emerald-400' },
            { l: 'Vacant', v: property.vacant_units, c: 'text-amber-400' },
            { l: 'Rate', v: `${property.occupancy_rate}%`, c: 'text-primary-400' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className={`text-xl font-bold ${s.c}`}>{s.v}</p>
              <p className="text-[10px] text-dark-500 mt-0.5 uppercase tracking-wider font-semibold">{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      {property.units && property.units.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]"><h3 className="text-sm font-semibold text-white">Units ({property.units.length})</h3></div>
          <table className="w-full">
            <thead><tr className="border-b border-white/[0.06]">
              <th className="table-head">Unit</th><th className="table-head">Bed/Bath</th><th className="table-head">Rent</th><th className="table-head">Status</th><th className="table-head">Floor</th>
            </tr></thead>
            <tbody>{property.units.map(u => (
              <tr key={u.id} className="table-row">
                <td className="table-cell font-medium text-white">{u.unit_number}</td>
                <td className="table-cell text-dark-400">{u.bedrooms}BD / {u.bathrooms}BA</td>
                <td className="table-cell text-white">${Number(u.rent_amount).toLocaleString()}/mo</td>
                <td className="table-cell"><span className={`badge ${u.status === 'occupied' ? 'badge-success' : u.status === 'vacant' ? 'badge-warning' : 'badge-neutral'}`}>{u.status}</span></td>
                <td className="table-cell text-dark-400">{u.floor}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

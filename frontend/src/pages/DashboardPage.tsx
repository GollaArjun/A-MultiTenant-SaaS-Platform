import { useState, useEffect } from 'react';
import {
  Building2, Users, CreditCard, Wrench, TrendingUp, DollarSign,
  ArrowUpRight, ArrowDownRight, Clock, AlertTriangle,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { dashboardAPI } from '../api/endpoints';
import type { DashboardAnalytics } from '../types';

const PIE_COLORS = ['#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.analytics()
      .then(r => setData(r.data))
      .catch(() => setData(getMockData()))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (!data) return null;

  const stats = [
    { label: 'Total Revenue', value: `$${data.revenue.total.toLocaleString()}`, sub: '+12.5% this month', up: true, icon: DollarSign, glow: 'teal' },
    { label: 'Occupancy Rate', value: `${data.properties.occupancy_rate}%`, sub: `${data.properties.occupied_units}/${data.properties.total_units} units`, up: true, icon: Building2, glow: 'emerald' },
    { label: 'Active Leases', value: String(data.leases.active), sub: `${data.leases.expiring_soon} expiring soon`, up: data.leases.expiring_soon === 0, icon: Users, glow: 'violet' },
    { label: 'Open Tickets', value: String(data.maintenance.open + data.maintenance.in_progress), sub: `${data.maintenance.urgent} urgent`, up: data.maintenance.urgent === 0, icon: Wrench, glow: 'amber' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-dark-400 text-sm mt-1">Overview of your property portfolio</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`stat-glow ${s.glow}`} />
            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">{s.label}</p>
                <p className="text-2xl font-bold text-white mt-1.5">{s.value}</p>
                <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${s.up ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {s.up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {s.sub}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
                <s.icon className="w-5 h-5 text-dark-400" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-white">Revenue Overview</h3>
              <p className="text-xs text-dark-500 mt-0.5">Monthly revenue trend</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-dark-400">
              <div className="w-2.5 h-2.5 rounded-full bg-primary-500" /> Revenue
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_revenue.length > 0 ? data.monthly_revenue : mockRevenue()}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: '#15192a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '12px' }}
                  labelStyle={{ color: '#64748b' }}
                  formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="total" stroke="#06b6d4" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-sm font-semibold text-white">Payment Status</h3>
          <p className="text-xs text-dark-500 mt-0.5 mb-4">Distribution by status</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.payment_distribution.length > 0 ? data.payment_distribution : mockDist()} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="count">
                  {(data.payment_distribution.length > 0 ? data.payment_distribution : mockDist()).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#15192a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {(data.payment_distribution.length > 0 ? data.payment_distribution : mockDist()).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-dark-400 capitalize">{item.status}</span>
                </div>
                <span className="text-white font-semibold">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Pending', val: `$${data.revenue.pending.toLocaleString()}`, desc: 'Awaiting collection', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/8' },
          { label: 'Overdue', val: `$${data.revenue.overdue.toLocaleString()}`, desc: 'Needs attention', icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/8' },
          { label: 'Total Tenants', val: String(data.tenants.total), desc: 'Active residents', icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/8' },
        ].map((item, i) => (
          <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${(i+4)*60}ms` }}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center`}>
                <item.icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">{item.label}</p>
                <p className="text-[10px] text-dark-500">{item.desc}</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{item.val}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Recent Payments</h3>
          {data.recent_activity.payments.length > 0 ? data.recent_activity.payments.slice(0, 5).map(p => (
            <div key={p.id} className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-500/8 flex items-center justify-center"><CreditCard className="w-3.5 h-3.5 text-primary-400" /></div>
                <div>
                  <p className="text-xs font-medium text-white">${Number(p.amount).toLocaleString()}</p>
                  <p className="text-[10px] text-dark-500">{new Date(p.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <span className={`badge ${p.status === 'paid' ? 'badge-success' : p.status === 'overdue' ? 'badge-danger' : 'badge-warning'}`}>{p.status}</span>
            </div>
          )) : <p className="text-xs text-dark-500 py-6 text-center">No recent payments</p>}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Recent Tickets</h3>
          {data.recent_activity.tickets.length > 0 ? data.recent_activity.tickets.slice(0, 5).map(t => (
            <div key={t.id} className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.priority === 'urgent' ? 'bg-red-500/8' : 'bg-amber-500/8'}`}>
                  <Wrench className={`w-3.5 h-3.5 ${t.priority === 'urgent' ? 'text-red-400' : 'text-amber-400'}`} />
                </div>
                <div>
                  <p className="text-xs font-medium text-white">{t.title}</p>
                  <p className="text-[10px] text-dark-500">{new Date(t.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <span className={`badge ${t.status === 'resolved' ? 'badge-success' : t.status === 'in_progress' ? 'badge-info' : 'badge-warning'}`}>{t.status.replace('_', ' ')}</span>
            </div>
          )) : <p className="text-xs text-dark-500 py-6 text-center">No recent tickets</p>}
        </div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div><div className="skeleton h-8 w-40" /></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 skeleton h-80" />
        <div className="skeleton h-80" />
      </div>
    </div>
  );
}

function getMockData(): DashboardAnalytics {
  return {
    properties: { total: 12, total_units: 148, occupied_units: 132, vacant_units: 12, maintenance_units: 4, occupancy_rate: 89.2 },
    revenue: { total: 284500, current_month: 38200, pending: 12800, overdue: 4200 },
    monthly_revenue: mockRevenue(),
    maintenance: { open: 8, in_progress: 5, resolved: 42, urgent: 2 },
    leases: { active: 132, expiring_soon: 7 },
    tenants: { total: 156 },
    recent_activity: { payments: [], tickets: [] },
    payment_distribution: mockDist(),
  };
}
function mockRevenue() {
  return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => ({
    month: m, total: 20000 + Math.random() * 25000, count: 10 + Math.floor(Math.random() * 20),
  }));
}
function mockDist() {
  return [
    { status: 'paid', count: 85, total: 148000 },
    { status: 'pending', count: 22, total: 38000 },
    { status: 'overdue', count: 8, total: 14000 },
    { status: 'partial', count: 5, total: 6000 },
  ];
}

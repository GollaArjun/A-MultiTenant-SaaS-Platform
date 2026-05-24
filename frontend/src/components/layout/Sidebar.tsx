import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, FileText, CreditCard,
  Wrench, Bell, FolderOpen, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/properties', label: 'Properties', icon: Building2 },
  { path: '/tenants', label: 'Tenants', icon: Users },
  { path: '/leases', label: 'Leases', icon: FileText },
  { path: '/payments', label: 'Payments', icon: CreditCard },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/documents', label: 'Documents', icon: FolderOpen },
  { path: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out border-r border-white/[0.06] ${
        collapsed ? 'w-[68px]' : 'w-[248px]'
      }`}
      style={{ background: 'linear-gradient(180deg, #0f1420 0%, #0a0e18 100%)' }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-cyan-400 flex items-center justify-center flex-shrink-0 shadow-glow">
          <Building2 className="w-[18px] h-[18px] text-white" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <span className="font-bold text-[15px] text-white tracking-tight">PropManager</span>
            <span className="block text-[10px] text-primary-500/80 font-medium tracking-wider uppercase">Pro Dashboard</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
        {!collapsed && (
          <p className="text-[10px] font-bold text-dark-600 uppercase tracking-[0.12em] px-3.5 pt-2 pb-2">Menu</p>
        )}
        {navItems.map((item) => {
          const isActive = item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-primary-400' : ''}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-400" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="p-2.5 border-t border-white/[0.04]">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-dark-500 hover:text-dark-300 hover:bg-white/[0.04] transition-all text-xs"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : (
            <><ChevronLeft className="w-4 h-4" /> <span>Collapse</span></>
          )}
        </button>
      </div>
    </aside>
  );
}

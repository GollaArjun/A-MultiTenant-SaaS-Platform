import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, User, Search, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const { user, organizations, currentOrg, setCurrentOrg, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showOrgMenu, setShowOrgMenu] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const orgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false);
      if (orgRef.current && !orgRef.current.contains(e.target as Node)) setShowOrgMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header className="h-16 border-b border-white/[0.06] flex items-center justify-between px-6 sticky top-0 z-30 bg-dark-900/70 backdrop-blur-xl">
      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500 group-focus-within:text-primary-500 transition-colors" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-dark-800/60 border border-white/[0.06] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-dark-500 outline-none focus:border-primary-500/40 focus:ring-1 focus:ring-primary-500/15 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Org Switcher */}
        {organizations.length > 0 && (
          <div className="relative" ref={orgRef}>
            <button
              onClick={() => setShowOrgMenu(!showOrgMenu)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-dark-800/40 border border-white/[0.06] hover:border-white/[0.1] transition-all text-sm"
            >
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-500/30 to-cyan-400/20 flex items-center justify-center">
                <Building2 className="w-3 h-3 text-primary-400" />
              </div>
              <span className="text-dark-200 max-w-[120px] truncate text-xs font-medium">{currentOrg?.name || 'Select Org'}</span>
              <ChevronDown className="w-3 h-3 text-dark-500" />
            </button>

            {showOrgMenu && (
              <div className="absolute right-0 mt-2 w-56 modal p-1.5 animate-slide-down">
                {organizations.map((org) => (
                  <button
                    key={org.id}
                    onClick={() => { setCurrentOrg(org); setShowOrgMenu(false); window.location.reload(); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      currentOrg?.id === org.id ? 'bg-primary-500/10 text-primary-400' : 'text-dark-400 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-primary-500/10 flex items-center justify-center text-[10px] font-bold text-primary-400">
                      {org.name.charAt(0)}
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-xs">{org.name}</div>
                      <div className="text-[10px] text-dark-500 capitalize">{org.role.replace('_', ' ')}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications */}
        <button onClick={() => navigate('/notifications')} className="btn-icon relative">
          <Bell className="w-[18px] h-[18px]" />
        </button>

        {/* User */}
        <div className="relative" ref={userRef}>
          <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-xl hover:bg-white/[0.04] transition-all">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center text-xs font-bold text-white shadow-sm">
              {user?.first_name?.charAt(0) || 'U'}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-white leading-tight">{user?.full_name || 'User'}</div>
              <div className="text-[10px] text-dark-500">{user?.email}</div>
            </div>
            <ChevronDown className="w-3 h-3 text-dark-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 modal p-1.5 animate-slide-down">
              <button onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-dark-400 hover:bg-white/[0.04] hover:text-white transition-colors">
                <User className="w-4 h-4" /> Profile
              </button>
              <div className="my-1 border-t border-white/[0.06]" />
              <button onClick={() => { logout(); navigate('/login'); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

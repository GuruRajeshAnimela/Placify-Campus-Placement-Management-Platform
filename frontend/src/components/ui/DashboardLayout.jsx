import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandMark } from './BrandMark';

export function DashboardLayout({ navItems, title, subtitle, children }) {
  const { user, activeUniversity, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#121417] border-r border-[#252A32]">
      <div>
        <div className="h-16 px-5 flex items-center border-b border-[#252A32]">
          <BrandMark university={activeUniversity} />
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#9EFF00] bg-[#1C2026]'
                      : 'text-[#8B949E] hover:text-white hover:bg-[#1C2026]/50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-[#9EFF00]"
                      />
                    )}
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#9EFF00]' : 'text-[#6E7681]'}`} />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-[#252A32] space-y-2">
        <div className="rounded-lg border border-[#252A32] bg-[#1C2026] px-3 py-2.5">
          <p className="text-xs font-medium text-white truncate">{user?.fullName}</p>
          <p className="text-[11px] text-[#6E7681] truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#8B949E] hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/70"
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 w-64 h-full"
            >
              <SidebarContent />
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-3 rounded-lg p-1 text-[#8B949E] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-[#252A32] bg-[#0D0F12]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-[#252A32] bg-[#1C2026] p-2 text-[#8B949E] hover:text-white"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-white truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#8B949E] truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-[#252A32] bg-[#121417] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#84F40C]" />
              <span className="text-xs font-medium text-[#8B949E]">
                {activeUniversity?.shortName || 'CAMPUS'}
              </span>
            </div>
            <span className="rounded-md border border-[#84F40C]/30 bg-[#84F40C]/10 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#9EFF00]">
              {user?.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

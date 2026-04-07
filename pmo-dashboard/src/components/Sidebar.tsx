import React from 'react';
import { LayoutDashboard, Users, Briefcase, FolderKanban, Bug, TrendingUp, X } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

interface SidebarProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  /** Mobile: whether the drawer is open */
  isOpen?: boolean;
  /** Mobile: close the drawer */
  onClose?: () => void;
}

export const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects',  label: 'Projects',  icon: FolderKanban  },
  { id: 'resources', label: 'Resources', icon: Users          },
  { id: 'clients',   label: 'Clients',   icon: Briefcase      },
  { id: 'defects',   label: 'Defects',   icon: Bug            },
  { id: 'delivery',  label: 'Delivery',  icon: TrendingUp     },
];

export function isActiveTab(activeTab: string, itemId: string): boolean {
  if (itemId === 'projects')  return activeTab === 'projects'  || activeTab === 'project-snapshot';
  if (itemId === 'resources') return activeTab === 'resources' || activeTab === 'resource-profile';
  if (itemId === 'clients')   return activeTab === 'clients'   || activeTab === 'client-details';
  return activeTab === itemId;
}

export function Sidebar({ activeTab, onTabChange, isOpen = false, onClose }: SidebarProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  const handleNavClick = (id: string) => {
    onTabChange(id);
    onClose?.();       // close the drawer on mobile after selection
  };

  const navList = (showLabels: boolean) => (
    <nav className="flex-1 px-2 py-6">
      <ul className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActiveTab(activeTab, item.id);
          return (
            <li key={item.id}>
              <button
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors duration-200 ${
                  active
                    ? 'bg-white text-[#245269] font-semibold'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
                title={!showLabels ? item.label : ''}
              >
                <div className="w-6 flex justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 flex-shrink-0" />
                </div>
                {showLabels && (
                  <span className="ml-3 text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      {/* ── MOBILE: full-width drawer (hidden on md+) ─────────────────── */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-[#394253] text-white z-50 flex flex-col
          transition-transform duration-300 ease-in-out md:hidden
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="w-6 h-6 text-white" />
            <span className="text-lg font-bold tracking-wide">PMO</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {navList(true)}

        <div className="px-4 pb-6 text-gray-400 text-xs text-center">Version 1.0</div>
      </aside>

      {/* ── TABLET (md) + DESKTOP (lg+): persistent sidebar ──────────── */}
      <div
        className={`hidden md:flex bg-[#394253] text-white h-screen flex-col flex-shrink-0
          transition-[width] duration-300 ease-in-out will-change-[width]
          ${isHovered ? 'w-64' : 'w-16'}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >

        {navList(isHovered)}
      </div>
    </>
  );
}

import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Home, List, Navigation } from 'lucide-react';
import { useSensors } from '@/hooks/useSensors';
export function TopTabbedLayout() {
  // Start sensors tracking at the root level so it stays active across tabs
  useSensors();
  const tabs = [
    { name: 'HOME', path: '/', icon: Home },
    { name: 'DESTINATIONS', path: '/destinations', icon: List },
    { name: 'NAVIGATION', path: '/navigation', icon: Navigation },
  ];
  return (
    <div className="flex flex-col h-screen w-full bg-black text-white overflow-hidden">
      {/* Top Tabs */}
      <nav className="flex w-full border-b border-white/10 bg-black pt-safe">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              cn(
                "flex-1 flex flex-col items-center justify-center py-4 text-xs font-bold transition-all border-b-4",
                isActive
                  ? "border-[#FF8C00] text-[#FF8C00]"
                  : "border-transparent text-muted-foreground hover:text-white"
              )
            }
          >
            <tab.icon className="w-5 h-5 mb-1" />
            <span>{tab.name}</span>
          </NavLink>
        ))}
      </nav>
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <Outlet />
      </main>
    </div>
  );
}
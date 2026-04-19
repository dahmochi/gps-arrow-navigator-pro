import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Home, List, Navigation, Map as MapIcon, MoreVertical, Compass } from 'lucide-react';
import { useSensors } from '@/hooks/useSensors';
export function TopTabbedLayout() {
  useSensors();
  const tabs = [
    { name: 'HOME', path: '/', icon: Home },
    { name: 'DESTINATIONS', path: '/destinations', icon: List },
    { name: 'NAVIGATION', path: '/navigation', icon: Navigation },
    { name: 'MAP', path: '/map', icon: MapIcon },
  ];
  return (
    <div className="flex flex-col h-screen w-full bg-black text-white overflow-hidden">
      {/* App Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-black border-b border-white/10 z-50">
        <div className="flex items-center gap-2">
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-[#FF8C00]" />
          <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-[#FF8C00] to-[#E55A1B] bg-clip-text text-transparent uppercase">
            GPS Arrow Pro Navigator
          </h1>
        </div>
        <div className="flex items-center gap-4 text-white/70">
          <Compass className="w-5 h-5" />
          <MoreVertical className="w-5 h-5" />
        </div>
      </header>
      {/* Navigation Tabs */}
      <nav className="flex w-full bg-black border-b border-white/5 z-40">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              cn(
                "flex-1 flex flex-col items-center justify-center py-3 text-[10px] font-black transition-all relative",
                isActive
                  ? "text-[#FF8C00]"
                  : "text-muted-foreground hover:text-white"
              )
            }
          >
            <span className="mb-0.5">{tab.name}</span>
            {({ isActive }) => isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF8C00] shadow-[0_0_10px_rgba(255,140,0,0.8)]" />
            )}
          </NavLink>
        ))}
      </nav>
      {/* Main Viewport */}
      <main className="flex-1 overflow-hidden relative flex flex-col bg-black">
        <Outlet />
      </main>
    </div>
  );
}
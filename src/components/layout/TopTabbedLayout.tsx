import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Home, List, Navigation, Map as MapIcon, MoreVertical, Compass } from 'lucide-react';
import { useSensors } from '@/hooks/useSensors';
import { useNavigationStore } from '@/store/useNavigationStore';
import { motion, AnimatePresence } from 'framer-motion';
export function TopTabbedLayout() {
  useSensors();
  const isPolicyBlocked = useNavigationStore((s) => s.isPolicyBlocked);
  const location = useLocation();
  const tabs = [
    { name: 'HOME', path: '/', icon: Home },
    { name: 'DESTINATIONS', path: '/destinations', icon: List },
    { name: 'NAVIGATION', path: '/navigation', icon: Navigation },
    { name: 'MAP', path: '/map', icon: MapIcon },
  ];
  return (
    <div className="flex-1 flex flex-col h-screen w-full bg-black text-white overflow-hidden">
      {/* App Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-black border-b border-white/10 z-50">
        <div className="flex items-center gap-2">
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-[#FF8C00]" />
          <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-[#FF8C00] to-[#E55A1B] bg-clip-text text-transparent uppercase">
            GPS Arrow Pro Navigator
          </h1>
        </div>
        <div className="flex items-center gap-4 text-white/70">
          <Compass className="w-5 h-5 hover:text-[#FF8C00] transition-colors cursor-pointer" />
          <MoreVertical className="w-5 h-5 hover:text-[#FF8C00] transition-colors cursor-pointer" />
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
                "flex-1 flex flex-col items-center justify-center py-3 text-[10px] font-black transition-all relative outline-none",
                isActive
                  ? "text-[#FF8C00]"
                  : "text-muted-foreground hover:text-white"
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className="mb-0.5">{tab.name}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF8C00] shadow-[0_0_15px_rgba(255,140,0,0.9)]" 
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      {/* Main Viewport with Transitions */}
      <main className="flex-1 overflow-hidden relative flex flex-col bg-black">
        {isPolicyBlocked && (
          <div className="p-2 bg-[#FF8C00]/90 backdrop-blur-sm text-black text-xs font-bold text-center border-b border-white/20 z-10">
            GPS disabled by site permissions policy (sandbox limitation). Enable location on real device/deployed app.
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex-1 flex flex-col h-full w-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
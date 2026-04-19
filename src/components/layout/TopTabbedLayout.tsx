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
    <div className="flex-1 flex flex-col h-screen w-full bg-black text-white overflow-hidden selection:bg-[#FF8C00]/30">
      {/* Fixed Sticky Header */}
      <header className="shrink-0 flex items-center justify-between px-5 py-4 bg-black border-b border-white/10 z-50">
        <div className="flex items-center gap-3">
          <motion.div 
            initial={{ rotate: -10 }}
            animate={{ rotate: 0 }}
            className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-[#FF8C00] drop-shadow-[0_0_10px_rgba(255,140,0,0.6)]" 
          />
          <h1 className="text-sm font-black tracking-[0.1em] bg-gradient-to-r from-[#FF8C00] via-[#FFA500] to-[#E55A1B] bg-clip-text text-transparent uppercase italic">
            GPS ARROW PRO
          </h1>
        </div>
        <div className="flex items-center gap-5 text-white/50">
          <Compass className="w-5 h-5 hover:text-[#FF8C00] transition-colors cursor-pointer active:scale-90" />
          <MoreVertical className="w-5 h-5 hover:text-[#FF8C00] transition-colors cursor-pointer active:scale-90" />
        </div>
      </header>
      {/* Persistent Sticky Tabs */}
      <nav className="shrink-0 flex w-full bg-black border-b border-white/5 z-40">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              cn(
                "flex-1 flex flex-col items-center justify-center py-4 text-[10px] font-black transition-all relative outline-none",
                isActive ? "text-[#FF8C00]" : "text-muted-foreground hover:text-white/80"
              )
            }
          >
            {({ isActive }) => (
              <motion.div 
                whileTap={{ scale: 0.92 }}
                className="flex flex-col items-center w-full"
              >
                <span className="tracking-tighter">{tab.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF8C00] shadow-[0_-2px_15px_rgba(255,140,0,0.8)]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>
      {/* Main Viewport with Transitions */}
      <main className="flex-1 overflow-hidden relative flex flex-col bg-black">
        {isPolicyBlocked && (
          <div className="py-2.5 px-4 bg-[#FF8C00] text-black text-[10px] font-black text-center uppercase tracking-widest z-10 shadow-lg">
            Sandbox GPS Block Active • Deploy for Full Capability
          </div>
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.15, ease: "circOut" }}
            className="flex-1 flex flex-col h-full w-full overflow-hidden"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
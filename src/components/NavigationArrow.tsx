import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
interface NavigationArrowProps {
  rotation: number; // The angle the arrow should point (relative to device top)
  isAligned: boolean; // Whether the user is facing the target
  className?: string;
}
export function NavigationArrow({ rotation, isAligned, className }: NavigationArrowProps) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <motion.div
        animate={{ rotate: rotation }}
        transition={{ 
          type: 'spring', 
          stiffness: 60, 
          damping: 15,
          mass: 1 
        }}
        className="relative w-64 h-64 flex items-center justify-center"
      >
        {/* Glow effect when aligned */}
        <AnimatePresence>
          {isAligned && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 0.4 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="absolute inset-0 bg-[#FF8C00] rounded-full blur-3xl"
            />
          )}
        </AnimatePresence>
        {/* The Arrow SVG */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-[0_0_15px_rgba(255,140,0,0.5)]"
        >
          <defs>
            <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF8C00" />
              <stop offset="100%" stopColor="#E55A1B" />
            </linearGradient>
            <filter id="shadow">
              <feDropShadow dx="0" dy="2" stdDeviation="1" floodColor="black" />
            </filter>
          </defs>
          {/* Modern Arrow Shape */}
          <motion.path
            d="M50 5 L10 85 L50 70 L90 85 Z"
            fill="url(#arrowGradient)"
            stroke="#000000"
            strokeWidth="0.5"
            animate={isAligned ? {
              scale: [1, 1.05, 1],
            } : {}}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </svg>
      </motion.div>
      {/* Target Marker Indicator */}
      <div className="absolute top-0 w-1 h-4 bg-white/20 rounded-full" />
    </div>
  );
}
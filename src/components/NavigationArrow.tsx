import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
interface NavigationArrowProps {
  rotation: number;
  isAligned: boolean;
  className?: string;
}
export function NavigationArrow({ rotation, isAligned, className }: NavigationArrowProps) {
  return (
    <div className={cn("relative flex items-center justify-center w-72 h-72", className)}>
      {/* Dynamic Engagement Rings */}
      <AnimatePresence>
        {isAligned && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 0.8 }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "easeOut" }}
            className="absolute inset-0 border-[3px] border-[#FF8C00] rounded-full blur-[2px]"
          />
        )}
      </AnimatePresence>
      {/* Spatial North Reference */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20">
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-1 h-3 bg-white/20 rounded-full" />
          <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_15px_#fff]" />
        </div>
      </div>
      {/* Guidance Engine */}
      <motion.div
        animate={{ rotate: rotation }}
        transition={{
          type: 'spring',
          stiffness: 90,
          damping: 20,
          mass: 0.7
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Glow Core */}
        <AnimatePresence>
          {isAligned && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#FF8C00] rounded-full blur-[80px]"
            />
          )}
        </AnimatePresence>
        {/* Sharp Tall Arrow - 3D Gradient Aesthetic */}
        <svg
          viewBox="0 0 100 100"
          className="w-[88%] h-[88%] drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)] filter"
        >
          <defs>
            <linearGradient id="3dArrowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF200" />
              <stop offset="30%" stopColor="#FF8C00" />
              <stop offset="70%" stopColor="#E55A1B" />
              <stop offset="100%" stopColor="#9E350E" />
            </linearGradient>
            <filter id="innerShadow">
              <feOffset dx="0" dy="2" />
              <feGaussianBlur stdDeviation="1" result="offset-blur" />
              <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
              <feFlood floodColor="black" floodOpacity="0.4" result="color" />
              <feComposite operator="in" in="color" in2="inverse" result="shadow" />
              <feComposite operator="over" in="shadow" in2="SourceGraphic" />
            </filter>
          </defs>
          <motion.path
            d="M50 2 L14 96 L50 78 L86 96 Z"
            fill="url(#3dArrowGradient)"
            stroke="rgba(0,0,0,0.3)"
            strokeWidth="0.8"
            filter="url(#innerShadow)"
            animate={isAligned ? { scale: [1, 1.04, 1] } : {}}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>
      {/* Decorative Outer Compass Ring */}
      <div className="absolute inset-0 border border-white/5 rounded-full pointer-events-none" />
      <div className="absolute inset-4 border border-white/[0.03] rounded-full pointer-events-none" />
    </div>
  );
}
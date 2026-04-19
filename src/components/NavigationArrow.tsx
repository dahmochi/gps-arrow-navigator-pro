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
      {/* Target Alignment Rings */}
      <AnimatePresence>
        {isAligned && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
            className="absolute inset-0 border-2 border-[#FF8C00]/40 rounded-full"
          />
        )}
      </AnimatePresence>
      {/* North Indicator (Fixed to device top) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
        <div className="w-1.5 h-1.5 bg-white/40 rounded-full shadow-glow" />
      </div>
      {/* Rotating Content */}
      <motion.div
        animate={{ rotate: rotation }}
        transition={{
          type: 'spring',
          stiffness: 70,
          damping: 18,
          mass: 0.8
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Glow effect when aligned */}
        <AnimatePresence>
          {isAligned && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#FF8C00] rounded-full blur-[60px]"
            />
          )}
        </AnimatePresence>
        {/* The Arrow SVG - Sharp Tall Triangle */}
        <svg
          viewBox="0 0 100 100"
          className="w-[85%] h-[85%] drop-shadow-[0_0_20px_rgba(255,140,0,0.4)]"
        >
          <defs>
            <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFC800" />
              <stop offset="60%" stopColor="#FF8C00" />
              <stop offset="100%" stopColor="#E55A1B" />
            </linearGradient>
          </defs>
          <motion.path
            d="M50 2 L12 95 L50 78 L88 95 Z"
            fill="url(#arrowGradient)"
            stroke="#000000"
            strokeWidth="0.5"
            animate={isAligned ? {
              scale: [1, 1.08, 1],
            } : {}}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </svg>
      </motion.div>
    </div>
  );
}
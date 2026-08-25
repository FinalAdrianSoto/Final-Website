import { motion } from "motion/react";
import * as React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  isDark: boolean;
  onClick?: () => void;
  whileHover?: any;
}

export default function GlassCard({
  children,
  className = "",
  isDark,
  onClick,
  whileHover,
}: GlassCardProps) {
  const defaultHover = { y: -10, scale: 1.02 };

  return (
    <motion.div
      whileHover={whileHover !== undefined ? whileHover : defaultHover}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`
        relative overflow-hidden rounded-2xl cursor-pointer
        ${isDark ? "glass-dark" : "glass"}
        ${className}
      `}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none rounded-2xl" />
      {children}
    </motion.div>
  );
}

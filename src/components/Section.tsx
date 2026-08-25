import { motion } from "motion/react";
import * as React from "react";
import { ChevronDown } from "lucide-react";

interface SectionProps {
  children: React.ReactNode;
  id: string;
  showScrollPulse?: boolean;
  isDark: boolean;
  bgImage?: string;
  className?: string;
}

export default function Section({
  children,
  id,
  showScrollPulse = true,
  isDark,
  bgImage,
  className = "",
}: SectionProps) {
  return (
    <section
      id={id}
      className={`relative min-h-screen flex flex-col items-center justify-center overflow-hidden ${className}`}
    >
      {bgImage && (
        <div className="absolute inset-0 z-0">
          <img
            src={bgImage}
            alt=""
            className="w-full h-full object-cover opacity-20 grayscale"
            referrerPolicy="no-referrer"
          />
          <div
            className={`absolute inset-0 ${isDark ? "bg-black/60" : "bg-white/60"}`}
          />
        </div>
      )}

      <div className="relative z-10 w-full flex flex-col items-center justify-center">
        {children}

        {showScrollPulse && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="flex flex-col items-center mt-24 pointer-events-none"
          >
            <span className={`text-sm tracking-[0.8em] md:tracking-[1em] uppercase font-display italic mb-6 ${isDark ? "text-[#e6007e]/80" : "text-pink-accent/60"}`}>
              UNRAVEL
            </span>

            {/* Desktop original sliding pulse */}
            <div
              className={`hidden md:flex relative h-24 w-[2px] min-w-[2px] shrink-0 flex-col items-center mt-2 overflow-hidden`}
              style={{ transform: "translate3d(0,0,0)" } as any}
            >
              <motion.div
                className={`w-[2px] min-w-[2px] shrink-0 h-16 bg-gradient-to-b from-transparent ${isDark ? "via-[#e6007e]" : "via-pink-accent"} to-transparent`}
                animate={{
                  y: ["-100%", "150%"],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            </div>

            {/* Mobile safe pulsing arrows */}
            <div className="flex md:hidden flex-col items-center mt-2 h-24 overflow-hidden pt-4 opacity-60">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.1, 1, 0.1] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: "easeInOut",
                  }}
                >
                  <ChevronDown strokeWidth={2.5} className={`w-5 h-5 -mt-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"}`} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

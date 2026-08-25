import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface AppLoaderProps {
  isLoading: boolean;
  isDark: boolean;
  isInitial?: boolean;
  progress?: number;
}

export default function AppLoader({
  isLoading,
  isDark,
  isInitial = false,
  progress = 0,
}: AppLoaderProps) {
  const displayLogoUrl =
    "https://drive.google.com/thumbnail?id=1sHJGUQ0tk1M2gWgI0WGEAJLfM1rKH59R&sz=s4000";

  const [internalLoading, setInternalLoading] = useState(true);
  const [forceFill, setForceFill] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setForceFill(true);
      const timer = setTimeout(() => {
        setInternalLoading(false);
      }, 300); // Let the fill animation complete quickly before fading out
      return () => clearTimeout(timer);
    } else {
      setInternalLoading(true);
      setForceFill(false);
    }
  }, [isLoading]);

  return (
    <AnimatePresence>
      {internalLoading && (
        <motion.div
          key="app-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className={`fixed inset-0 z-[300] flex flex-col items-center justify-center ${isDark ? "bg-black" : "bg-white"} `}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: logoLoaded ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="flex flex-col items-center"
          >
            {/* Logo and Progress Container */}
            <div className="relative mb-8 flex justify-center items-center group">
              {/* Faded Background Logo */}
              <img
                src={displayLogoUrl}
                alt="AS Logo Placeholder"
                onLoad={() => setLogoLoaded(true)}
                ref={(img) => {
                  if (img && img.complete) {
                    setLogoLoaded(true);
                  }
                }}
                className={`h-24 md:h-32 w-auto object-contain select-none opacity-20 ${
                  isDark ? "invert" : ""
                }`}
                referrerPolicy="no-referrer"
              />

              {/* Colored foreground logo advancing from bottom to top via clipPath */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{
                  clipPath: forceFill ? "inset(0% 0 0 0)" : ["inset(100% 0 0 0)", "inset(0% 0 0 0)"],
                }}
                transition={{
                  duration: forceFill ? 0.3 : (isInitial ? 4.5 : 1.5),
                  ease: "easeInOut",
                  repeat: forceFill ? 0 : Infinity,
                }}
              >
                <img
                  src={displayLogoUrl}
                  alt="AS Logo Loading"
                  className={`h-24 md:h-32 w-auto object-contain select-none`}
                  style={{
                    filter: isDark
                      ? "invert(12%) sepia(85%) saturate(3088%) hue-rotate(320deg) brightness(97%) contrast(106%)" // Approximate #e6007e
                      : "invert(36%) sepia(50%) saturate(2331%) hue-rotate(314deg) brightness(94%) contrast(87%)", // Approximate --pink-accent (#e63988)
                  }}
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </div>

            <div className="flex flex-col items-center gap-1.5 md:gap-2">
              <p
                className={`text-[10px] md:text-sm font-sans tracking-[0.4em] uppercase ${isDark ? "text-gray-200" : "text-gray-800"}`}
              >
                Loading Experience
              </p>
              {isInitial && progress > 0 && progress < 100 && (
                <p
                  className={`text-[9.5px] font-mono tracking-[0.15em] opacity-80 ${isDark ? "text-gray-400" : "text-gray-500"}`}
                >
                  BUFFERING MEDIA ... {progress}%
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import * as React from "react";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

interface FlipCardProps {
  title: string;
  description: string;
  coverImage: string;
  isDark: boolean;
  onSeeMore: () => void;
  isSerif: boolean;
  isNSFW?: boolean;
  whileHover?: any;
  objectPosition?: string;
}

export default function FlipCard({
  title,
  description,
  coverImage,
  isDark,
  onSeeMore,
  isSerif,
  isNSFW,
  whileHover,
  objectPosition = "object-center",
}: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const defaultHover = { scale: 1.02 };

  return (
    <motion.div
      className="relative aspect-[2/3] w-full perspective-1000 cursor-pointer"
      whileHover={whileHover !== undefined ? whileHover : defaultHover}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => {
        if (isMobile) {
          onSeeMore();
        }
      }}
    >
      <motion.div
        className="relative w-full h-full transition-all duration-500 preserve-3d"
        animate={{ rotateY: !isMobile && isFlipped ? 180 : 0 }}
        transition={{
          duration: 0.6,
          type: "spring",
          stiffness: 260,
          damping: 20,
        }}
      >
        {/* Front */}
        <div
          className={`absolute inset-0 backface-hidden rounded-2xl overflow-hidden ${isDark ? "glass-dark" : "glass"}`}
          onMouseEnter={() => setIsHoveringImage(true)}
          onMouseLeave={() => setIsHoveringImage(false)}
        >
          <img
            src={coverImage}
            alt={title}
            className={`w-full h-full object-cover transition-all duration-700 ease-out scale-110 ${objectPosition} ${isNSFW && !isHoveringImage ? "blur-[80px] brightness-75 saturate-150" : "blur-0 brightness-100"}`}
            referrerPolicy="no-referrer"
          />
          {isNSFW && !isHoveringImage && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="border border-white/40 px-10 py-5 backdrop-blur-sm">
                <span className="text-white font-display text-2xl tracking-[0.5em] uppercase">
                  Photoseries
                </span>
              </div>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 top-1/2 flex flex-col justify-end p-8 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none">
            <div className="pointer-events-auto">
              <h3
                className={`text-white text-3xl mb-6 ${isSerif ? "font-serif italic" : "font-display"} font-light tracking-widest uppercase`}
              >
                {title}
              </h3>

              <div className="flex items-center gap-2">
                {isMobile ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSeeMore();
                    }}
                    className={`w-full text-white py-4 rounded-full font-display tracking-[0.2em] uppercase text-[11px] font-bold ${
                      isDark 
                        ? "bg-[#e6007e] active:scale-95 active:bg-[#e6007e]/90" 
                        : "bg-pink-accent active:scale-95 active:bg-pink-accent/90"
                    } transition-all shadow-xl flex items-center justify-center gap-2`}
                  >
                    View Full Gallery
                  </button>
                ) : (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSeeMore();
                      }}
                      className={`text-white px-6 py-3 rounded-full font-display tracking-widest uppercase text-[10px] font-bold ${isDark ? "bg-[#e6007e] hover:bg-[#e6007e]/80" : "bg-pink-accent hover:bg-pink-accent/80"} transition-all shadow-xl`}
                    >
                      View Full Gallery
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="bg-white/10 text-white px-6 py-3 rounded-full font-display tracking-widest uppercase text-[10px] font-bold hover:bg-white/20 transition-all shadow-xl"
                    >
                      Read Description
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Back */}
        {!isMobile && (
          <div
            className={`absolute inset-0 backface-hidden rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8 text-center rotate-y-180 ${
              isDark ? "bg-black/95 text-white" : "bg-white/95 text-black"
            } border ${isDark ? "border-white/10" : "border-black/10"}`}
          >
            <div className="overflow-y-auto max-h-full w-full py-4 px-2 no-scrollbar">
              <h3
                className={`text-2xl ${isSerif ? "font-serif italic" : "font-display"} font-bold mb-6 tracking-widest uppercase ${isDark ? "text-[#e6007e]" : "text-pink-accent"}`}
              >
                {title}
              </h3>
              <div
                className={`text-sm leading-relaxed mb-8 flex flex-col gap-4 text-left ${isDark ? "text-gray-300" : "text-gray-600"}`}
              >
                {description
                  .split("\n")
                  .map(
                    (paragraph, idx) =>
                      paragraph.trim() && <p key={idx}>{paragraph}</p>,
                  )}
              </div>
            </div>
            <div className="mt-auto pt-4 flex flex-col sm:flex-row gap-3 shrink-0 bg-gradient-to-t from-background to-transparent">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSeeMore();
                }}
                className={`${isDark ? "bg-[#e6007e] hover:bg-[#e6007e]/80" : "bg-pink-accent hover:bg-[#e6007e]/80"} text-white px-6 py-4 rounded-full font-display tracking-widest uppercase text-[10px] transition-all shadow-lg`}
              >
                See Full Gallery
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
                className={`px-6 py-4 rounded-full font-display tracking-widest uppercase text-[10px] transition-all border ${
                  isDark
                    ? "bg-white/10 text-white border-white/20 hover:bg-white/20"
                    : "bg-black/5 text-black border-black/10 hover:bg-black/10"
                }`}
              >
                Back to Cover
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";

interface FadeInImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  wrapperClassName?: string;
}

export default function FadeInImage({
  src,
  alt,
  className = "",
  wrapperClassName = "",
  style,
  onLoad,
  ...props
}: FadeInImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // If the image is already complete (loaded from cache) when mounting,
    // trigger state immediately to avoid any transition delay.
    if (imgRef.current?.complete) {
      setIsLoaded(true);
    }
  }, [src]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setIsLoaded(true);
    if (onLoad) {
      onLoad(e);
    }
  };

  return (
    <div
      className={`relative overflow-hidden w-full h-full ${wrapperClassName}`}
      style={{
        transform: "translateZ(0)",
        WebkitTransform: "translateZ(0)",
      }}
    >
      {/* Sleek skeleton placeholder */}
      {!isLoaded && (
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-neutral-900/10 dark:bg-white/5 transition-opacity duration-500"
          style={{
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            transform: "translateZ(0)",
            WebkitTransform: "translateZ(0)",
          }}
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={handleLoad}
        className={`transition-all duration-[1000ms] ease-out-quint ${
          isLoaded
            ? "opacity-100 scale-100 blur-[0px]"
            : "opacity-0 scale-[1.03] blur-[10px]"
        } ${className}`}
        style={{
          ...style,
          willChange: "transform, opacity, filter",
        }}
        {...props}
      />
    </div>
  );
}

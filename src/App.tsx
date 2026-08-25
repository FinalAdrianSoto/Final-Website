/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useScrollCollapse } from "./hooks/useScrollCollapse";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useAnimation,
} from "motion/react";
import {
  Instagram,
  Linkedin,
  Mail,
  Search,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Section from "./components/Section";
import GlassCard from "./components/GlassCard";
import FlipCard from "./components/FlipCard";
import FadeInImage from "./components/FadeInImage";
import AppLoader from "./components/AppLoader";

const getOptimizedUrl = (url?: string, width?: number) => {
  if (!url) return "";
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const finalWidth = width || (isMobile ? 600 : 1200);
  const finalQuality = isMobile ? 60 : 78;

  if (url.includes("drive.google.com")) {
    return url.replace("sz=s4000", `sz=w${finalWidth}`);
  }
  if (url.includes("vercel-storage.com")) {
    const urlWithoutProto = url.replace(/^https?:\/\//, "");
    return `https://wsrv.nl/?url=${encodeURIComponent(urlWithoutProto)}&w=${finalWidth}&output=webp&q=${finalQuality}`;
  }
  return url;
};

const LENA_TRIBUTE_IMAGES = [
  "https://drive.google.com/thumbnail?id=1u_TVCUNvxX0oi_kF7OcYE6Ei-sitY0Lw&sz=s4000",
  "https://drive.google.com/thumbnail?id=1G6hbn-0XTPWdwM9zROq6jZoQJjB4TPfT&sz=s4000",
  "https://drive.google.com/thumbnail?id=1l2xNKToPuqQsZMjNUTBrlM_iLAu1aigj&sz=s4000",
  "https://drive.google.com/thumbnail?id=1Bxy0UDLJ1bceNspqQaGp5uA4NF9AKERQ&sz=s4000",
  "https://drive.google.com/thumbnail?id=1rymAF4_x2-NSizAWSyOPI8TYOdDdTnvI&sz=s4000",
  "https://drive.google.com/thumbnail?id=1iCT5am0SYqq2NErfr568WyICMVb_r34N&sz=s4000",
  "https://drive.google.com/thumbnail?id=1xrUqFmQcSZA1CoZxNxbOZ3OzjhswvVt3&sz=s4000",
  "https://drive.google.com/thumbnail?id=1vzfPFah7VkgkwKuVjSHGR5PYWzga98yR&sz=s4000",
  "https://drive.google.com/thumbnail?id=1YwUQlBH8_yiDU-ps1j2T7xvd3d9yWyHG&sz=s4000",
  "https://drive.google.com/thumbnail?id=1eQ6_QDSIiF069diCLukOEwJCqMPZ5Jb9&sz=s4000",
  "https://drive.google.com/thumbnail?id=107yxGB5Qxn6LuxUmh_q6-h5RwOM7ovDr&sz=s4000",
  "https://drive.google.com/thumbnail?id=1r02aBzp4-c547BAuUpcRO6NbbHyrSI_m&sz=s4000",
  "https://drive.google.com/thumbnail?id=1Hp8E1PRK4YkNCRUH2UxVGkaDpRaPJF1n&sz=s4000",
  "https://drive.google.com/thumbnail?id=15s0eGBIMLZoVdtU8lCSbCSelRwtQe3bU&sz=s4000",
  "https://drive.google.com/thumbnail?id=1bAAFlQZMJjYPsmGAABZRyUT9856HkOOA&sz=s4000",
  "https://drive.google.com/thumbnail?id=1DaI47fQp5gdlzj1NSVa_7DZQClAKp0Jh&sz=s4000",
  "https://drive.google.com/thumbnail?id=1NgT089v3r13gI1KWxW92hSv65n4chGJk&sz=s4000",
  "https://drive.google.com/thumbnail?id=1M5vmhSLYvMMnczusSyXn9aqmocIBAnqh&sz=s4000",
  "https://drive.google.com/thumbnail?id=15ptRI6BYCWXY4K_GGywBm-c_eqn7Rcs0&sz=s4000",
  "https://drive.google.com/thumbnail?id=1nalDpwRSH_G7d6_-j1OmOyUoQ6WKyCF4&sz=s4000",
  "https://drive.google.com/thumbnail?id=14eKjgac9Mr9ALgNPVuUw2qhuik7f23iS&sz=s4000"
];

export default function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [introPhase, setIntroPhase] = useState<"text" | "video" | "none">(
    "text",
  );
  const [isDark, setIsDark] = useState(false);
  const [isSerif, setIsSerif] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [view, setView] = useState<
    | "main"
    | "portraits-selection"
    | "photoseries-selection"
    | "project"
    | "contact"
    | "lena-tribute"
  >("main");
  const [selectedProject, setSelectedProject] = useState<{
    title: string;
    description?: string;
    images: string[];
    layout?: "grid" | "full";
  } | null>(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);

  // Auto-scrolling when clicking Read Less (mobile architecture)
  // We remove the old flushSync/scrollBy which was causing jarring bottom-scrolling
  const aboutExpandRef = useRef<HTMLDivElement>(null);
  const descExpandRef = useRef<HTMLDivElement>(null);
  const [selectedFullImage, setSelectedFullImage] = useState<string | null>(
    null,
  );
  const [isModalImgLoaded, setIsModalImgLoaded] = useState(false);
  const [showModalSpinner, setShowModalSpinner] = useState(false);
  const [modalForceFill, setModalForceFill] = useState(false);
  const isModalLoadingRef = useRef(false);
  const modalSpinnerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const [isPhotoseriesHovered, setIsPhotoseriesHovered] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: "50%", y: "50%" });
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [videoPreloadPercent, setVideoPreloadPercent] = useState(0);
  const [isFooterVideoLoaded, setIsFooterVideoLoaded] = useState(false);
  const [minLoadingTimePassed, setMinLoadingTimePassed] = useState(false);
  const [footerEntered, setFooterEntered] = useState(false);
  const displayLogoUrl =
    "https://drive.google.com/thumbnail?id=1sHJGUQ0tk1M2gWgI0WGEAJLfM1rKH59R&sz=s4000";
  const [isVideoZoomed, setIsVideoZoomed] = useState(true);
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [showMobileLoading, setShowMobileLoading] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const isDragging = useRef(false);
  const footerVideoRef = useRef<HTMLVideoElement>(null);
  const artistStatementRef = useRef<HTMLDivElement>(null);
  const aboutStatementRef = useRef<HTMLDivElement>(null);
  const footerHasPlayed = useRef(false);
  const introHasPlayed = useRef(false);

  const { isInstant: instantCollapseDesc, setIsInstant: setInstantCollapseDesc } = useScrollCollapse(artistStatementRef, isDescriptionExpanded, setIsDescriptionExpanded);
  const { isInstant: instantCollapseAbout, setIsInstant: setInstantCollapseAbout } = useScrollCollapse(aboutStatementRef, isAboutExpanded, setIsAboutExpanded);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    // Ensure the initial logo branding fill animation plays for at least 4.5 seconds
    const aethesticTimer = setTimeout(() => {
      setMinLoadingTimePassed(true);
    }, 4500);
    return () => clearTimeout(aethesticTimer);
  }, []);

  useEffect(() => {
    // Under poor connection or Safari / iOS Low Power Mode, video preloading is blocked.
    // If the aesthetic branding timer completes but the video remains unloaded, we just let the app proceed.
    // The video will still try to mount, and if it fails to play later because of Power Saver,
    // the play().catch() handler will handle the fallback.
    if (minLoadingTimePassed && !isVideoLoaded) {
      console.warn("Video still preloading, proceeding anyway.");
      setIsVideoLoaded(true);
    }
  }, [minLoadingTimePassed, isVideoLoaded]);

  useEffect(() => {
    // Empty block for footerEntered fallback, we no longer swap aggressively.
  }, [footerEntered, isFooterVideoLoaded]);

  useEffect(() => {
    // ONLY switch off the loading screen when BOTH the branding animation has finished
    // AND the background intro video has fully preloaded on the client's device.
    // This solves premature fadeout and buffering delays on slower networks or mobile devices.
    if (minLoadingTimePassed && isVideoLoaded) {
      setIsAppLoading(false);
      setIsInitialLoad(false);
    }
  }, [minLoadingTimePassed, isVideoLoaded]);

  useEffect(() => {
    if (introPhase === "text" && !isAppLoading) {
      const timer = setTimeout(() => setMinTimePassed(true), 4000);
      return () => clearTimeout(timer);
    }
  }, [introPhase, isAppLoading]);

  useEffect(() => {
    if (introPhase === "text" && !isVideoLoaded) {
      if (typeof window !== "undefined" && window.innerWidth < 768) {
        // Show immediately on mobile to reassure user while preloading cinema assets
        setShowMobileLoading(true);
      } else {
        const timer = setTimeout(() => {
          setShowMobileLoading(true);
        }, 2500); // Wait 2.5s to avoid flickering on fast connections
        return () => clearTimeout(timer);
      }
    } else {
      setShowMobileLoading(false);
    }
  }, [introPhase, isVideoLoaded]);

  useEffect(() => {
    if (introPhase === "text" && minTimePassed && isVideoLoaded) {
      setIntroPhase("video");
    }
  }, [introPhase, minTimePassed, isVideoLoaded]);

  useEffect(() => {
    if (view === "main") {
      footerHasPlayed.current = false;
      if (introHasPlayed.current) {
        setIsVideoZoomed(true);
        const playVideo = () => {
          if (introVideoRef.current) {
            introVideoRef.current.currentTime = 0;
            const playPromise = introVideoRef.current.play();
            if (playPromise !== undefined) {
               playPromise.catch((err) => {
                 console.log("Video play attempt failed (Power Saver):", err);
               });
            }
          }
        };
        // Run immediately
        playVideo();
        // And retry with a small microtask delay to handle potential mount frame lags
        const retryTimer = setTimeout(playVideo, 100);

        const zoomTimer = setTimeout(() => {
          setIsVideoZoomed(false);
        }, 150);

        return () => {
          clearTimeout(retryTimer);
          clearTimeout(zoomTimer);
        };
      }
    }
  }, [view]);

  useEffect(() => {
    setIsZoomed(false);
    if (selectedFullImage) {
      setIsModalImgLoaded(false);
      setModalForceFill(false);
      isModalLoadingRef.current = true;

      const tempImg = new Image();
      tempImg.src = selectedFullImage;

      setShowModalSpinner(true);

      const finishLoading = () => {
        setModalForceFill(true);
        setTimeout(() => {
          setShowModalSpinner(false);
          setIsModalImgLoaded(true);
        }, 300);
      };

      if (tempImg.complete) {
        finishLoading();
      } else {
        tempImg.onload = finishLoading;
        tempImg.onerror = finishLoading;
      }
    } else {
      setIsModalImgLoaded(false);
      setShowModalSpinner(false);
      setModalForceFill(false);
      isModalLoadingRef.current = false;
    }
  }, [selectedFullImage]);

  useEffect(() => {
    if (introPhase === "video" && introVideoRef.current && view === "main") {
      introVideoRef.current.currentTime = 0;
      const playPromise = introVideoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.error(
            "Video play failed (likely autoplay blocked or Low Power Mode):",
            err,
          );
          // If autoplay is completely blocked, we MUST bypass the intro to avoid trapping the user.
          setShowContent(true);
          setIsVideoZoomed(false);
          introHasPlayed.current = true;
        });
      }
    }
  }, [introPhase, view]);

  // Preload and load the videos manually when elements mount to initiate immediate caching on Safari/mobile
  useEffect(() => {
    if (introVideoRef.current) {
      try {
        introVideoRef.current.load();
      } catch (err) {
        console.warn("Intro video load failed:", err);
      }
    }
  }, []);

  useEffect(() => {
    if (footerVideoRef.current) {
      try {
        footerVideoRef.current.load();
      } catch (err) {
        console.warn("Footer video load failed:", err);
      }
    }
  }, []);

  // Preload primary images on initialization to avoid any network delay when transitioning from intro to main content
  useEffect(() => {
    const imagesToPreload = [
      "https://drive.google.com/thumbnail?id=1iBmRTrB9oy1K3FrzNEuNuwqbuZpf9-eO&sz=s4000",
      "https://drive.google.com/thumbnail?id=1sHJGUQ0tk1M2gWgI0WGEAJLfM1rKH59R&sz=s4000",
      "https://drive.google.com/thumbnail?id=1JhMCydek1Cnz_Fkrqw1Ydd4WwO20BB7Q&sz=s4000",
      "https://drive.google.com/thumbnail?id=1aBtHyN-WFw9NGQ7wdXaTla-jxO0SWVGD&sz=s4000",
      "https://drive.google.com/thumbnail?id=1LEvjm0b1_urkz5V5q4l2bbS1rdZlAe_D&sz=s4000",
    ];
    imagesToPreload.forEach((url) => {
      const img = new Image();
      img.src = getOptimizedUrl(url);
    });
  }, []);

  const [showContent, setShowContent] = useState(false);
  const showContentTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const handleTimeUpdate = (
    e: React.SyntheticEvent<HTMLVideoElement, Event>,
  ) => {
    const video = e.currentTarget;
    if (introPhase === "video" && video.currentTime >= 3.2 && !showContent) {
      console.log(
        `Video reached ${video.currentTime}s playhead, loading content`,
      );
      setShowContent(true);
      setIsVideoZoomed(false);
      introHasPlayed.current = true;
      if (showContentTimeoutRef.current) {
        clearTimeout(showContentTimeoutRef.current);
      }
    }
  };

  const handleVideoProgress = (
    e: React.SyntheticEvent<HTMLVideoElement, Event>,
  ) => {
    const video = e.currentTarget;
    if (video.buffered && video.buffered.length > 0) {
      const bufferedEnd = video.buffered.end(video.buffered.length - 1);
      const duration = video.duration;
      if (duration > 0) {
        const percent = Math.min(
          100,
          Math.floor((bufferedEnd / duration) * 100),
        );
        setVideoPreloadPercent(percent);

        // High fidelity check: require virtually the entire video (at least 95%) to be buffered to prevent early playback stutters on slower connections / mobile Safari.
        if (percent >= 95) {
          setIsVideoLoaded(true);
        }
      }
    }
  };

  useEffect(() => {
    if (introPhase === "video") {
      // Fallback timer: load content 3.2 seconds into the video phase if timeupdate doesn't fire
      showContentTimeoutRef.current = setTimeout(() => {
        setShowContent((prev) => {
          if (!prev) {
            console.log("Fallback showContent triggered");
            introHasPlayed.current = true;
            setIsVideoZoomed(false);
            return true;
          }
          return prev;
        });
      }, 3200);
      return () => {
        if (showContentTimeoutRef.current) {
          clearTimeout(showContentTimeoutRef.current);
        }
      };
    }
  }, [introPhase]);

  useEffect(() => {
    if (isDark) {
      document.body.classList.add("is-dark");
    } else {
      document.body.classList.remove("is-dark");
    }
  }, [isDark]);

  const [videoFinished, setVideoFinished] = useState(false);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const videosToPreload = [
      "https://raw.githubusercontent.com/FinalAdrianSoto/Videos-Website-/main/Click-Low.mp4",
    ];

    videosToPreload.forEach((url) => {
      if (!document.querySelector(`link[href="${url}"]`)) {
        const link = document.createElement("link");
        link.rel = "preload";
        link.as = "video";
        link.href = url;
        link.setAttribute("fetchpriority", "high");
        document.head.appendChild(link);
      }
    });
  }, []);

  useEffect(() => {
    if (introPhase === "text" || (!showContent && introPhase === "video")) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [introPhase, showContent]);

  const introVideoRef = useRef<HTMLVideoElement>(null);

  const videoUrl =
    "https://raw.githubusercontent.com/FinalAdrianSoto/Videos-Website-/main/Click-Low.mp4";

  const architectureProjects = [
    {
      id: "dan-dunham",
      title: "Dan Dunham Addition",
      subtitle: "Residential Architecture",
      description:
        "This project aims to create an addition to the existing Dan Dunham designed Reed Country House. The goal is to modernize and expand upon Dunham’s original vision while maintaining a deep sense of homage and architectural connection to his work. The new addition continues the use of geometric sequencing found throughout the existing structure, ensuring a strong dialogue between the old and the new.\n\nBeyond preserving Dunham’s architectural language, the new design focuses on enhancing the quality of life for its inhabitants through modern sustainable strategies. These include passive cooling techniques, as well as integrated water collection and filtration systems. Toward the rear of the new addition, a green plantation provides locally grown food for residents, further reinforcing the project’s self-sustaining nature.\n\nOverall, the concept transforms the residence into a localized, sustainable retreat that also incorporates Airbnb-style components for visiting guests. The main house is reimagined as a social hub, housing staff areas, communal spaces, and utility functions while the new addition provides the primary living quarters. These new rooms are carefully aligned along the original axis established by Dunham’s design, preserving the architectural rhythm that defines the Reed Country House.\n\nStructurally, the project builds upon Dunham’s approach of celebrating, rather than concealing, the building’s framework. The updated structure introduces large, expressive I beams along the main circulation path, creating sheltered walkways for guests while adding visual intrigue. In this way, the architecture remains honest, allowing the structure itself to become part of the aesthetic and experiential language of the house continuing the spirit of Dan Dunham’s original design philosophy.",
      cover:
        "https://drive.google.com/thumbnail?id=1V0dNwzOjC7kDNqnND0GHfyHzOmcpPKJq&sz=s4000",
      images: [
        "https://drive.google.com/thumbnail?id=16EUad9Bbo9-bgkaQV3yhaOAcKjxxg12t&sz=s4000",
        "https://drive.google.com/thumbnail?id=11uOMJtcL0DKc90Q0AEJDHxaGvAM0eGhs&sz=s4000",
        "https://drive.google.com/thumbnail?id=17Tfb88fOo3m1Gbo3Ahs95KE2w_5d3K7f&sz=s4000",
      ],
    },
    {
      id: "wynwood-mix-use",
      title: "Wynwood Mix-Use",
      subtitle: "Urban Transformation",
      description:
        "This project looks to explore color theory while maintaining an eco-friendly and sustainable building design in the heart of Wynwood. Through passive cooling systems and the integration of natural vegetation, the building breathes and comes alive as it’s experienced by the visitor. Each color system is meant to represent both a mental and physical feeling that connects the person with the space.\n\nThe façade functions as the main structural system, composed of reinforced concrete pillars that integrate into the building, creating both openings for airflow aswell as natural light. These openings are strategically positioned to capture the best wind paths across every level.\n\nSome of the eco-friendly design strategies include a communal garden open to the public on the first level, as well as shared seating areas surrounded by natural vegetation throughout the different levels.\n\nThe building is composed of 2,3, and 1 bedroom studio spaces, aswell as a mix of different communal and recreational spaces.",
      cover:
        "https://drive.google.com/thumbnail?id=1nhnF3gM09ARbAaTZLV697FoMXwsuJRr7&sz=s4000",
      images: [
        "https://drive.google.com/thumbnail?id=1w-7mlxkZC3TmVwJ9ZqnPYACdtOR1U0Tn&sz=s4000",
        "https://drive.google.com/thumbnail?id=1VmhZHYoEpzTfDdMA51tFfVfVKTpmuyje&sz=s4000",
        "https://drive.google.com/thumbnail?id=1mGLPIw9FHhv1B_6KzGtBqAkck4E7rUe0&sz=s4000",
        "https://drive.google.com/thumbnail?id=1HwEI91iHC3hLLcpwApzxhETjkjJLs9YM&sz=s4000",
      ],
    },
    {
      id: "bonnet-museum",
      title: "Bonnet Museum",
      subtitle: "Cultural Institution",
      description:
        "This project is a linear art gallery located east of the Bonnet House parking lot, situated between Birch Road and the main entrance pathway. The design creates a central threshold that connects two circulation routes while positioned within dense tree masses for natural shade and scenic views. It features a progressive art gallery with adjacent patios that extend into the landscape; these entries and exits open onto the pathways, serving as gathering points with integrated seating and shading.\n\nThe roofing system uses varying heights to reflect different activity levels: lowest for service spaces, moderate for the gallery, and highest at the patios to maximize openness to the outdoors. Drainage is managed through sloped roofs, gutters, and bio-retention swales, while the wood materials help blend the structure with the surrounding vegetation. Sculptures from the original Bonnet House are displayed in the open areas, with paintings showcased along the galleries walkways. Finally, service spaces are kept separate from the gallery to ensure privacy and minimal disruption.",
      cover:
        "https://drive.google.com/thumbnail?id=15uoFa2kaj5Vs5HNnfJhRy198lWRmgTy5&sz=s4000",
      images: [
        "https://drive.google.com/thumbnail?id=1lPXcfABairpZ_xXHSnlRUEuNOE8CuHOc&sz=s4000",
        "https://drive.google.com/thumbnail?id=1U45REG7qJwrWt9Jj8sY2xW9GhPEWUnFA&sz=s4000",
        "https://drive.google.com/thumbnail?id=1JzmsUnmVOVblmCmYpFE1DrvRS-lgz6UQ&sz=s4000",
      ],
    },
  ];

  const portraitSeries = [
    {
      id: "lena",
      title: "Lena",
      description:
        "These shots looked to explore an edgy style with a fashion oriented perspective. It also looked to capture a grounded ambiance with minimal colorization and hyper posed shots.",
      cover:
        "https://drive.google.com/thumbnail?id=1JhMCydek1Cnz_Fkrqw1Ydd4WwO20BB7Q&sz=s4000",
      images: [
        "https://drive.google.com/thumbnail?id=1kKw8cUzlqCNhUmglrTPXocPwrRrFrB4Y&sz=s4000",
        "https://drive.google.com/thumbnail?id=1tebX9KhInBYSIN302VjvRTxuU9Wt0ePt&sz=s4000",
        "https://drive.google.com/thumbnail?id=1vma3WHuueYVyoc4r7abUwQSmljyic39R&sz=s4000",
        "https://drive.google.com/thumbnail?id=1t7pNJIXhG9ib2T7egoygWjgSnDYbgIq9&sz=s4000",
        "https://drive.google.com/thumbnail?id=1oKHcxJlq6bTCQHWlTFzRaMy1dFfzmmX3&sz=s4000",
        "https://drive.google.com/thumbnail?id=1pQf6Ibj8lPXfEUR9vQU69Fu8VQLdC-k4&sz=s4000",
      ],
    },
    {
      id: "marie",
      title: "Marie",
      description:
        "This shoot looked to explore the cinematic, still vibe, focusing on how light reflects off the textures of the red and white dresses against the lush forest background. I used precise color grading to really push the atmosphere and make the whole scene feel as beautiful and vibrant as it was in the moment.",
      cover:
        "https://drive.google.com/thumbnail?id=1_vCmSoP-CcOi6ukq_qGnQ84SlBZTZ91H&sz=s4000",
      images: [
        "https://drive.google.com/thumbnail?id=1_vCmSoP-CcOi6ukq_qGnQ84SlBZTZ91H&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ThOmrv-xrvo5m-Vag6iQQvMpfmAHdngg&sz=s4000",
        "https://drive.google.com/thumbnail?id=1Ao382rwYGpR1v_XwqMQBXnOX0LIjW2G9&sz=s4000",
        "https://drive.google.com/thumbnail?id=1VhvV1dZquH-VsMnP5a2vSCsmIAA2zrdP&sz=s4000",
        "https://drive.google.com/thumbnail?id=15hulOz_nx-Weq7ed6hhjPoTW4MlxOEp6&sz=s4000",
        "https://drive.google.com/thumbnail?id=16i9OtPbMvP_95JruBObrWkpuA4ZTpKPv&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ScNWRmljMy3uCGSc41_646n2iCwwYaUq&sz=s4000",
        "https://drive.google.com/thumbnail?id=1yguRKA71kToW78-J7S5lJbveKxm_fM3K&sz=s4000",
      ],
    },
    {
      id: "pleione",
      title: "Pleione",
      description:
        "This shoot explored a modern fairytale, blending cinematic storytelling with the natural texture of an enhanced forest. To create a contrast, I used a cyberpunk lighting setup relying on vibrant LED sources to play against the organic environment. By utilizing a complementary color palette, I was able to create depth and really make the model stand out within the frame.",
      cover:
        "https://drive.google.com/thumbnail?id=1ZYrSEGjfJs6pp9xgy-lu8q3-jRX8HcKT&sz=s4000",
      images: [
        "https://drive.google.com/thumbnail?id=1UvRA6ka5GqfEdKG1hSX25SXZaDr0LPXi&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ylbXRYpMmAyKTaWdx1yBqXIw92pSwUYd&sz=s4000",
        "https://drive.google.com/thumbnail?id=1nq_t2if_LP1rnHFiEbw85ispTneYJS6Z&sz=s4000",
        "https://drive.google.com/thumbnail?id=13YRHzO9gmxVV6Rtkcf6va4gAyYnWpCDM&sz=s4000",
        "https://drive.google.com/thumbnail?id=1x5Htg_MP8q-UFXn_3yVM6-NVNKaW8hnn&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ZYrSEGjfJs6pp9xgy-lu8q3-jRX8HcKT&sz=s4000",
      ],
    },
  ];

  const photoseriesProjects = [
    {
      id: "how-water-changes",
      title: "How Water Changes",
      description:
        "“How water changes” is a photoseries exploring themes of human connection. Two women meet by a quiet lake, each carrying their own walls of shame, trust, and fear. Nature becomes their safe haven, a space where they can slowly let go and open their hearts to each other. Nudity here is a symbol of true openness and honesty, a way to connect deeply with themselves, each other, and the natural world. They begin distant and guarded but, through gentle moments and playful connection, they find trust. In the end, they shed their defenses, undress fully, and step into the water together free, vulnerable, and fully alive.",
      cover:
        "https://drive.google.com/thumbnail?id=1aBtHyN-WFw9NGQ7wdXaTla-jxO0SWVGD&sz=s4000",
      isNSFW: true,
      images: [
        "https://drive.google.com/thumbnail?id=1aBtHyN-WFw9NGQ7wdXaTla-jxO0SWVGD&sz=s4000",
        "https://drive.google.com/thumbnail?id=1XDNz-nHgkXcdwcPqQw0XuRKpgeWID1nm&sz=s4000",
        "https://drive.google.com/thumbnail?id=18lSCXcsEo97KCJisiaaxbcmsJd33bIIS&sz=s4000",
        "https://drive.google.com/thumbnail?id=1m_VUqrXC95DFGvtaIvk7oK5azUC3LVqn&sz=s4000",
        "https://drive.google.com/thumbnail?id=1_xZuScoEc0rrEsCctS8oLYmuiedXSjTI&sz=s4000",
        "https://drive.google.com/thumbnail?id=1dUy1pBYXEGwzCN3cUNTnPR8Bx40B0N9i&sz=s4000",
        "https://drive.google.com/thumbnail?id=13ed-i7xphtjiMFczC0oNNUAGu_Iyl-BY&sz=s4000",
        "https://drive.google.com/thumbnail?id=1Un4P96GcPOkJtgNs-pLs1Bg1YezBL_oO&sz=s4000",
        "https://drive.google.com/thumbnail?id=1C3tMniFsKfWF7QO5pxO9CFLYQWL8aiaT&sz=s4000",
        "https://drive.google.com/thumbnail?id=19Slsg1_WRHPOrKxtg0mFPq5ayLEKG2n0&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ukKHfUavTIya7Vy-YAWH7tYQLUYfmlb0&sz=s4000",
      ],
    },
    {
      id: "the-vessel",
      title: "The Vessel",
      description:
        "This photoseries explored a cinematic horror like journey exploring themes of shame, vulnerability, and rebirth. It follows two souls: one carrying deep internalized shame about her body while the other is a physical manifestation of that shame looking for resolution. Nudity here is a metaphor for the guilt she’s carrying around. The ghostly figure represents that shame coming to life, trying to restore her inner peace through a sacrificial burden. This haunting culminates in this final ritual of shedding the old self, making sacrifices, and finally finding peace and empowerment.",
      cover:
        "https://drive.google.com/thumbnail?id=1rz9Mel96XfSSZdTwUTrb6Ngu6EzOzVrX&sz=s4000",
      isNSFW: true,
      images: [
        "https://drive.google.com/thumbnail?id=1rz9Mel96XfSSZdTwUTrb6Ngu6EzOzVrX&sz=s4000",
        "https://drive.google.com/thumbnail?id=14UOlIqZ_XopvMgsueYY1D0dWUyhgZlQA&sz=s4000",
        "https://drive.google.com/thumbnail?id=1zbBpJk7UE-ZVeBT9w6OP-Db8M4jZriZi&sz=s4000",
        "https://drive.google.com/thumbnail?id=1fzR70mpu2H1DQLqLouzyOpjtzxMm3SQ2&sz=s4000",
        "https://drive.google.com/thumbnail?id=1tRg5jOX1M3VJuAZW3QYOsfv2IBIYLW9S&sz=s4000",
      ],
    },
    {
      id: "the-truth-of-love",
      title: "The Truth of Love",
      description:
        "“The Truth of Love” is a photoseries exploring vulnerability and intimacy expressed through nudity as a metaphor. Directed by Adrian Soto and starring Janina and Rey, this series delves into the complexities of love capturing moments of joy, emotional unraveling, healing, and eventual separation.\n\nAct 1- Explores connection, playfulness, flirtation, and the early spark of love through emotional and physical closeness.\nAct 2 -Explores emotional unraveling conflict, self-doubt, using nudity as a metaphor for pain, self-expression, and the start of healing.\nAct 3 -Shows that even after healing, distance remains sometimes wounds can’t fully close, and people inevitably grow apart despite their efforts. Sometimes, the truth of love is that it can’t be saved.",
      cover:
        "https://drive.google.com/thumbnail?id=1hXxaQkQ3ZY5CtiwQQXKO7ax3IlgSEA-6&sz=s4000",
      isNSFW: true,
      images: [
        "https://drive.google.com/thumbnail?id=1hXxaQkQ3ZY5CtiwQQXKO7ax3IlgSEA-6&sz=s4000",
        "https://drive.google.com/thumbnail?id=1HkQ6bu5ieu1w25xTPZb5F1oBUOB86wZc&sz=s4000",
        "https://drive.google.com/thumbnail?id=1NU0CWJua27NKHC4wZzLha-E1LVkEwPpE&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ddwsU8b99_rAvpxnhtfRAiobwLioCAh9&sz=s4000",
        "https://drive.google.com/thumbnail?id=11d52rt_fVRVEWeeky8q0guott7KdOelb&sz=s4000",
        "https://drive.google.com/thumbnail?id=1hadP6JLkXvYh8n-TsG47ouEDuzarq-ZH&sz=s4000",
        "https://drive.google.com/thumbnail?id=1-omfwVwWvpNXT_KaV4Xo4MDI-vNQeW2h&sz=s4000",
        "https://drive.google.com/thumbnail?id=10Wmeb3qX2gwZd4YoEkTKujrFRuzysCqQ&sz=s4000",
        "https://drive.google.com/thumbnail?id=1av2MJV873h4j-041KYQD3DVGfG3QuOC3&sz=s4000",
        "https://drive.google.com/thumbnail?id=1j0q-jZUONz4tWm7GiTu_WRztwJPdTapz&sz=s4000",
        "https://drive.google.com/thumbnail?id=1YCCezLcmE6rFHxBO2-gtuXgzDv0o4HLx&sz=s4000",
      ],
    },
  ];

  const isMobile = windowWidth < 768;

  const handleProjectClick = (project: {
    title: string;
    description?: string;
    images: string[];
    layout?: "grid" | "full";
  }) => {
    navigateWithLoading("project", project);
    setIsDescriptionExpanded(false);
  };
  const architectureRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  const navigateWithLoading = (
    newView:
      | "main"
      | "portraits-selection"
      | "photoseries-selection"
      | "project"
      | "contact"
      | "lena-tribute",
    project?: any,
  ) => {
    if (view === newView && !project) return;
    setIsAppLoading(true);

    const startTime = Date.now();

    // Identify crucial image assets to preload based on the new target view
    let imagesToPreload: string[] = [];
    if (newView === "main") {
      setIsVideoZoomed(true);
      imagesToPreload = [];
    } else if (newView === "portraits-selection") {
      imagesToPreload = [
        "https://drive.google.com/thumbnail?id=1JhMCydek1Cnz_Fkrqw1Ydd4WwO20BB7Q&sz=s4000",
        "https://drive.google.com/thumbnail?id=1_vCmSoP-CcOi6ukq_qGnQ84SlBZTZ91H&sz=s4000",
        "https://drive.google.com/thumbnail?id=1ZYrSEGjfJs6pp9xgy-lu8q3-jRX8HcKT&sz=s4000",
      ];
    } else if (newView === "photoseries-selection") {
      imagesToPreload = [
        "https://drive.google.com/thumbnail?id=1aBtHyN-WFw9NGQ7wdXaTla-jxO0SWVGD&sz=s4000",
        "https://drive.google.com/thumbnail?id=1rz9Mel96XfSSZdTwUTrb6Ngu6EzOzVrX&sz=s4000",
        "https://drive.google.com/thumbnail?id=1hXxaQkQ3ZY5CtiwQQXKO7ax3IlgSEA-6&sz=s4000",
      ];
    } else if (newView === "project" && project?.images) {
      imagesToPreload = project.images.slice(0, 3);
    } else if (newView === "contact") {
      imagesToPreload = [
        "https://drive.google.com/thumbnail?id=1LEvjm0b1_urkz5V5q4l2bbS1rdZlAe_D&sz=s4000",
      ];
    } else if (newView === "lena-tribute") {
      imagesToPreload = [
        "https://drive.google.com/thumbnail?id=1G6hbn-0XTPWdwM9zROq6jZoQJjB4TPfT&sz=s4000",
        "https://drive.google.com/thumbnail?id=1u_TVCUNvxX0oi_kF7OcYE6Ei-sitY0Lw&sz=s4000",
        "https://drive.google.com/thumbnail?id=1l2xNKToPuqQsZMjNUTBrlM_iLAu1aigj&sz=s4000",
      ];
    }

    // Launch background preloader promises mapped to the user environment's resolution
    const preloadPromise = Promise.all(
      imagesToPreload.map((url) => {
        return new Promise<void>((resolve) => {
          const img = new Image();
          img.src = getOptimizedUrl(url, 1200) || url;
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      }),
    );

    // Switch view content after a fast slide-out transition delay (300ms)
    setTimeout(() => {
      if (project !== undefined) {
        setSelectedProject(project);
      }
      setView(newView);
      window.scrollTo({ top: 0, behavior: "instant" });

      // Calculate remaining duration required for a crisp feeling
      preloadPromise.then(() => {
        const elapsedTime = Date.now() - startTime;
        const minDuration = 400; // responsive duration to show the fill logo nicely
        const remainingDelay = Math.max(0, minDuration - elapsedTime);

        setTimeout(() => {
          setIsAppLoading(false);
        }, remainingDelay);
      });

      // Clamp max loading buffer time for extremely snappy tab switching on poor networks
      setTimeout(() => {
        setIsAppLoading(false);
      }, 1200);
    }, 300);
  };

  const scrollTo = (id: string) => {
    if (id === "contact") {
      navigateWithLoading("contact");
      return;
    }
    if (id === "portraits") {
      navigateWithLoading("portraits-selection");
      return;
    }
    if (id === "photoseries") {
      navigateWithLoading("photoseries-selection");
      return;
    }
    const archProject = architectureProjects.find((p) => p.id === id);
    if (archProject) {
      navigateWithLoading("project", {
        title: archProject.title,
        description: archProject.description,
        images: archProject.images,
        layout: "grid",
      });
      return;
    }

    if (view !== "main") {
      navigateWithLoading("main");
      setTimeout(() => {
        let targetId = id === "aboutme" ? "aboutme" : id;
        if (["architecture"].includes(id)) {
          targetId = "architecture";
        }
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 800); // give enough time
    } else {
      let targetId = id === "aboutme" ? "aboutme" : id;
      if (["architecture"].includes(id)) {
        targetId = "architecture";
      }
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleSearch = (query: string) => {
    const q = query.toLowerCase();
    if (q.includes("photo") || q.includes("port") || q.includes("series"))
      scrollTo("photography");
    else if (q.includes("arch") || q.includes("proj")) scrollTo("architecture");
    else if (q.includes("cont") || q.includes("mail")) scrollTo("contact");
    else if (q.includes("about") || q.includes("me")) scrollTo("home");
  };

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--text-base",
      isDark ? "white" : "black",
    );
  }, [isDark]);

  useEffect(() => {
    let ticking = false;
    const handleMouseMove = (e: MouseEvent) => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          document.documentElement.style.setProperty(
            "--mouse-x",
            `${e.clientX}px`,
          );
          document.documentElement.style.setProperty(
            "--mouse-y",
            `${e.clientY}px`,
          );
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const searchItems = [
    {
      id: "photography-section",
      title: "Photography",
      subtitle: "Section",
      onClick: () => scrollTo("photography"),
    },
    {
      id: "architecture-section",
      title: "Architecture",
      subtitle: "Section",
      onClick: () => scrollTo("architecture"),
    },
    {
      id: "contact-section",
      title: "Contact",
      subtitle: "Section",
      onClick: () => scrollTo("contact"),
    },
    ...architectureProjects.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: "Architecture",
      onClick: () =>
        handleProjectClick({
          title: p.title,
          description: p.description,
          images: p.images,
          layout: "grid",
        }),
    })),
    ...photoseriesProjects.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: "Photoseries",
      onClick: () =>
        handleProjectClick({
          title: p.title,
          description: p.description,
          images: p.images,
          layout: "full",
        }),
    })),
    ...portraitSeries.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: "Portrait",
      onClick: () =>
        handleProjectClick({
          title: p.title,
          description: p.description,
          images: p.images,
          layout: "full",
        }),
    })),
  ];

  return (
    <div
      className={`${isDark ? "bg-black text-white is-dark selection:bg-[#e6007e]" : "bg-white text-black selection:bg-pink-accent"} ${isSerif ? "font-serif" : "font-sans"} min-h-screen selection:text-white transition-colors duration-500`}
    >
      <AppLoader
        isLoading={isAppLoading}
        isDark={isDark}
        isInitial={isInitialLoad}
        progress={videoPreloadPercent}
      />
      <AnimatePresence>
        {introPhase === "text" && (
          <motion.div
            key="intro-phase-text"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className={`fixed inset-0 z-[200] ${isDark ? "bg-black" : "bg-white"} flex items-center justify-center overflow-hidden`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={
                !isAppLoading
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.97 }
              }
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ delay: 0.4, duration: 1.8, ease: "easeOut" }}
              className="text-center"
            >
              <h1
                className={`flex justify-center whitespace-nowrap text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-serif ${isDark ? "text-[#FAFAFA]" : "text-[#1a1a1a]"} tracking-[0.3em] md:tracking-[0.4em] ml-[0.3em] hover:tracking-[0.32em] md:hover:tracking-[0.45em] transition-all duration-1000 uppercase mb-6 cursor-default`}
              >
                Adrian Soto
              </h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={!isAppLoading ? { opacity: 1 } : { opacity: 0 }}
                transition={{ delay: 1.0, duration: 1.8, ease: "easeOut" }}
                className="text-[10px] md:text-xs font-sans font-medium tracking-[1em] ml-[1em] text-gray-400 uppercase"
              >
                presents
              </motion.p>

              {showMobileLoading && (
                <div className="flex flex-col items-center gap-4 mt-12 animate-fadeIn">
                  <div
                    className={`w-5 h-5 rounded-full border-2 ${isDark ? "border-white/10 border-t-white" : "border-black/10 border-t-black"} animate-spin`}
                  />
                  <motion.p
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={`text-[9px] font-sans font-medium tracking-[0.5em] ${isDark ? "text-white/50" : "text-black/50"} uppercase ml-[0.5em]`}
                    style={{
                      transform: "translateZ(0)",
                      WebkitTransform: "translateZ(0)",
                    }}
                  >
                    Buffering Cinema...
                  </motion.p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ProgressBar and Nav UI */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showContent ? 1 : 0 }}
        transition={{ duration: 1 }}
        className="fixed inset-0 z-[60] pointer-events-none"
      >
        <div className="w-full h-full">
          <motion.div
            className={`fixed top-0 left-0 right-0 h-1 ${isDark ? "bg-[#e6007e]" : "bg-pink-accent"} z-[70] origin-left transition-colors duration-500`}
            style={{ scaleX }}
          />

          <Navbar
            isDark={isDark}
            isSerif={isSerif}
            toggleTheme={() => setIsDark(!isDark)}
            toggleSerif={() => setIsSerif(!isSerif)}
            onMenuClick={() => setIsSidebarOpen(true)}
            onSearch={handleSearch}
            onNavigate={scrollTo}
            searchItems={searchItems}
          />

          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onNavigate={scrollTo}
            isDark={isDark}
            isSerif={isSerif}
          />
        </div>
      </motion.div>

      <main>
        <AnimatePresence mode="wait">
          {view === "main" ? (
            <motion.div
              key="main-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Home / About Me */}
              <Section
                id="home"
                isDark={isDark}
                className="relative overflow-hidden p-0 min-h-screen"
                showScrollPulse={false}
              >
                {/* Background Video Layer - Integrated intro and background functionality */}
                <div
                  className={`${showContent ? "absolute" : "fixed"} inset-0 pointer-events-none ${isDark ? "bg-black" : "bg-white"} overflow-hidden ${showContent ? "z-0" : "z-[150]"}`}
                >
                  {(isAppLoading ||
                    introPhase === "video" ||
                    showContent ||
                    introPhase === "text") && (
                    <motion.div className="relative w-full h-full flex flex-col items-center justify-center">
                        <video
                          ref={introVideoRef}
                          muted={true}
                          playsInline={true}
                          webkit-playsinline="true"
                          preload="auto"
                          onWaiting={() => {
                            if (!introHasPlayed.current) {
                              setIsBuffering(true);
                            }
                          }}
                          onPlaying={() => setIsBuffering(false)}
                          onTimeUpdate={handleTimeUpdate}
                          onProgress={handleVideoProgress}
                          onCanPlayThrough={() => {
                            setVideoPreloadPercent(100);
                            setIsVideoLoaded(true);
                          }}
                          onEnded={() => {
                            console.log("Video finished");
                            setVideoFinished(true);
                            introHasPlayed.current = true;
                          }}
                          autoPlay={introHasPlayed.current}
                          className={`w-full h-full object-cover object-center block transform-gpu will-change-[transform,opacity] ${introPhase === "text" || isAppLoading ? "opacity-0" : showContent ? "opacity-[0.90]" : "opacity-100"} [clip-path:inset(13%_0)] transition-[transform,opacity] duration-1000 ease-out ${isDark ? "bg-black invert hue-rotate-[180deg] saturate-[1.3]" : "bg-white"} ${isVideoZoomed ? "scale-[1.4] md:scale-[1.5]" : "scale-100"}`}
                          src={videoUrl}
                        />

                      {/* Buffering Indicator during active cinematic playback */}
                      {isBuffering && introPhase === "video" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[2px] z-[20] transition-opacity duration-500">
                          <div className="flex flex-col items-center gap-4">
                            <div
                              className={`w-6 h-6 rounded-full border-2 ${isDark ? "border-white/10 border-t-white" : "border-black/10 border-t-black"} animate-spin`}
                            />
                            <p
                              className={`text-[9px] font-sans font-medium tracking-[0.4em] ${isDark ? "text-white/60" : "text-black/60"} uppercase ml-[0.4em]`}
                            >
                              Buffering...
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Intro Title Overlay */}
                      {!showContent && (
                        <div className="absolute inset-0 flex items-center justify-center z-[10]">
                          <motion.div
                            initial={{
                              opacity: 0,
                              y: 15,
                              filter: "blur(10px)",
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: "blur(0px)",
                            }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className="flex flex-col items-center gap-4 mix-blend-difference"
                          >
                            <h2
                              className={`text-white ${isSerif ? "font-serif italic" : "font-display"} text-xs md:text-base tracking-[0.8em] md:tracking-[1em] uppercase font-medium ml-[0.8em] md:ml-[1em]`}
                            >
                              Photos By Soto
                            </h2>
                            <div className="h-[1px] w-12 bg-white/40"></div>
                            <span className="text-white/80 font-sans text-[9px] md:text-[10px] tracking-[0.5em] uppercase font-light ml-[0.5em]">
                              Digital Studio
                            </span>
                          </motion.div>
                        </div>
                      )}
                    </motion.div>
                  )}
                  {/* Subtle overlay only appears after content loads */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: showContent ? 1 : 0 }}
                    transition={{ duration: 1 }}
                    className={`absolute inset-0 z-[1]`}
                  />

                  {/* Subtle transitions for seamless blending */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: showContent ? 1 : 0 }}
                    transition={{ duration: 1.5 }}
                    className={`absolute top-[12.5%] md:top-[12.8%] inset-x-0 h-[3.5%] md:h-[4.2%] bg-gradient-to-b ${isDark ? "from-black/70 via-black/20" : "from-white/70 via-white/20"} to-transparent z-[2] backdrop-blur-[2px] [mask-image:linear-gradient(to_bottom,black_20%,transparent_100%)]`}
                  />
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: showContent ? 1 : 0 }}
                    transition={{ duration: 1.5 }}
                    className={`absolute bottom-[12.5%] md:bottom-[12.8%] inset-x-0 h-[6.5%] md:h-[8.2%] bg-gradient-to-t ${isDark ? "from-black/70 via-black/20" : "from-white/70 via-white/20"} to-transparent z-[2] backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_20%,transparent_100%)]`}
                  />
                </div>

                <motion.div
                  id="aboutme"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: showContent ? 1 : 0 }}
                  transition={{ duration: 1 }}
                  className={`grid md:grid-cols-3 gap-8 lg:gap-12 items-start max-w-7xl w-full relative z-10 px-6 pb-16 pt-32 md:pt-[18vh] md:pb-[20vh] transition-all duration-700`}
                >
                  {/* Mobile Only: Stacked About Content */}
                  <div className="md:hidden flex flex-col w-full min-h-[100svh] md:min-h-0">
                    {/* Headers */}
                    <div className="px-6 mb-5 flex flex-col items-start gap-4">
                      <h1
                        className={`text-4xl ${isSerif ? "font-serif italic" : "font-display"} font-bold tracking-tighter uppercase leading-none drop-shadow-lg ${isDark ? "text-white" : "text-black"}`}
                      >
                        Adrian{" "}
                        <span
                          className={
                            isDark ? "text-[#e6007e]" : "text-pink-accent"
                          }
                        >
                          Soto
                        </span>
                      </h1>
                      <div
                        className={`px-5 py-3 rounded-2xl ${isDark ? "bg-white/10 border-t-white/30 border-l-white/30 border-b-white/5 border-r-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]" : "bg-white/40 border-t-white/60 border-l-white/60 border-b-white/10 border-r-white/10 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)]"} backdrop-blur-2xl border`}
                      >
                        <h2
                          className={`text-[10px] sm:text-xs ${isSerif ? "font-serif italic" : "font-display"} tracking-[0.5em] uppercase ${isDark ? "text-[#e6007e]" : "text-pink-accent"} font-bold mb-0 drop-shadow-sm`}
                        >
                          About Me
                        </h2>
                      </div>
                    </div>

                    {/* Expandable Text Box */}
                    <div className="px-6 flex" ref={aboutStatementRef}>
                      <motion.div
                        className={`p-6 rounded-3xl ${isDark ? "bg-white/10 border-t-white/30 border-l-white/30 border-b-white/5 border-r-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]" : "bg-white/40 border-t-white/60 border-l-white/60 border-b-white/10 border-r-white/10 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)]"} backdrop-blur-2xl border transition-colors duration-500 overflow-hidden`}
                      >
                        <motion.div
                          className={`flex flex-col items-start justify-between`}
                        >
                          <motion.div
                            initial={false}
                            animate={{
                              height: isAboutExpanded ? "auto" : "24px",
                            }}
                            transition={{
                              duration: instantCollapseAbout ? 0 : 0.6,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={instantCollapseAbout && !isAboutExpanded ? { height: "24px" } : undefined}
                            className={`overflow-hidden w-full relative ${instantCollapseAbout && !isAboutExpanded ? "!h-[24px] !max-h-[24px]" : ""}`}
                          >
                            <p
                              className={`text-sm leading-relaxed ${isDark ? "text-gray-100" : "text-gray-900"} font-medium`}
                            >
                              Hi, I’m Adrian Soto. I’ve always been passionate
                              about creative pursuits and cinematic
                              storytelling. From filmmaking and photography to
                              drafting and architecture, I’ve explored the
                              intersections of visual art and design. Currently,
                              I am focused on expanding my creative boundaries,
                              mastering new crafts, and dedicated to constant
                              growth through every frame and structure I create.
                            </p>
                          </motion.div>

                          <motion.button
                            onClick={() => {
                              if (isAboutExpanded) {
                                aboutStatementRef.current?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "center",
                                });
                              }
                              setInstantCollapseAbout(false);
                              setIsAboutExpanded(!isAboutExpanded);
                            }}
                            className={`mt-4 text-[10px] tracking-[0.2em] uppercase font-bold transition-colors ${isDark ? "text-[#e6007e]" : "text-pink-accent"}`}
                          >
                            {isAboutExpanded ? (
                              <span className="inline-flex items-center gap-1">
                                Read Less <ChevronUp className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1">
                                Read More{" "}
                                <ChevronDown className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </motion.button>
                        </motion.div>
                      </motion.div>
                    </div>

                    {/* Spacer to maintain layout balance */}
                    <motion.div
                      animate={{
                        minHeight: isAboutExpanded ? "2vh" : "5vh",
                      }}
                      transition={{
                        duration: instantCollapseAbout ? 0 : 0.6,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={instantCollapseAbout && !isAboutExpanded ? { minHeight: "5vh" } : undefined}
                      className={`flex-grow md:min-h-[2vh] ${instantCollapseAbout && !isAboutExpanded ? "!min-h-[5vh]" : ""}`}
                    />

                    <div className="flex flex-col items-center w-full mt-auto mb-[-2rem]">
                      {/* Smaller Image Block: Circular Photo */}
                      <div className="flex justify-center mb-10">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                          className={`w-32 h-32 rounded-full overflow-hidden border-2 ${isDark ? "border-[#e6007e]/30" : "border-pink-accent/20"} shadow-xl relative isolate [transform:translateZ(0)]`}
                        >
                          <FadeInImage
                            src={getOptimizedUrl(
                              "https://rstxejcmj30g0tat.public.blob.vercel-storage.com/Other%20/Cover.jpeg",
                            )}
                            alt="Adrian Soto"
                            wrapperClassName="rounded-full"
                            className="w-full h-full object-cover rounded-full"
                            referrerPolicy="no-referrer"
                          />
                        </motion.div>
                      </div>

                      {/* Contact Button */}
                      <div className="px-6 w-full pb-8">
                        <button
                          onClick={() => scrollTo("contact")}
                          className={`group flex items-center justify-center gap-3 ${isDark ? "bg-[#e6007e]" : "bg-pink-accent"} text-white w-full py-4 rounded-full ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:opacity-90 transition-all hover:gap-5 whitespace-nowrap flex-nowrap`}
                        >
                          Contact Me{" "}
                          <ArrowRight size={20} className="shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{
                      opacity: showContent ? 1 : 0,
                      x: showContent ? 0 : -50,
                    }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="hidden md:flex md:col-span-1 flex-col gap-6 lg:gap-12 md:pr-4 lg:pr-8"
                  >
                    <div
                      className={`text-left md:text-left p-6 sm:p-10 md:p-0 rounded-3xl ${isDark ? "bg-black/20" : "bg-white/10"} backdrop-blur-xl md:backdrop-blur-none md:bg-transparent md:border-none md:shadow-none border border-white/10 shadow-2xl w-full`}
                    >
                      <h2
                        className={`text-xs sm:text-sm ${isSerif ? "font-serif italic" : "font-display"} tracking-[0.5em] uppercase ${isDark ? "text-[#e6007e]" : "text-pink-accent"} mb-4 opacity-80`}
                      >
                        About Me
                      </h2>
                      <h1
                        className={`text-4xl md:text-4xl lg:text-5xl xl:text-7xl ${isSerif ? "font-serif italic" : "font-display"} font-bold mb-6 tracking-tighter hover:tracking-[-0.04em] md:hover:tracking-tight ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-all duration-700 cursor-default uppercase leading-none`}
                      >
                        Adrian{" "}
                        <span
                          className={
                            isDark ? "text-[#e6007e]" : "text-pink-accent"
                          }
                        >
                          Soto
                        </span>
                      </h1>
                      <p
                        className={`text-sm sm:text-base md:text-lg leading-relaxed ${isDark ? "text-white" : "text-black"} mb-0 md:mb-8 font-medium`}
                        style={{
                          textShadow: isDark
                            ? "0 2px 10px rgba(0,0,0,0.5)"
                            : "0 2px 10px rgba(255,255,255,0.5)",
                        }}
                      >
                        Hi, I’m Adrian Soto. I’ve always been passionate about
                        creative pursuits and cinematic storytelling. From
                        filmmaking and photography to drafting and architecture,
                        I’ve explored the intersections of visual art and
                        design. Currently, I am focused on expanding my creative
                        boundaries, mastering new crafts, and dedicated to
                        constant growth through every frame and structure I
                        create.
                      </p>
                    </div>
                    <div className="flex justify-center md:justify-start">
                      <button
                        onClick={() => scrollTo("contact")}
                        className={`group flex items-center justify-center gap-3 ${isDark ? "bg-[#e6007e]" : "bg-pink-accent"} text-white px-8 py-4 rounded-full ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:opacity-90 transition-all hover:gap-5 whitespace-nowrap flex-nowrap`}
                      >
                        Contact Me <ArrowRight size={20} className="shrink-0" />
                      </button>
                    </div>
                  </motion.div>

                  {/* Central empty column to reveal the background video 'between' sections */}
                  <div
                    className="hidden md:block md:col-span-1 h-20"
                    aria-hidden="true"
                  />

                  {/* Desktop Only: Profile Photo in Right Column */}
                  <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{
                      opacity: showContent ? 1 : 0,
                      x: showContent ? 0 : 50,
                    }}
                    whileHover={{ y: -10, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{
                      duration: 0.8,
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.2,
                    }}
                    className="hidden md:block relative group md:col-span-1 cursor-pointer md:self-center md:mt-12"
                  >
                    <div
                      className={`absolute -inset-4 ${isDark ? "bg-[#e6007e]/20" : "bg-pink-accent/20"} blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none`}
                    />
                    <FadeInImage
                      src={getOptimizedUrl(
                        "https://rstxejcmj30g0tat.public.blob.vercel-storage.com/Other%20/Cover.jpeg",
                      )}
                      alt="Adrian Soto"
                      className={`relative z-10 transition-all duration-700 w-full h-auto object-cover rounded-2xl shadow-xl group-hover:scale-[1.02] border ${isDark ? "border-white/10" : "border-black/10"}`}
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                </motion.div>
              </Section>



                {/* Photography Section */}
                <Section
                  id="photography"
                  isDark={isDark}
                  showScrollPulse={true}
                  className="pt-12 pb-8 px-6 md:px-12"
                >
                  <div className="max-w-6xl w-full">
                    <h2
                      className={`text-sm ${isSerif ? "font-serif italic" : "font-display"} tracking-[0.5em] hover:tracking-[0.55em] md:hover:tracking-[0.7em] transition-all duration-700 uppercase ${isDark ? "text-white hover:text-[#e6007e]" : "text-pink-accent"} mb-12 text-center cursor-default`}
                    >
                      Photography
                    </h2>
                    <div className="grid md:grid-cols-2 gap-8">
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                      >
                        <GlassCard
                          isDark={isDark}
                          onClick={() =>
                            navigateWithLoading("portraits-selection")
                          }
                        >
                          <div className="aspect-[4/5] relative">
                            <FadeInImage
                              src={getOptimizedUrl(
                                "https://drive.google.com/thumbnail?id=1JhMCydek1Cnz_Fkrqw1Ydd4WwO20BB7Q&sz=s4000",
                              )}
                              alt="Portraits"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
                              <h3
                                className={`text-white text-3xl ${isSerif ? "font-serif italic" : "font-display"} font-light tracking-widest hover:tracking-[0.15em] md:hover:tracking-[0.2em] ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-all duration-700 uppercase`}
                              >
                                Portraits
                              </h3>
                              <p className="text-white/60 text-sm tracking-widest uppercase mt-2">
                                Explore the human soul
                              </p>
                            </div>
                          </div>
                        </GlassCard>
                      </motion.div>
                      <motion.div
                        onMouseEnter={() => setIsPhotoseriesHovered(true)}
                        onMouseLeave={() => setIsPhotoseriesHovered(false)}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                      >
                        <GlassCard
                          isDark={isDark}
                          onClick={() =>
                            navigateWithLoading("photoseries-selection")
                          }
                        >
                          <div className="aspect-[4/5] relative group overflow-hidden rounded-xl">
                            <FadeInImage
                              src={getOptimizedUrl(
                                "https://drive.google.com/thumbnail?id=1aBtHyN-WFw9NGQ7wdXaTla-jxO0SWVGD&sz=s4000",
                              )}
                              alt="Photoseries"
                              className="w-full h-full object-cover transition-all duration-700"
                              style={{
                                filter: isPhotoseriesHovered
                                  ? "blur(0px)"
                                  : "blur(80px)",
                              }}
                              referrerPolicy="no-referrer"
                            />
                            <div
                              className="absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300"
                              style={{ opacity: isPhotoseriesHovered ? 0 : 1 }}
                            >
                              <div className="border border-white/40 px-10 py-5 backdrop-blur-sm">
                                <span
                                  className={`text-white ${isSerif ? "font-serif italic" : "font-display"} text-2xl tracking-[0.5em] uppercase`}
                                >
                                  Photoseries
                                </span>
                              </div>
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
                              <h3
                                className={`text-white text-3xl ${isSerif ? "font-serif italic" : "font-display"} font-light tracking-widest uppercase`}
                              >
                                Photoseries
                              </h3>
                              <p className="text-white/60 text-sm tracking-widest uppercase mt-2">
                                Visual Stories
                              </p>
                            </div>
                          </div>
                        </GlassCard>
                      </motion.div>
                    </div>
                  </div>
                </Section>

                {/* Quote 1 */}
                <QuoteSection
                  text="Creativity is a product of the belief of thinking beyond what is possible"
                  isDark={isDark}
                  isSerif={isSerif}
                  bgVideo="https://raw.githubusercontent.com/FinalAdrianSoto/Videos-Website-/main/Final%20Walk%20%281%29%20%281%29.mp4"
                  maxWidthClass="md:max-w-[280px] lg:max-w-[320px] xl:max-w-xl"
                />

                <div className="w-full flex justify-center py-16 md:py-24">
                  <motion.div
                    className="flex flex-col items-center pointer-events-none"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                  >
                    <span
                      className={`text-sm tracking-[0.8em] md:tracking-[1em] uppercase ${isSerif ? "font-serif italic" : "font-display italic"} mb-6 ${isDark ? "text-[#e6007e]" : "text-pink-accent/60"}`}
                    >
                      UNRAVEL
                    </span>

                    {/* Desktop original sliding pulse */}
                    <div
                      className={`hidden md:flex relative h-24 w-[2px] min-w-[2px] shrink-0 flex-col items-center mt-2 overflow-hidden`}
                      style={{ transform: "translate3d(0,0,0)" } as any}
                    >
                      <motion.div
                        className={`w-[2px] min-w-[2px] shrink-0 h-16 bg-gradient-to-b from-transparent ${isDark ? "via-[#e6007e]" : "via-pink-accent/60"} to-transparent`}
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
                          <ChevronDown
                            strokeWidth={2.5}
                            className={`w-5 h-5 -mt-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"}`}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* Architecture Section */}
                <Section
                  id="architecture"
                  isDark={isDark}
                  showScrollPulse={false}
                  className="pt-24 pb-8 px-6 md:px-12 relative z-10"
                >
                  <div className="max-w-7xl w-full">
                    <h2
                      className={`text-sm ${isSerif ? "font-serif italic" : "font-display"} tracking-[0.5em] hover:tracking-[0.55em] md:hover:tracking-[0.7em] transition-all duration-700 uppercase ${isDark ? "text-white hover:text-[#e6007e]" : "text-pink-accent"} mb-12 text-center cursor-default`}
                    >
                      Architecture
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {architectureProjects.map((project, idx) => (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          whileHover={{ y: -15, scale: 1.03 }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.8,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="relative"
                        >
                          {idx === 0 && (
                            <div className="absolute -top-[5.2rem] md:-top-[6.875rem] -left-6 md:left-0 md:right-0 flex justify-start md:justify-center pointer-events-none z-20">
                              <motion.img
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 1, delay: 0.3 }}
                                src={getOptimizedUrl(
                                  "https://axq1xc3ltsso6f8k.public.blob.vercel-storage.com/Sitting.png",
                                )}
                                alt=""
                                className={`w-36 h-36 md:w-48 md:h-48 object-contain opacity-50 saturate-[0.9] drop-shadow-[0_25px_20px_rgba(0,0,0,0.3)] transition-all duration-700 ${isDark ? "invert hue-rotate-[180deg] saturate-[1.3]" : ""}`}
                                style={{
                                  maskImage:
                                    "radial-gradient(circle, black 65%, transparent 95%)",
                                  WebkitMaskImage:
                                    "radial-gradient(circle, black 65%, transparent 95%)",
                                }}
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                          <GlassCard
                            isDark={isDark}
                            whileHover={{}}
                            onClick={() =>
                              handleProjectClick({
                                title: project.title,
                                description: project.description,
                                images: project.images,
                                layout: "grid",
                              })
                            }
                          >
                            <div className="aspect-[3/4] relative">
                              <FadeInImage
                                src={getOptimizedUrl(project.cover)}
                                alt={project.title}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                                <h3
                                  className={`text-white text-xl ${isSerif ? "font-serif italic" : "font-display"} font-light tracking-widest hover:tracking-[0.15em] md:hover:tracking-[0.2em] ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-all duration-700 uppercase`}
                                >
                                  {project.title}
                                </h3>
                                <p className="text-white/60 text-[10px] tracking-widest uppercase mt-1">
                                  {project.subtitle}
                                </p>
                              </div>
                            </div>
                          </GlassCard>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </Section>



                {/* UNRAVEL Arrow Section */}
                <div className="w-full flex justify-center pt-16 pb-16 md:pt-24 md:pb-[14rem] lg:pb-24">
                  <motion.div
                    className="flex flex-col items-center pointer-events-none"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                  >
                    <span
                      className={`text-sm tracking-[0.8em] md:tracking-[1em] uppercase ${isSerif ? "font-serif italic" : "font-display italic"} mb-6 ${isDark ? "text-[#e6007e]" : "text-pink-accent/60"}`}
                    >
                      UNRAVEL
                    </span>

                    {/* Desktop original sliding pulse */}
                    <div
                      className={`hidden md:flex relative h-24 w-[2px] min-w-[2px] shrink-0 flex-col items-center mt-2 overflow-hidden`}
                      style={{ transform: "translate3d(0,0,0)" } as any}
                    >
                      <motion.div
                        className={`w-[2px] min-w-[2px] shrink-0 h-16 bg-gradient-to-b from-transparent ${isDark ? "via-[#e6007e]" : "via-pink-accent/60"} to-transparent`}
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
                          <ChevronDown
                            strokeWidth={2.5}
                            className={`w-5 h-5 -mt-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"}`}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                <div
                  className={`w-full relative z-0 flex justify-end overflow-hidden ${isDark ? "bg-black" : "bg-white"} pt-12 md:pt-20 pb-0`}
                >
                  <div className="w-full md:w-[45%] lg:w-[40%] relative pb-0 transition-all mr-0">
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      onViewportEnter={() => {
                        setFooterEntered(true);
                        if (
                          footerVideoRef.current &&
                          !footerHasPlayed.current
                        ) {
                          footerVideoRef.current.currentTime = 0;
                          footerVideoRef.current.play().catch((err) => {
                            console.warn(
                              "Footer video play blocked (Power Saver):",
                              err,
                            );
                            setIsFooterVideoLoaded(true); // Force visibility natively 
                          });
                          footerHasPlayed.current = true;
                        }
                      }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="w-full flex flex-col items-center relative overflow-hidden"
                    >
                      <div
                        className={`absolute top-0 inset-x-0 h-4 md:h-6 bg-gradient-to-b ${isDark ? "from-black via-black/30" : "from-white via-white/30"} to-transparent z-[2]`}
                      />
                        <video
                          preload="auto"
                          ref={footerVideoRef}
                          src="https://raw.githubusercontent.com/FinalAdrianSoto/Videos-Website-/main/Final%20Laying%20%281%29%20%281%29.mp4"
                          onCanPlayThrough={() => setIsFooterVideoLoaded(true)}
                          className={`w-full h-full block origin-center object-cover md:object-[28%_50%] md:scale-[1.03] scale-[1.15] transform-gpu will-change-[transform,opacity] transition-opacity duration-1000 ease-out ${isFooterVideoLoaded ? "opacity-100" : "opacity-0"} ${isDark ? "bg-black invert hue-rotate-[180deg] saturate-[1.3]" : "bg-white"}`}
                          muted={true}
                          playsInline={true}
                          webkit-playsinline="true"
                        />
                    </motion.div>
                  </div>

                  {/* Integrated Footer Content - Centralized on the entire width */}
                  <div
                    className={`absolute inset-x-0 bottom-0 py-16 md:py-24 flex flex-col items-center gap-10 z-20 bg-gradient-to-t ${isDark ? "from-black/95 via-black/40" : "from-white/95 via-white/40"} to-transparent pointer-events-auto`}
                  >
                    <div className="flex gap-8">
                      <SocialIcon
                        icon={<Instagram />}
                        href="https://instagram.com/photographinguser"
                        isDark={isDark}
                      />
                      <SocialIcon
                        icon={<Linkedin />}
                        href="https://www.linkedin.com/in/sotoadrian3/"
                        isDark={isDark}
                      />
                      <SocialIcon
                        icon={<Mail />}
                        href="mailto:photosbysoto@outlook.com"
                        isDark={isDark}
                      />
                    </div>

                    <div className="opacity-90 hover:opacity-100 transition-opacity duration-500">
                      <FadeInImage
                        src={getOptimizedUrl(
                          "https://drive.google.com/thumbnail?id=1iBmRTrB9oy1K3FrzNEuNuwqbuZpf9-eO&sz=s4000",
                        )}
                        alt="Adrian Soto Signature"
                        className={`w-44 md:w-52 filter drop-shadow-sm transition-all duration-700 ${isDark ? "invert opacity-70" : "opacity-90"}`}
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div
                      className={`text-center ${isDark ? "text-white" : "text-gray-900"}`}
                    >
                      <h3
                        className={`text-2xl ${isSerif ? "font-serif italic" : "font-display"} font-light tracking-[0.5em] hover:tracking-[0.55em] md:hover:tracking-[0.6em] transition-all duration-700 uppercase mb-2 cursor-default`}
                      >
                        PhotosBySoto
                      </h3>
                      <p
                        className={`text-[10px] tracking-[0.3em] uppercase transition-colors duration-700 ${isDark ? "text-gray-400" : "text-gray-500"}`}
                      >
                        © 2024 Adrian Soto Digital Studio. All rights reserved.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
          ) : view === "contact" ? (
            <motion.div
              key="contact-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-[80vh] flex flex-col items-center justify-center p-6 md:p-12 pt-32"
            >
              <div className="max-w-6xl w-full">
                <button
                  onClick={() => navigateWithLoading("main")}
                  className={`mb-12 flex items-center gap-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:gap-4 transition-all`}
                >
                  <ArrowRight className="rotate-180" size={20} /> Back to Home
                </button>

                <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-20 mb-20 max-w-5xl mx-auto">
                  <div className="w-full sm:w-2/3 md:w-5/12 max-w-sm rounded-xl overflow-hidden shadow-2xl border border-white/5 flex-shrink-0">
                    <FadeInImage
                      src={getOptimizedUrl(
                        "https://drive.google.com/thumbnail?id=1LEvjm0b1_urkz5V5q4l2bbS1rdZlAe_D&sz=s4000",
                      )}
                      alt="Contact"
                      className="w-full h-auto object-cover aspect-[3/4] block transition-all duration-700 grayscale hover:grayscale-0"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="w-full md:flex-1 flex flex-col gap-6 items-start">
                    <h2
                      className={`text-2xl md:text-3xl ${isSerif ? "font-serif italic" : "font-display"} font-light mb-4`}
                    >
                      "Always looking for{" "}
                      <span
                        className={
                          isDark ? "text-[#e6007e]" : "text-pink-accent"
                        }
                      >
                        collaborations
                      </span>
                      "
                    </h2>
                    <div className="w-full flex justify-start flex-col gap-2">
                      <ContactLink
                        icon={<Mail />}
                        label="Email"
                        value="photosbysoto@outlook.com"
                        href="mailto:photosbysoto@outlook.com"
                        isDark={isDark}
                        isSerif={isSerif}
                      />
                      <ContactLink
                        icon={<Instagram />}
                        label="Instagram"
                        value="@photographinguser"
                        href="https://instagram.com/photographinguser"
                        isDark={isDark}
                        isSerif={isSerif}
                      />
                      <ContactLink
                        icon={<Linkedin />}
                        label="LinkedIn"
                        value="Adrian Soto"
                        href="https://www.linkedin.com/in/sotoadrian3/"
                        isDark={isDark}
                        isSerif={isSerif}
                      />

                      <div
                        className={`flex flex-row items-center gap-6 p-4 rounded-2xl transition-all w-full ${isDark ? "hover:bg-white/5" : "hover:bg-black/5"}`}
                      >
                        <div
                          className={`${isDark ? "text-[#e6007e] bg-[#e6007e]/10" : "text-pink-accent bg-pink-accent/10"} p-3 rounded-full`}
                        >
                          {<MapPin size={20} />}
                        </div>
                        <div className="text-left">
                          <p
                            className={`text-[10px] tracking-[0.3em] uppercase mb-1 ${isDark ? "text-white/40" : "text-black/40"}`}
                          >
                            Location
                          </p>
                          <p
                            className={`${isSerif ? "font-serif italic" : "font-display"} tracking-wider uppercase text-sm`}
                          >
                            Based in West Palm Beach, FL
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : view === "lena-tribute" ? (
            <motion.div
              key="lena-tribute"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-screen pt-32 pb-20 px-6 md:px-12"
            >
              <div className="max-w-7xl mx-auto">
                <button
                  onClick={() => navigateWithLoading("main")}
                  className={`mb-12 flex items-center gap-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:gap-4 transition-all`}
                >
                  <ArrowRight className="rotate-180" size={20} /> Back to Home
                </button>
                
                <div className="flex flex-col items-center max-w-4xl mx-auto">
                  <div className={`w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-2 shadow-xl mb-12 ${isDark ? "border-white/20" : "border-black/10"}`}>
                    <FadeInImage
                      src={getOptimizedUrl("https://drive.google.com/thumbnail?id=1G6hbn-0XTPWdwM9zROq6jZoQJjB4TPfT&sz=s4000")}
                      alt="Lena"
                      className="w-full h-full object-cover rounded-full"
                      wrapperClassName="rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <h1 className={`text-4xl md:text-5xl lg:text-7xl ${isSerif ? "font-serif italic" : "font-display"} font-bold mb-8 tracking-tighter uppercase leading-none text-center ${isDark ? "text-white" : "text-black"}`}>
                    Lena
                  </h1>
                  
                  <div className={`flex flex-col gap-6 text-base md:text-xl lg:text-2xl leading-relaxed text-center mb-16 opacity-90 ${isDark ? "text-gray-300" : "text-gray-700"} ${isSerif ? "font-serif" : "font-sans font-light"}`}>
                    <p>In loving memory of my dear friend Lena. This space is dedicated to celebrating her life, her spirit, and the beautiful moments we shared.</p>
                    <p className="font-bold">Who was Lena?</p>
                    <p>Lena was someone I will always remember. A special kind of person you only meet once in your lifetime. I sincerely wish and pray for her friends and family.</p>
                    <p>Lena was someone who uplifted you and made you feel good about yourself. I wish she knew how much people loved and cared for her. She was a special person I will love and cherish forever. This website is dedicated to her loving memory. Fly high princess 🕊️. Love you miss you-Adrian</p>
                    <p>
                      In her own words. <br/>
                      <span className="italic">“Be kind to yourselves and to those around you, and don't forget me ;) Stay strong ❤️”-Lena 2026</span>
                    </p>
                  </div>

                  {/* Grid for images */}
                  <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch pb-[20vh]">
                    {LENA_TRIBUTE_IMAGES.map((img, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: (idx % 3) * 0.1 }}
                        onClick={() => setSelectedFullImage(img)}
                        className="relative overflow-hidden rounded-2xl group shadow-2xl cursor-pointer aspect-[4/5]"
                      >
                        <FadeInImage
                          src={getOptimizedUrl(img)}
                          alt={`Lena Tribute ${idx + 1}`}
                          className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                          <div className="flex items-center gap-2 bg-black/60 px-4 py-2 rounded-full backdrop-blur-md">
                            <Search size={16} className="text-white" />
                            <span className="text-white text-xs font-display tracking-widest uppercase">
                              View Full Image
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

          ) : view === "portraits-selection" ? (
            <motion.div
              key="portraits-selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-screen pt-32 pb-20 px-6 md:px-12"
            >
              <div className="max-w-7xl mx-auto">
                <button
                  onClick={() => navigateWithLoading("main")}
                  className={`mb-12 flex items-center gap-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:gap-4 transition-all`}
                >
                  <ArrowRight className="rotate-180" size={20} /> Back to Home
                </button>

                <h1
                  className={`text-5xl md:text-7xl ${isSerif ? "font-serif italic" : "font-display"} font-bold mb-16 tracking-tighter hover:tracking-[-0.04em] md:hover:tracking-tight ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-all duration-700 uppercase text-center cursor-default`}
                >
                  Portraits
                </h1>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {portraitSeries.map((series) => (
                    <motion.div
                      key={series.id}
                      className="relative"
                      whileHover={{ y: -10 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <FlipCard
                        title={series.title}
                        description={series.description}
                        coverImage={series.cover}
                        isDark={isDark}
                        isSerif={isSerif}
                        whileHover={{ scale: 1.02 }}
                        onSeeMore={() =>
                          handleProjectClick({
                            title: series.title,
                            description: series.description,
                            images: series.images,
                            layout: "grid",
                          })
                        }
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : view === "photoseries-selection" ? (
            <motion.div
              key="photoseries-selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-screen pt-32 pb-20 px-6 md:px-12"
            >
              <div className="max-w-7xl mx-auto">
                <button
                  onClick={() => navigateWithLoading("main")}
                  className={`mb-12 flex items-center gap-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:gap-4 transition-all`}
                >
                  <ArrowRight className="rotate-180" size={20} /> Back to Home
                </button>

                <h1
                  className={`text-5xl md:text-7xl ${isSerif ? "font-serif italic" : "font-display"} font-bold mb-16 tracking-tighter hover:tracking-[-0.04em] md:hover:tracking-tight ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-all duration-700 uppercase text-center cursor-default`}
                >
                  Photoseries
                </h1>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {photoseriesProjects.map((series) => (
                    <div key={series.id}>
                      <FlipCard
                        title={series.title}
                        description={series.description}
                        coverImage={series.cover}
                        isDark={isDark}
                        isSerif={isSerif}
                        objectPosition={
                          series.id === "how-water-changes"
                            ? "object-top"
                            : "object-center"
                        }
                        onSeeMore={() =>
                          handleProjectClick({
                            title: series.title,
                            description: series.description,
                            images: series.images,
                            layout: "grid",
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="detail-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="min-h-screen pt-32 pb-20 px-6 md:px-12"
            >
              <div className="max-w-7xl mx-auto w-full">
                <button
                  onClick={() => {
                    const isPortrait = ["Lena", "Marie", "Pleione"].includes(
                      selectedProject?.title || "",
                    );
                    const isPhotoseries = [
                      "How Water Changes",
                      "The Vessel",
                      "The Truth of Love",
                    ].includes(selectedProject?.title || "");

                    if (isPortrait) {
                      navigateWithLoading("portraits-selection");
                    } else if (isPhotoseries) {
                      navigateWithLoading("photoseries-selection");
                    } else {
                      navigateWithLoading("main");
                    }
                  }}
                  className={`mb-12 flex items-center gap-2 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-sm hover:gap-4 transition-all`}
                >
                  <ArrowRight className="rotate-180" size={20} />{" "}
                  {selectedProject?.title &&
                  ["Lena", "Marie", "Pleione"].includes(selectedProject.title)
                    ? "Back to Portraits"
                    : selectedProject?.title &&
                        [
                          "How Water Changes",
                          "The Vessel",
                          "The Truth of Love",
                        ].includes(selectedProject.title)
                      ? "Back to Photoseries"
                      : "Back to Home"}
                </button>

                <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-16 mb-16 px-2">
                  <div className="lg:w-1/3 shrink-0 flex flex-col gap-8">
                    <h1
                      className={`text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-none ${isSerif ? "font-serif italic" : "font-display"} font-bold tracking-tighter ${isDark ? "hover:text-[#e6007e]" : "hover:text-pink-accent"} transition-all duration-700 uppercase cursor-default break-words`}
                    >
                      {selectedProject?.title === "Wynwood Mix-Use" ? (
                        <span className="block text-2xl sm:text-4xl md:text-5xl">
                          Wynwood
                          <br />
                          Mix-Use
                        </span>
                      ) : (
                        selectedProject?.title
                      )}
                    </h1>

                    {selectedProject?.title === "Lena" ? (
                      <div className="flex flex-col gap-4">
                        <motion.h3
                          className={`text-[10px] tracking-[0.3em] uppercase mb-1 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} opacity-90 font-medium cursor-default`}
                        >
                          Artist Statement
                        </motion.h3>
                        <div className={`text-base leading-relaxed opacity-90 ${isDark ? "text-gray-300" : "text-gray-700"} ${isSerif ? "font-serif" : "font-sans font-light"}`}>
                          {selectedProject.description}
                        </div>
                      </div>
                    ) : (
                      selectedProject?.title === "Lena" && (
                        <div className="flex flex-col items-start justify-center gap-6 pt-4">
                          <div className={`w-36 h-36 md:w-48 md:h-48 rounded-full overflow-hidden border-2 shadow-xl ${isDark ? "border-white/20" : "border-black/10"}`}>
                            <FadeInImage
                              src={getOptimizedUrl("https://drive.google.com/thumbnail?id=1G6hbn-0XTPWdwM9zROq6jZoQJjB4TPfT&sz=s4000")}
                              alt="Lena"
                              className="w-full h-full object-cover rounded-full"
                              wrapperClassName="rounded-full"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <p
                            className={`text-sm md:text-base lg:text-lg ${isSerif ? "font-serif italic" : "font-display"} tracking-widest opacity-90 uppercase ${isDark ? "text-white" : "text-black"}`}
                          >
                            "In loving memory of my dear friend Lena"
                          </p>
                          <button
                            onClick={() => navigateWithLoading("lena-tribute", { title: "Lena Tribute", images: LENA_TRIBUTE_IMAGES })}
                            className={`group flex items-center justify-center gap-3 ${isDark ? "bg-[#e6007e]" : "bg-pink-accent"} text-white px-6 py-2.5 rounded-full ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-xs hover:opacity-90 transition-all hover:gap-4 whitespace-nowrap flex-nowrap`}
                          >
                            Lena <ArrowRight size={16} className="shrink-0" />
                          </button>
                        </div>
                      )
                    )}
                  </div>

                  {selectedProject?.title === "Lena" ? (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="flex-1 w-full lg:pt-0"
                    >
                      <div className="flex flex-col items-center justify-center gap-6 px-6">
                        <div className={`w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-2 shadow-xl ${isDark ? "border-white/20" : "border-black/10"}`}>
                          <FadeInImage
                            src={getOptimizedUrl("https://drive.google.com/thumbnail?id=1G6hbn-0XTPWdwM9zROq6jZoQJjB4TPfT&sz=s4000")}
                            alt="Lena"
                            className="w-full h-full object-cover rounded-full"
                            wrapperClassName="rounded-full"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <p
                          className={`text-sm md:text-lg lg:text-xl ${isSerif ? "font-serif italic" : "font-display"} tracking-widest text-center opacity-90 uppercase ${isDark ? "text-white" : "text-black"}`}
                        >
                          "In loving memory of my dear friend Lena"
                        </p>
                        <button
                          onClick={() => navigateWithLoading("lena-tribute", { title: "Lena Tribute", images: LENA_TRIBUTE_IMAGES })}
                          className={`mt-2 group flex items-center justify-center gap-3 ${isDark ? "bg-[#e6007e]" : "bg-pink-accent"} text-white px-6 py-2.5 rounded-full ${isSerif ? "font-serif" : "font-display"} tracking-widest uppercase text-xs hover:opacity-90 transition-all hover:gap-4 whitespace-nowrap flex-nowrap`}
                        >
                          Lena <ArrowRight size={16} className="shrink-0" />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    selectedProject?.description && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="flex-1 w-full lg:pt-3"
                      ref={artistStatementRef}
                    >
                      <motion.h3
                        className={`text-[10px] tracking-[0.3em] hover:tracking-[0.32em] md:hover:tracking-[0.4em] transition-all duration-500 uppercase mb-3 ${isDark ? "text-[#e6007e]" : "text-pink-accent"} opacity-90 font-medium cursor-default`}
                      >
                        {architectureProjects.some(
                          (p) => p.title === selectedProject?.title,
                        )
                          ? "Project Info"
                          : "Artist Statement"}
                      </motion.h3>

                      <motion.div className="relative flex flex-col items-start w-full">
                        <motion.div
                          initial={false}
                          animate={{
                            height:
                              isDescriptionExpanded ||
                              (windowWidth >= 768 &&
                                (selectedProject?.title === "Lena" ||
                                  selectedProject?.title === "Marie" ||
                                  selectedProject?.title === "Pleione"))
                                ? "auto"
                                : "50px",
                          }}
                          transition={{
                            duration: instantCollapseDesc ? 0 : 0.6,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={
                            instantCollapseDesc &&
                            !isDescriptionExpanded &&
                            !(
                              windowWidth >= 768 &&
                              (selectedProject?.title === "Lena" ||
                                selectedProject?.title === "Marie" ||
                                selectedProject?.title === "Pleione")
                            )
                              ? { height: "50px" }
                              : undefined
                          }
                          className={`overflow-hidden w-full relative ${
                            instantCollapseDesc &&
                            !isDescriptionExpanded &&
                            !(
                              windowWidth >= 768 &&
                              (selectedProject?.title === "Lena" ||
                                selectedProject?.title === "Marie" ||
                                selectedProject?.title === "Pleione")
                            )
                              ? "!h-[50px] !max-h-[50px]"
                              : ""
                          }`}
                        >
                          <p
                            className={`text-sm md:text-base leading-relaxed max-w-4xl hover:opacity-100 transition-colors duration-500 cursor-default whitespace-pre-line ${isSerif ? "font-serif italic" : "font-sans font-light"} ${
                              isDark
                                ? "text-white/70 hover:text-white"
                                : "text-black/70 hover:text-black"
                            }`}
                          >
                            {selectedProject.description}
                          </p>
                        </motion.div>

                        {selectedProject.description.length > 80 &&
                          !(
                            windowWidth >= 768 &&
                            (selectedProject.title === "Lena" ||
                              selectedProject.title === "Marie" ||
                              selectedProject.title === "Pleione")
                          ) && (
                            <motion.button
                              onClick={() => {
                                if (isDescriptionExpanded) {
                                  artistStatementRef.current?.scrollIntoView({
                                    behavior: "smooth",
                                    block: "center",
                                  });
                                }
                                setInstantCollapseDesc(false);
                                setIsDescriptionExpanded(
                                  !isDescriptionExpanded,
                                );
                              }}
                              className={`mt-4 text-[10px] tracking-[0.2em] uppercase transition-all duration-300 border-b pb-1 ${
                                isDark
                                  ? "text-white border-white/20 hover:border-white"
                                  : "text-black border-black/20 hover:border-black"
                              } ${isSerif ? "font-serif italic" : "font-sans font-medium"}`}
                            >
                              {isDescriptionExpanded ? (
                                <span className="inline-flex items-center gap-1">
                                  Read Less <ChevronUp className="w-3 h-3" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  Read More <ChevronDown className="w-3 h-3" />
                                </span>
                              )}
                            </motion.button>
                          )}
                      </motion.div>
                    </motion.div>
                    )
                  )}
                </div>
              </div>

              <div
                className={
                  selectedProject?.layout === "grid"
                    ? "max-w-7xl mx-auto px-6 pb-[50vh]"
                    : "flex flex-col w-full pb-[50vh]"
                }
              >


                {selectedProject?.layout === "grid" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
                    {(() => {
                      if (selectedProject?.title === "The Truth of Love") {
                        const imgs = selectedProject.images;
                        return [
                          imgs[0],
                          imgs[1],
                          imgs[2], // Row 1: 1, 2, 3
                          imgs[3],
                          imgs[4],
                          "LOGO_PLACEHOLDER", // Row 2: 4, 5, logo
                          imgs[5],
                          imgs[6],
                          imgs[7], // Row 3: 6, 7, 8
                          imgs[8],
                          imgs[9],
                          imgs[10], // Row 4: 9, 10, 11
                        ];
                      }

                      if (selectedProject?.title === "How Water Changes") {
                        const imgs = selectedProject.images;
                        return [
                          imgs[0],
                          imgs[1],
                          imgs[2], // Row 1: 3 elongated
                          imgs[3],
                          imgs[4],
                          imgs[5], // Row 2: 3 elongated
                          imgs[6],
                          imgs[7],
                          imgs[8], // Row 3: 3 elongated
                          imgs[9],
                          imgs[10],
                          "LOGO_PLACEHOLDER", // Row 4: 3 trailing
                        ];
                      }

                      if (selectedProject?.title === "The Vessel") {
                        const imgs = selectedProject.images;
                        return [
                          imgs[0],
                          imgs[1],
                          imgs[2], // Row 1: 3 elongated
                          imgs[3],
                          imgs[4],
                          "LOGO_PLACEHOLDER",
                        ];
                      }

                      const imgs = [...(selectedProject?.images || [])];
                      if (
                        selectedProject?.title === "Marie" &&
                        imgs.length === 8
                      ) {
                        return [...imgs, "LOGO_PLACEHOLDER"];
                      }
                      return imgs;
                    })().map((img, idx) => {
                      if (img === null)
                        return (
                          <div
                            key={`spacer-${idx}`}
                            className="hidden lg:block"
                          />
                        );

                      if (img === "LOGO_PLACEHOLDER") {
                        return (
                          <motion.div
                            key="studio-logo"
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="hidden lg:flex items-center justify-center h-full w-full opacity-60 hover:opacity-100 transition-opacity"
                          >
                            <FadeInImage
                              src={displayLogoUrl}
                              alt="Adrian Soto Studio Logo"
                              className={`w-3/5 max-w-[150px] object-contain ${isDark ? "invert" : ""}`}
                              wrapperClassName="flex items-center justify-center w-full h-full"
                              referrerPolicy="no-referrer"
                            />
                          </motion.div>
                        );
                      }

                      const isPhotoseries = [
                        "How Water Changes",
                        "The Vessel",
                        "The Truth of Love",
                      ].includes(selectedProject?.title || "");

                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.6, delay: (idx % 3) * 0.1 }}
                          onClick={() => setSelectedFullImage(img)}
                          className={`relative overflow-hidden rounded-2xl group shadow-2xl cursor-pointer ${
                            isPhotoseries ? "h-auto" : "aspect-[4/5]"
                          }`}
                        >
                          <FadeInImage
                            src={getOptimizedUrl(img)}
                            alt={`${selectedProject.title} ${idx + 1}`}
                            className={`w-full transition-all duration-1000 group-hover:scale-105 ${isPhotoseries ? "h-auto" : "h-full object-cover"}`}
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center z-20">
                            <div
                              className={`text-white ${isSerif ? "font-serif" : "font-display"} tracking-[0.2em] uppercase text-xs mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100`}
                            >
                              View Full Image
                            </div>
                            <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center backdrop-blur-md scale-0 group-hover:scale-100 transition-transform duration-500">
                              <Search size={16} className="text-white" />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col w-full">
                    {selectedProject?.images.map((img, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1 }}
                        onClick={() => setSelectedFullImage(img)}
                        className="w-full relative cursor-pointer group"
                      >
                        <FadeInImage
                          src={getOptimizedUrl(img)}
                          alt={`${selectedProject.title} ${idx + 1}`}
                          className="w-full h-auto block transition-transform duration-1000 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center z-20">
                          <div
                            className={`text-white ${isSerif ? "font-serif" : "font-display"} tracking-[0.2em] uppercase text-xs mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100`}
                          >
                            View Full Image
                          </div>
                          <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center backdrop-blur-md scale-0 group-hover:scale-100 transition-transform duration-500">
                            <Search size={16} className="text-white" />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full Image Viewer */}
        <AnimatePresence>
          {selectedFullImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedFullImage(null);
                setIsZoomed(false);
              }}
              className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 md:p-12"
            >
              {/* Close Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFullImage(null);
                  setIsZoomed(false);
                }}
                className="absolute top-8 right-8 text-white/60 hover:text-white transition-colors p-4 rounded-full bg-white/5 backdrop-blur-md z-[210]"
              >
                <X size={32} />
              </button>

              {/* Navigation Arrows */}
              {selectedProject && selectedProject.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const currentIndex =
                        selectedProject.images.indexOf(selectedFullImage);
                      const nextIndex =
                        (currentIndex - 1 + selectedProject.images.length) %
                        selectedProject.images.length;
                      setSelectedFullImage(selectedProject.images[nextIndex]);
                      setIsZoomed(false);
                    }}
                    className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-all p-3 md:p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md z-[210] group"
                  >
                    <ChevronLeft
                      size={40}
                      className="group-hover:-translate-x-1 transition-transform"
                    />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const currentIndex =
                        selectedProject.images.indexOf(selectedFullImage);
                      const nextIndex =
                        (currentIndex + 1) % selectedProject.images.length;
                      setSelectedFullImage(selectedProject.images[nextIndex]);
                      setIsZoomed(false);
                    }}
                    className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-all p-3 md:p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md z-[210] group"
                  >
                    <ChevronRight
                      size={40}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </button>
                </>
              )}

              <AnimatePresence>
                {showModalSpinner && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-[190]"
                  >
                    <div className="relative flex justify-center items-center">
                      {/* Faded Background Logo */}
                      <img
                        src={displayLogoUrl}
                        alt="AS Logo Placeholder"
                        className={`h-16 w-auto object-contain select-none opacity-20 ${
                          isDark ? "invert" : ""
                        }`}
                        referrerPolicy="no-referrer"
                      />

                      {/* Colored foreground logo advancing from bottom to top via clipPath. */}
                      <motion.div
                        className="absolute inset-0 z-10 flex items-center justify-center"
                        animate={{
                          clipPath: modalForceFill
                            ? "inset(0% 0 0 0)"
                            : ["inset(100% 0 0 0)", "inset(0% 0 0 0)"],
                        }}
                        transition={{
                          duration: modalForceFill ? 0.3 : 1.2,
                          ease: "easeInOut",
                          repeat: modalForceFill ? 0 : Infinity,
                        }}
                      >
                        <img
                          src={displayLogoUrl}
                          alt="AS Logo Loading"
                          className="h-16 w-auto object-contain select-none"
                          style={{
                            filter: isDark
                              ? "invert(12%) sepia(85%) saturate(3088%) hue-rotate(320deg) brightness(97%) contrast(106%)"
                              : "invert(36%) sepia(50%) saturate(2331%) hue-rotate(314deg) brightness(94%) contrast(87%)",
                          }}
                          referrerPolicy="no-referrer"
                        />
                      </motion.div>
                    </div>
                    <p className="mt-4 text-[9px] font-sans tracking-[0.4em] uppercase text-white/50">
                      Loading
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.img
                key={selectedFullImage}
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{
                  scale: isZoomed ? 2.5 : 1,
                  opacity: isModalImgLoaded ? 1 : 0,
                  ...(isZoomed ? {} : { x: 0, y: 0 }),
                }}
                exit={{ scale: 0.98, opacity: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
                style={{ transformOrigin: `${zoomOrigin.x} ${zoomOrigin.y}` }}
                src={selectedFullImage}
                alt="Full Dimension"
                className={`max-w-full max-h-full object-contain shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] rounded-sm ${isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                drag={isZoomed}
                dragConstraints={
                  isZoomed
                    ? {
                        left: -windowWidth * 0.45,
                        right: windowWidth * 0.45,
                        top: isMobile ? -windowWidth * 0.7 : -windowWidth * 0.4,
                        bottom: isMobile
                          ? windowWidth * 0.7
                          : windowWidth * 0.4,
                      }
                    : { left: 0, right: 0, top: 0, bottom: 0 }
                }
                dragElastic={0.15}
                onDragStart={() => {
                  isDragging.current = true;
                }}
                onDragEnd={(event, info) => {
                  setTimeout(() => {
                    isDragging.current = false;
                  }, 100);

                  if (isZoomed) {
                    const thresholdX = isMobile ? windowWidth * 0.35 : 150;
                    const thresholdY = isMobile ? windowWidth * 0.5 : 150;
                    if (
                      Math.abs(info.offset.x) > thresholdX ||
                      Math.abs(info.offset.y) > thresholdY
                    ) {
                      setIsZoomed(false);
                    }
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isDragging.current) {
                    return;
                  }
                  if (!isZoomed) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    setZoomOrigin({ x: `${x}%`, y: `${y}%` });
                  }
                  setIsZoomed(!isZoomed);
                }}
                referrerPolicy="no-referrer"
              />

              <div
                className={`absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 ${isSerif ? "font-serif italic" : "font-display"} tracking-[0.3em] uppercase text-[10px] hidden md:block`}
              >
                {selectedProject
                  ? `${selectedProject.images.indexOf(selectedFullImage) + 1} / ${selectedProject.images.length}`
                  : "Click background to close"}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer-less end of main */}
      </main>
    </div>
  );
}

function QuoteSection({
  text,
  isDark,
  isSerif,
  bgVideo,
  maxWidthClass = "md:max-w-xl",
}: {
  text: string;
  isDark: boolean;
  isSerif: boolean;
  bgVideo?: string;
  maxWidthClass?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasPlayed = useRef(false);
  const [quoteVideoLoaded, setQuoteVideoLoaded] = useState(false);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);

  const showVideo = !!bgVideo;

  return (
    <div className="py-12 md:py-32 px-6 text-center md:text-left relative overflow-hidden flex flex-col md:flex-row md:items-center justify-end md:justify-start min-h-[60vh] md:min-h-[70vh] pb-2 md:pb-32">
      {showVideo && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          onViewportEnter={() => {
            setHasEnteredViewport(true);
            if (videoRef.current && !hasPlayed.current) {
              videoRef.current.currentTime = 0;
              videoRef.current.play().catch((err) => {
                console.warn("Quote video play failed (Power Saver):", err);
                setQuoteVideoLoaded(true); // force display natively
              });
              hasPlayed.current = true;
            }
          }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute right-[-10%] md:right-0 top-0 bottom-0 w-[120%] md:w-[75%] z-0 pointer-events-none flex items-start justify-end overflow-hidden [mask-image:radial-gradient(ellipse_at_50%_40%,black_45%,transparent_80%)] md:[mask-image:radial-gradient(ellipse_at_70%_40%,black_45%,transparent_80%)]"
        >
          <video
            ref={videoRef}
            src={bgVideo}
            muted={true}
            playsInline={true}
            webkit-playsinline="true"
            preload="auto"
            onCanPlayThrough={() => setQuoteVideoLoaded(true)}
            className={`w-full h-[110%] block object-cover object-top translate-x-0 md:translate-x-[5%] -translate-y-[2%] transform-gpu will-change-[transform,opacity] transition-opacity duration-1000 ease-out ${quoteVideoLoaded ? "opacity-100" : "opacity-0"} ${isDark ? "bg-black invert hue-rotate-[180deg] saturate-[1.3]" : ""}`}
            style={{ mixBlendMode: isDark ? "screen" : "multiply" }}
          />
          {/* Balanced fades for both top and bottom integration */}
          <div
            className={`absolute top-0 inset-x-0 h-10 md:h-12 bg-gradient-to-b ${isDark ? "from-black via-black/40" : "from-white via-white/40"} to-transparent z-[5]`}
          />
          <div
            className={`absolute bottom-0 inset-x-0 h-10 md:h-12 bg-gradient-to-t ${isDark ? "from-black via-black/40" : "from-white via-white/40"} to-transparent z-[5]`}
          />
        </motion.div>
      )}
      <motion.div
        className={`relative z-10 w-full max-w-none ${maxWidthClass} mx-auto md:mx-0 px-0 mt-auto pt-[45vh] md:pt-0 md:mt-0 md:pl-12 lg:pl-24`}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <div className="relative inline-block px-0 py-6 w-full">
          {/* Subtle backdrop for text legibility */}
          <div
            className={`absolute inset-0 ${isDark ? "bg-black/50 md:bg-black/0" : "bg-white/70 md:bg-white/0"} blur-2xl rounded-full z-[-1]`}
          />

          <p
            className={`text-base md:text-2xl lg:text-3xl ${isSerif ? "font-serif italic" : "font-display font-extralight italic"} mb-8 mx-auto md:mx-0 md:mb-10 ${isDark ? "text-white" : "text-black"} leading-relaxed tracking-wide px-2 md:px-0`}
            style={{
              textShadow: isDark
                ? "0 0 30px rgba(0,0,0,1), 0 0 15px rgba(0,0,0,0.8)"
                : "0 0 35px rgba(255,255,255,1), 0 0 20px rgba(255,255,255,1), 0 0 10px rgba(255,255,255,0.9)",
            }}
          >
            " {text}
            {'\u00A0"'}
          </p>
          <div className="flex items-center justify-center md:justify-start gap-6 opacity-95">
            <div
              className={`h-[1px] w-12 ${isDark ? "bg-white/40" : "bg-black/40"} block md:hidden`}
            />
            <p
              className={`${isDark ? "text-white" : "text-black"} ${isSerif ? "font-serif italic" : "font-display"} tracking-[0.3em] uppercase text-[10px] md:text-xs font-medium tracking-widest`}
            >
              — Adrian Soto
            </p>
            <div
              className={`h-[1px] w-12 ${isDark ? "bg-white/40" : "bg-black/40"} hidden md:block`}
            />
            <div
              className={`h-[1px] w-12 ${isDark ? "bg-white/40" : "bg-black/40"} block md:hidden`}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ContactLink({
  icon,
  label,
  value,
  href,
  isDark,
  isSerif,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  isDark: boolean;
  isSerif?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex flex-row items-center gap-6 p-4 rounded-2xl transition-all w-full ${
        isDark ? "hover:bg-white/5" : "hover:bg-black/5"
      }`}
    >
      <div
        className={`${isDark ? "text-[#e6007e] bg-[#e6007e]/10" : "text-pink-accent bg-pink-accent/10"} p-3 rounded-full`}
      >
        {icon}
      </div>
      <div className="text-left">
        <p
          className={`text-[10px] tracking-[0.3em] uppercase mb-1 ${isDark ? "text-white/40" : "text-black/40"}`}
        >
          {label}
        </p>
        <p
          className={`${isSerif ? "font-serif italic" : "font-display"} tracking-wider uppercase text-sm`}
        >
          {value}
        </p>
      </div>
    </a>
  );
}

function SocialIcon({
  icon,
  href,
  isDark,
}: {
  icon: React.ReactNode;
  href: string;
  isDark: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`p-4 rounded-full transition-all border ${
        isDark
          ? "border-white/10 hover:bg-white/10 text-white hover:text-[#e6007e] hover:border-[#e6007e]"
          : "border-black/10 hover:bg-black/5 text-black hover:text-pink-accent hover:border-pink-accent"
      }`}
    >
      {icon}
    </a>
  );
}

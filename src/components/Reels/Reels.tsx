import { useState, useRef, useEffect, useCallback } from "react";
import {
  motion,
  useMotionValue,
  animate,
  AnimatePresence,
} from "framer-motion";
import { Play, ChevronLeft, ChevronRight, X, Film, User, Calendar } from "lucide-react";
import { useProjects } from "../../context/ProjectContext";
import type { ProjectData } from "../../context/ProjectContext";
import { useLanguage } from "../../i18n/LanguageContext";
import "./Reels.css";

/** Extract YouTube video ID from various URL formats */
function getYoutubeId(url: string): string | null {
  const regExp =
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?/\s]{11})/i;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

export default function Reels() {
  const { projects } = useProjects();
  const { t } = useLanguage();

  // Filter only projects with youtube URLs
  const videoProjects = projects.filter(
    (p) => p.youtubeUrl && getYoutubeId(p.youtubeUrl)
  );

  const N = videoProjects.length;
  const isLoopable = N > 1;
  const PAD = isLoopable ? 2 : 0;

  // Clone items on boundaries for seamless looping
  const paddedProjects = isLoopable
    ? [
        ...videoProjects.slice(-PAD),
        ...videoProjects,
        ...videoProjects.slice(0, PAD),
      ]
    : videoProjects;

  const [activeIndex, setActiveIndex] = useState(0);
  const [centerRenderIndex, setCenterRenderIndex] = useState(PAD);
  const [playingProject, setPlayingProject] = useState<ProjectData | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartTime = useRef(0);

  const x = useMotionValue(0);

  // Calculate card width + gap dynamically
  const getCardMetrics = useCallback(() => {
    if (!trackRef.current || !containerRef.current) {
      return { cardWidth: 720, gap: 20, containerWidth: window.innerWidth };
    }
    const cards = trackRef.current.querySelectorAll(".reels-card");
    if (cards.length === 0) {
      return { cardWidth: 720, gap: 20, containerWidth: window.innerWidth };
    }
    const firstCard = cards[0] as HTMLElement;
    const cardWidth = firstCard.offsetWidth;
    // Read actual gap from CSS so mobile/desktop stay in sync
    const computedGap = parseFloat(getComputedStyle(trackRef.current).gap) || 20;
    const containerWidth = containerRef.current.offsetWidth;
    return { cardWidth, gap: computedGap, containerWidth };
  }, []);

  // Snap to a specific index with middle-alignment offset
  const snapTo = useCallback(
    (index: number, isInstant = false) => {
      if (N === 0) return;
      const { cardWidth, gap, containerWidth } = getCardMetrics();
      const centerOffset = containerWidth / 2 - cardWidth / 2;

      // index is relative to the original array (0 to N-1) but can exceed it during transition
      const renderIndex = index + PAD;
      const target = centerOffset - renderIndex * (cardWidth + gap);

      // Instantly update activeIndex to the wrapped index for immediate UI response
      const nextActiveIndex = (index + N) % N;
      setActiveIndex(nextActiveIndex);
      setCenterRenderIndex(renderIndex);

      if (isInstant) {
        x.set(target);
      } else {
        animate(x, target, {
          type: "spring",
          stiffness: 320,
          damping: 34,
          mass: 0.8,
        }).then(() => {
          // If we animated to a cloned boundary card, instantly jump back to original counterpart
          if (index < 0 || index >= N) {
            const originalRenderIndex = nextActiveIndex + PAD;
            x.set(centerOffset - originalRenderIndex * (cardWidth + gap));
            setCenterRenderIndex(originalRenderIndex);
          }
        });
      }
    },
    [N, PAD, getCardMetrics, x]
  );

  // Initialize position to show index 0 (centered)
  useEffect(() => {
    if (N > 0) {
      const timer = setTimeout(() => snapTo(0, true), 100);
      return () => clearTimeout(timer);
    }
  }, [N, snapTo]);

  // Handle window resize to keep centered card aligned
  useEffect(() => {
    const handleResize = () => {
      snapTo(activeIndex, true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeIndex, snapTo]);

  // Handle drag end — snap to nearest
  const handleDragEnd = useCallback(() => {
    if (N === 0) return;
    const { cardWidth, gap, containerWidth } = getCardMetrics();
    const currentX = x.get();
    const centerOffset = containerWidth / 2 - cardWidth / 2;
    const rawRenderIndex = Math.round(-(currentX - centerOffset) / (cardWidth + gap));
    
    // Convert back to base index
    const targetIndex = rawRenderIndex - PAD;
    snapTo(targetIndex);
  }, [N, PAD, getCardMetrics, snapTo, x]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (playingProject) {
        if (e.key === "Escape") setPlayingProject(null);
        return;
      }
      if (e.key === "ArrowRight") snapTo(activeIndex + 1);
      if (e.key === "ArrowLeft") snapTo(activeIndex - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, snapTo, playingProject]);

  // Pointer events for drag (works on both touch and mouse)
  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    dragStartTime.current = Date.now();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const { cardWidth, gap, containerWidth } = getCardMetrics();
    const centerOffset = containerWidth / 2 - cardWidth / 2;
    const baseX = centerOffset - centerRenderIndex * (cardWidth + gap);
    const delta = e.clientX - dragStartX.current;
    x.set(baseX + delta);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;

    const delta = e.clientX - dragStartX.current;
    const deltaTime = Date.now() - dragStartTime.current;
    const { cardWidth, gap, containerWidth } = getCardMetrics();

    const velocity = delta / (deltaTime || 1); // pixels per ms
    const isFlick = Math.abs(velocity) > 0.35; // velocity threshold
    const isFarEnough = Math.abs(delta) > cardWidth * 0.2; // distance threshold

    if (isFlick || isFarEnough) {
      const baseIndex = centerRenderIndex - PAD;
      // swipe direction: delta < 0 is swipe left (next), delta > 0 is swipe right (prev)
      if (delta < 0) {
        snapTo(baseIndex + 1);
      } else {
        snapTo(baseIndex - 1);
      }
    } else {
      // Snap to closest card based on current position
      const currentX = x.get();
      const centerOffset = containerWidth / 2 - cardWidth / 2;
      const rawRenderIndex = Math.round(-(currentX - centerOffset) / (cardWidth + gap));
      snapTo(rawRenderIndex - PAD);
    }
  };

  if (N === 0) {
    return (
      <section className="reels-section" id="reels">
        <div className="reels-empty">
          <div className="reels-empty-icon">
            <Film />
          </div>
          <span className="reels-empty-text">{t("reels.empty")}</span>
        </div>
      </section>
    );
  }

  return (
    <section className="reels-section" id="reels">
      {/* Ambient Particles */}
      <div className="reels-particles">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="reels-particle" />
        ))}
      </div>

      {/* Header */}
      <motion.div
        className="reels-header"
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 className="reels-title">
          {t("reels.title1")} <span className="reels-title-highlight">{t("reels.title2")}</span>
        </h2>
        <p className="reels-subtitle">{t("reels.subtitle")}</p>
        <motion.div
          className="reels-divider"
          initial={{ width: 0 }}
          animate={{ width: 80 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>

      {/* Counter */}
      <div className="reels-counter">
        <motion.span
          className="reels-counter-current"
          key={activeIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {String(activeIndex + 1).padStart(2, "0")}
        </motion.span>
        {" / "}
        {String(N).padStart(2, "0")}
      </div>

      {/* Carousel */}
      <div
        className="reels-carousel-wrapper"
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          if (isDragging.current) {
            isDragging.current = false;
            handleDragEnd();
          }
        }}
        style={{ touchAction: "pan-y" }}
      >
        <motion.div className="reels-carousel-track" ref={trackRef} style={{ x }}>
          {paddedProjects.map((project, index) => {
            const ytId = getYoutubeId(project.youtubeUrl!);
            const ytThumb = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
            const thumbUrl = project.thumbnail || project.image || ytThumb;
            
            // Check if this rendered card is currently active (centered)
            const itemIndex = isLoopable ? (index - PAD + N) % N : index;
            const isActive = itemIndex === activeIndex;

            return (
              <motion.div
                key={`${project.id}-${index}`}
                className={`reels-card ${isActive ? "active" : ""}`}
                animate={{
                  scale: isActive ? 1 : 0.86,
                  rotateY: isActive ? 0 : (index < centerRenderIndex ? 8 : -8),
                  z: isActive ? 50 : 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 30,
                  mass: 0.9,
                }}
                style={{ transformPerspective: 1200 }}
              >
                {/* Thumbnail */}
                <img
                  className="reels-card-media"
                  src={thumbUrl}
                  alt={project.name}
                  draggable={false}
                  onError={(e) => {
                    // Fallback to hqdefault
                    (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
                  }}
                />

                {/* Bottom gradient overlay */}
                <div className="reels-card-gradient" />

                {/* Top badge */}
                <div className="reels-card-badge">
                  <span className="reels-badge-dot" />
                  VIDEO
                </div>

                {/* Category badge */}
                {project.category && (
                  <div className="reels-card-category">
                    {project.category.split(",")[0].trim()}
                  </div>
                )}

                {/* Play button */}
                <div className="reels-play-btn" onClick={() => isActive && setPlayingProject(project)}>
                  <div className="reels-play-icon">
                    <Play fill="#fff" />
                  </div>
                </div>

                {/* Info */}
                <div className="reels-card-info">
                  <h3 className="reels-card-title">{project.name}</h3>
                  <p className="reels-card-desc">{project.desc}</p>
                  <div className="reels-card-meta">
                    {project.developedBy && project.developedBy.length > 0 && (
                      <span className="reels-card-meta-item">
                        <User />
                        {project.developedBy[0].split("(")[0].trim()}
                      </span>
                    )}
                    {project.category && (
                      <span className="reels-card-meta-item">
                        <Calendar />
                        {project.category.split(",")[0].trim()}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Arrow Buttons */}
      <motion.button
        className="reels-arrow left"
        onClick={() => snapTo(activeIndex - 1)}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 0.6, x: 0 }}
        whileHover={{ opacity: 1, scale: 1.1, x: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        <ChevronLeft />
      </motion.button>
      <motion.button
        className="reels-arrow right"
        onClick={() => snapTo(activeIndex + 1)}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 0.6, x: 0 }}
        whileHover={{ opacity: 1, scale: 1.1, x: 2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        <ChevronRight />
      </motion.button>

      {/* Pagination Dots */}
      <div className="reels-pagination">
        {videoProjects.map((_, i) => (
          <button
            key={i}
            className={`reels-dot ${i === activeIndex ? "active" : ""}`}
            onClick={() => snapTo(i)}
          />
        ))}
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {playingProject && (
          <motion.div
            className="reels-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setPlayingProject(null)}
          >
            <motion.div
              className="reels-modal-content"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <iframe
                src={`https://www.youtube.com/embed/${getYoutubeId(
                  playingProject.youtubeUrl!
                )}?autoplay=1&rel=0&modestbranding=1`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                title={playingProject.name}
              />
              <button
                className="reels-modal-close"
                onClick={() => setPlayingProject(null)}
              >
                <X />
              </button>
            </motion.div>
            <div className="reels-modal-title">{playingProject.name}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

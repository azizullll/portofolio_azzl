import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ProjectData } from "../../context/ProjectContext";
import { useLanguage } from "../../i18n/LanguageContext";
import "./ProjectModal.css";
import Plyr from "plyr";
import "plyr/dist/plyr.css";

interface ProjectModalProps {
  project: ProjectData | null;
  onClose: () => void;
}

function PlyrPlayer({ youtubeId }: { youtubeId: string }) {
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playerRef.current) return;
    const player = new Plyr(playerRef.current, {
      youtube: { noCookie: true, rel: 0, showinfo: 0, iv_load_policy: 3, modestbranding: 1 }
    });

    player.on('pause', () => {
      playerRef.current?.closest('.modal-youtube-container')?.classList.add('paused');
    });
    
    player.on('play', () => {
      playerRef.current?.closest('.modal-youtube-container')?.classList.remove('paused');
    });

    return () => {
      player.destroy();
    };
  }, [youtubeId]);

  return (
    <div 
      ref={playerRef} 
      data-plyr-provider="youtube" 
      data-plyr-embed-id={youtubeId}
      data-poster={`https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`}
    ></div>
  );
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { t } = useLanguage();
  // Lock body scroll when modal is open
  useEffect(() => {
    if (project) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [project]);

  const images = project?.image ? project.image.split(',') : [];
  const hasImages = images.length > 0 && images[0] !== "";
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const getYoutubeId = (url: string) => {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i;
    const match = url.match(regExp);
    return match ? match[1] : null;
  };
  const youtubeId = project?.youtubeUrl ? getYoutubeId(project.youtubeUrl) : null;

  // Close on Escape and handle arrows
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFullScreen) {
          setIsFullScreen(false);
        } else {
          onClose();
        }
      }
      if (e.key === "ArrowRight" && images.length > 1) {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, isFullScreen, images.length]);

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [project]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-content"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 30 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button className="modal-close" onClick={onClose}>
              ✕
            </button>

            {/* Category & Title */}
            {project.category && (
              <div className="modal-category-list">
                {project.category.split(',').map((cat, i) => (
                  <span key={i} className="modal-category-badge">{cat.trim()}</span>
                ))}
              </div>
            )}
            <h2 className="modal-title">{project.name}</h2>
            <p className="modal-subtitle">{project.desc}</p>

            {/* Product Links (Moved to Top) */}
            {project.links && project.links.length > 0 && (
              <div className="modal-links-top">
                {project.links.map((link, i) => (
                  <a
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="modal-link-btn"
                  >
                    <i className="fas fa-globe" style={{ marginRight: "8px" }} />
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            {/* YouTube Video */}
            {youtubeId && (
              <div className="modal-youtube-container">
                <PlyrPlayer youtubeId={youtubeId} />
              </div>
            )}

            {/* Images */}
            {hasImages && (
              <div className="modal-slider">
                <div className="modal-slider-container">
                  <img 
                    src={images[currentImageIndex]} 
                    alt={`${project.name} ${currentImageIndex + 1}`} 
                    className="modal-image"
                    onClick={() => setIsFullScreen(true)}
                    style={{ cursor: "zoom-in" }}
                  />
                  
                  {images.length > 1 && (
                    <>
                      <button className="slider-btn prev" onClick={handlePrev}>
                        <i className="fas fa-chevron-left" />
                      </button>
                      <button className="slider-btn next" onClick={handleNext}>
                        <i className="fas fa-chevron-right" />
                      </button>
                      <div className="slider-dots">
                        {images.map((_, idx) => (
                          <button
                            key={idx}
                            className={`slider-dot ${idx === currentImageIndex ? "active" : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentImageIndex(idx);
                            }}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Description */}
            {project.description && (
              <div className="modal-section">
                <h3>{t("modal.description")}</h3>
                <p>{project.description}</p>
              </div>
            )}

            {/* Main Features */}
            {project.features && project.features.length > 0 && (
              <div className="modal-section">
                <h3>{t("modal.features")}</h3>
                <ol className="modal-list">
                  {project.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Developed By */}
            {project.developedBy && project.developedBy.length > 0 && (
              <div className="modal-section">
                <h3>{t("modal.developedBy")}</h3>
                <ol className="modal-list">
                  {project.developedBy.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Partners */}
            {project.partners && project.partners.length > 0 && (
              <div className="modal-section">
                <h3>{t("modal.partners")}</h3>
                <div className="modal-partners">
                  {project.partners.map((partner, i) => (
                    <div key={i} className="modal-partner-card">
                      {partner.logo && <img src={partner.logo} alt={partner.name} className="modal-partner-logo" />}
                      <span className="modal-partner-name">{partner.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}



            {/* Close button bottom */}
            <div className="modal-footer">
              <button className="modal-btn" onClick={onClose}>
                {t("modal.close")}
              </button>
            </div>
          </motion.div>

          {/* Full Screen Image Viewer */}
          <AnimatePresence>
            {isFullScreen && (
              <motion.div
                className="fullscreen-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFullScreen(false);
                }}
              >
                <button className="fullscreen-close" onClick={() => setIsFullScreen(false)}>
                  ✕
                </button>
                
                <img
                  src={images[currentImageIndex]}
                  alt={`${project.name} Fullscreen`}
                  className="fullscreen-image"
                  onClick={(e) => e.stopPropagation()}
                />

                {images.length > 1 && (
                  <>
                    <button 
                      className="slider-btn prev fullscreen" 
                      onClick={(e) => { e.stopPropagation(); handlePrev(e); }}
                    >
                      <i className="fas fa-chevron-left" />
                    </button>
                    <button 
                      className="slider-btn next fullscreen" 
                      onClick={(e) => { e.stopPropagation(); handleNext(e); }}
                    >
                      <i className="fas fa-chevron-right" />
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

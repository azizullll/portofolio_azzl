import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import HomeIntro from "./components/HomeIntro/HomeIntro";
import Tools from "./components/Tools/Tools";
import Education from "./components/Education/Education";
import Projects from "./components/Projects/Projects";
import Contact from "./components/Contact/Contact";
import Reels from "./components/Reels/Reels";
import { ProjectProvider } from "./context/ProjectContext";
import { AchievementProvider } from "./context/AchievementContext";
import AdminPanel from "./components/Admin/Admin";
import { LanguageProvider, useLanguage } from "./i18n/LanguageContext";
import LanguageToggle from "./components/LanguageToggle/LanguageToggle";

/* ── SVG Dot Pattern Background ── */
function DotPattern({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="100%"
      height="100%"
      fill="none"
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <pattern
          id="dot-pattern-refined"
          width="45"
          height="45"
          patternUnits="userSpaceOnUse"
          x="0"
          y="0"
        >
          <circle cx="2" cy="2" r="0.8" fill="var(--color-brand)" fillOpacity="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dot-pattern-refined)" />
    </svg>
  );
}

/* ── Section Transition Overlay ── */
function SectionTransition({ sectionName }: { sectionName: string }) {
  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: "0%" }}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      className="section-transition-overlay"
    >
      <div className="transition-bg-glow" />
      <motion.h2
        variants={{
          hidden: { opacity: 0, letterSpacing: "1.5em", y: 10 },
          show: { opacity: 1, letterSpacing: "0.2em", y: 0, transition: { delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
        }}
        initial="hidden"
        animate="show"
        className="section-transition-name"
      >
        {sectionName}
      </motion.h2>
    </motion.div>
  );
}

/* ── Sections Config ── */
const SECTIONS = [
  { id: "home", nameKey: "sec.home" },
  { id: "tools", nameKey: "sec.tools" },
  { id: "edu", nameKey: "sec.education" },
  { id: "projects", nameKey: "sec.projects" },
  { id: "reels", nameKey: "sec.reels" },
  { id: "contact", nameKey: "sec.contact" },
] as const;



/* ── Letter animation variants for intro ── */
const letterVariants = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.6, ease: [0.215, 0.61, 0.355, 1] as [number, number, number, number] },
  }),
  exit: (i: number) => ({
    opacity: 0,
    y: -20,
    transition: { delay: i * 0.02, duration: 0.4, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] },
  }),
};



function AppInner() {
  const { t } = useLanguage();
  const [phase, setPhase] = useState<"loading" | "hero" | "main">("loading");
  const [currentSection, setCurrentSection] = useState<number | "locked">(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [slideDirection, setSlideDirection] = useState(1);
  const [showAdmin, setShowAdmin] = useState(false);
  const transitionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Telegram Notification logic
  useEffect(() => {
    if (sessionStorage.getItem('has_visited')) return;
    
    const sendTelegramNotification = async () => {
      const token = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
      const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;
      
      if (!token || !chatId) return;

      try {
        const ua = navigator.userAgent;
        const deviceType = /Mobile|Android|iP(hone|od)/i.test(ua) ? '📱 Mobile' : '💻 Desktop';
        
        let os = "Unknown OS";
        if (ua.indexOf("Win") !== -1) os = "Windows";
        if (ua.indexOf("Mac") !== -1) os = "MacOS";
        if (ua.indexOf("Linux") !== -1) os = "Linux";
        if (/Android/.test(ua)) os = "Android";
        if (/iPhone|iPad|iPod/.test(ua)) os = "iOS";

        let browser = "Unknown Browser";
        if (ua.indexOf("Edg") !== -1) browser = "Edge";
        else if (ua.indexOf("Chrome") !== -1) browser = "Chrome";
        else if (ua.indexOf("Firefox") !== -1) browser = "Firefox";
        else if (ua.indexOf("Safari") !== -1) browser = "Safari";
        else if (ua.indexOf("Opera") !== -1 || ua.indexOf("OPR") !== -1) browser = "Opera";

        let deviceModel = "Merek Disembunyikan";
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const nav = navigator as any;
        if (nav.userAgentData && nav.userAgentData.getHighEntropyValues) {
          try {
            const values = await nav.userAgentData.getHighEntropyValues(['model']);
            if (values.model) deviceModel = values.model;
          } catch (e) { /* ignore */ }
        }

        if (deviceModel === "Merek Disembunyikan" || !deviceModel) {
          if (/iPhone/.test(ua)) deviceModel = "Apple iPhone";
          else if (/iPad/.test(ua)) deviceModel = "Apple iPad";
          else if (/Macintosh/.test(ua)) deviceModel = "Apple Mac";
          else if (/Windows/.test(ua)) deviceModel = "PC / Laptop Windows";
          else {
            const androidMatch = ua.match(/Android\s+[0-9\.]+;\s+([^;)]+)/);
            if (androidMatch && androidMatch[1]) {
              deviceModel = androidMatch[1].split('Build/')[0].trim();
            }
          }
        }

        const time = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
        
        const message = `🚀 *Pengunjung Baru di Portofolio!*\n\n🕒 *Waktu:* ${time} WIB\n🖥 *Perangkat:* ${deviceType}\n📱 *Model:* ${deviceModel}\n⚙️ *OS:* ${os}\n🌐 *Browser:* ${browser}`;

        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'Markdown',
          }),
        });

        sessionStorage.setItem('has_visited', 'true');
      } catch (error) {
        console.error("Failed to send notification:", error);
      }
    };

    sendTelegramNotification();
  }, []);

  // Intro animation phases: loading(3s) -> hero(3s) -> main
  useEffect(() => {
    const t1 = setTimeout(() => setPhase("hero"), 3000);
    const t2 = setTimeout(() => setPhase("main"), 6000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Navigate to section
  const navigateToSection = useCallback((index: number | "locked") => {
    if (index === currentSection || isTransitioning || index === "locked") return;
    
    setSlideDirection((index as number) > (currentSection as number) ? 1 : -1);
    setIsTransitioning(true);
    setCurrentSection(index);
    
    if (transitionTimeout.current) clearTimeout(transitionTimeout.current);
    transitionTimeout.current = setTimeout(() => setIsTransitioning(false), 800);
  }, [currentSection, isTransitioning]);

  return (
    <ProjectProvider>
      <AchievementProvider>
        <div className="app-root">
          {/* Fixed dot pattern background */}
          <div className="dot-pattern-container">
            <DotPattern className="dot-pattern-svg" />
          </div>

          {/* Bottom Navbar */}
          <AnimatePresence>
            {phase === "main" && (
              <Navbar
                currentSection={currentSection as number}
                onNavigate={navigateToSection}
              />
            )}
          </AnimatePresence>

          {/* Language toggle — top right */}
          <AnimatePresence>
            {phase === "main" && <LanguageToggle />}
          </AnimatePresence>

          {/* Intro Loader */}
          <AnimatePresence mode="sync">
            {(phase === "loading" || phase === "hero") && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ y: "-100%", transition: { duration: 1.2, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] } }}
                style={{
                  background: "linear-gradient(-45deg, var(--color-brand), #141516, #000000, var(--color-brand))",
                  backgroundSize: "cover",
                }}
                className="intro-loader"
              >
                <AnimatePresence mode="wait">
                  {phase === "loading" ? (
                    <motion.div className="intro-letters" key="welcome">
                      {t("intro.welcome").split("").map((char, i) => (
                        <motion.span
                          key={i}
                          custom={i}
                          variants={letterVariants}
                          initial="hidden"
                          animate="show"
                          exit="exit"
                          className="intro-letter"
                        >
                          {char === " " ? "\u00A0" : char}
                        </motion.span>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div className="intro-letters intro-letters-sm" key="portfolio-title">
                      {t("intro.toPortfolio").split("").map((char, i) => (
                        <motion.span
                          key={i}
                          custom={i}
                          variants={letterVariants}
                          initial="hidden"
                          animate="show"
                          exit="exit"
                          className="intro-letter"
                        >
                          {char === " " ? "\u00A0" : char}
                        </motion.span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Section Transition Overlay */}
          <AnimatePresence>
            {isTransitioning && currentSection !== "locked" && (
              <SectionTransition sectionName={t(SECTIONS[currentSection as number]?.nameKey ?? "sec.home")} key={currentSection as number} />
            )}
          </AnimatePresence>

          {/* Main Content - Section Switching */}
          {phase === "main" && (
            <div className="main-content">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSection}
                  initial={{ opacity: 0, y: slideDirection * 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: slideDirection * -50 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="active-section-wrapper"
                >
                  <div className="active-section-container custom-scrollbar">
                    {currentSection === 0 && (
                      <div className="home-page">
                        <Hero onSecretAccess={() => setShowAdmin(true)} />
                        <HomeIntro onContact={() => navigateToSection(5)} />
                      </div>
                    )}
                    {currentSection === 1 && <Tools />}
                    {currentSection === 2 && <Education />}
                    {currentSection === 3 && <Projects />}
                    {currentSection === 4 && <Reels />}
                    {currentSection === 5 && <Contact />}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Admin Panel — opened by clicking the ID card 5 times */}
          {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
        </div>
      </AchievementProvider>
    </ProjectProvider>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
}

export default App;

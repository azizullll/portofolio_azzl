import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, 
  Wrench, 
  GraduationCap, 
  Layers, 
  Film,
  Mail, 
  Lock,
  FileText
} from "lucide-react";
import "./Navbar.css";
import { useAchievements } from "../../context/AchievementContext";
import { useLanguage } from "../../i18n/LanguageContext";

interface NavbarProps {
  currentSection: number | "locked";
  onNavigate: (index: number | "locked") => void;
}

export default function Navbar({ currentSection, onNavigate }: NavbarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { t } = useLanguage();

  const { achievements } = useAchievements();
  const existingHero = achievements.find(a => {
    try { return JSON.parse(a.text).type === "hero_profile"; } catch { return false; }
  });
  const parsedHero = existingHero ? JSON.parse(existingHero.text) : {};
  const cvUrl = parsedHero.cvUrl || null;

  const NAV_ITEMS = [
    { name: t("nav.home"), icon: Home, id: "home", index: 0 },
    { name: t("nav.tools"), icon: Wrench, id: "tools", index: 1 },
    { name: t("nav.education"), icon: GraduationCap, id: "edu", index: 2 },
    { name: t("nav.projects"), icon: Layers, id: "projects", index: 3 },
    { name: t("nav.reels"), icon: Film, id: "reels", index: 4 },
    { name: t("nav.contact"), icon: Mail, id: "contact", index: 5 },
    { name: cvUrl ? t("nav.cv") : t("nav.cvLocked"), icon: cvUrl ? FileText : Lock, id: "cv", index: cvUrl ? "cv" : "locked" },
  ];

  const handleNav = (index: number | string) => {
    if (typeof index === "number") {
      onNavigate(index);
      setHoveredId(null);
    } else if (index === "cv" && cvUrl) {
      window.open(cvUrl, "_blank");
      setHoveredId(null);
    }
  };

  return (
    <div className="bottom-nav-container">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bottom-nav-pill"
      >
        {NAV_ITEMS.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentSection === item.index;
          const isLocked = item.index === "locked";

          return (
            <div key={item.id} className="nav-item-wrapper">
              {/* Tooltip */}
              <AnimatePresence>
                {hoveredId === item.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.8, x: "-50%" }}
                    animate={{ opacity: 1, y: -45, scale: 1, x: "-50%" }}
                    exit={{ opacity: 0, y: 10, scale: 0.8, x: "-50%" }}
                    className={`nav-tooltip ${isLocked ? "bg-gray-700" : "bg-brand"}`}
                  >
                    {item.name}
                    <div className={`nav-tooltip-arrow ${isLocked ? "bg-gray-700" : "bg-brand"}`} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Button */}
              <button
                onClick={() => handleNav(item.index)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`nav-button group ${
                  isLocked ? "cursor-not-allowed locked-text" : "cursor-pointer"
                } ${isActive ? "active-text" : isLocked ? "" : "inactive-text"}`}
              >
                <IconComponent className="nav-icon relative z-10" size={20} strokeWidth={2.2} />
                {isActive && (
                  <motion.div
                    layoutId="active-pill"
                    className="nav-active-bg"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

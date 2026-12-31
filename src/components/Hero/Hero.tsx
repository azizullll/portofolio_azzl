import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useAchievements } from "../../context/AchievementContext";
import LanyardCard from "../LanyardCard/LanyardCard";
import "./Hero.css";

const AnimatedBio = ({ text }: { text: string }) => {
  return (
    <div className="hero-bio-container">
      {text.split(/(\n| )/g).map((word, i) => {
        if (word === " ") return " ";
        if (word === "\n") return <br key={i} />;
        
        // Highlight specific keywords similar to the reference
        const isHighlight = word.includes("Engineering") || word.includes("Informatics") || word.includes("Information") || word.includes("Politeknik") || word.includes("IoT") || word.includes("capital");
        return (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.02, ease: "easeOut" }}
            className={`hero-bio-word ${isHighlight ? "hero-bio-highlight" : ""}`}
          >
            {word}
          </motion.span>
        );
      })}
    </div>
  );
};

export default function Hero({ onSecretAccess }: { onSecretAccess?: () => void }) {
  const { achievements } = useAchievements();
  
  const existingHero = achievements.find(a => {
    try { return JSON.parse(a.text).type === "hero_profile"; } catch { return false; }
  });

  const profile = existingHero ? JSON.parse(existingHero.text) : {};
  const name = profile.name || "Ahmad Azizul Amin";
  const roles = profile.roles && profile.roles.length > 0 ? profile.roles : [
    "Informatics Engineering Student",
    "IoT Enthusiast",
    "Mobile & Web Developer",
    "Capital Market Learner",
    "Public Speaker",
    "Photographer"
  ];
  const bio = profile.bio || `First-semester student in the Advanced Standing (Alih Jenjang) Program for Informatics Engineering, Department of Information Technology, Politeknik Negeri Jember.\n\nPassionate about capital markets, information technology, IoT, mobile and web application development, public speaking, and photography.`;
  const image = existingHero?.image || "/foto-azizul.jpeg";

  const [roleIndex, setRoleIndex] = useState(0);

  // Auto rotate roles
  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((i) => (i + 1) % roles.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [roles.length]);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
      className="hero-section"
    >
      <div className="hero-container">
        {/* Left Side */}
        <div className="hero-left">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="hero-title"
          >
            {name}<span className="hero-title-dot">.</span>
          </motion.h1>

          <div className="hero-role-wrapper">
            <AnimatePresence mode="wait">
              <motion.p
                key={roles[roleIndex]}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="hero-role"
              >
                {roles[roleIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="hero-bio-wrapper">
            <AnimatedBio text={bio} />
          </div>
        </div>

        {/* Right Side — hanging ID card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="hero-right"
        >
          <LanyardCard image={image} name={name} onSecretAccess={onSecretAccess} />
        </motion.div>
      </div>
    </motion.main>
  );
}

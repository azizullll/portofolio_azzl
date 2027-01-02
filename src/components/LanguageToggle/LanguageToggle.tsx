import { motion } from "framer-motion";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Lang } from "../../i18n/translations";
import "./LanguageToggle.css";

const OPTIONS: { value: Lang; label: string; title: string }[] = [
  { value: "id", label: "ID", title: "Bahasa Indonesia" },
  { value: "en", label: "EN", title: "English" },
];

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <motion.div
      className="lang-toggle"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
      role="group"
      aria-label="Pilih bahasa / Choose language"
    >
      {OPTIONS.map((opt) => {
        const isActive = lang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            className={`lang-toggle-btn ${isActive ? "active" : ""}`}
            onClick={() => setLang(opt.value)}
            aria-pressed={isActive}
            title={opt.title}
          >
            {isActive && (
              <motion.span
                layoutId="lang-active-pill"
                className="lang-toggle-active-bg"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="lang-toggle-label">{opt.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
}

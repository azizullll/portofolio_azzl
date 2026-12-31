import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence, type Easing } from "framer-motion";

import { useAchievements, type AchievementData } from "../../context/AchievementContext";
import "./About.css";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" as Easing },
  }),
};

const campuses = [
  {
    name: "Politeknik Negeri Jember",
    logo: "/assets/lanyard/polije-logo.png",
  },
];

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const { achievements, loading } = useAchievements();
  const [selected, setSelected] = useState<AchievementData | null>(null);

  return (
    <section className="about" id="about" ref={ref}>

      {/* ── Section Header ── */}
      <motion.div
        className="about-header"
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={fadeUp}
        custom={0}
      >
        <span className="about-label-code">// about</span>
        <h2 className="about-title">ABOUT ME</h2>
      </motion.div>

      {/* ── Row 1: Photo + Text ── */}
      <div className="about-top">
        <motion.div
          className="about-photo-area"
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={fadeUp}
          custom={1}
        >
          {/* Modern photo frame */}
          <div className="photo-frame">
            <div className="photo-image">
              <img src="/foto-azizul.jpeg" alt="Ahmad Azizul Amin" />
            </div>
            <div className="photo-label">
              
              <span>Ahmad Azizul Amin</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="about-text"
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={fadeUp}
          custom={2}
        >
          <div className="about-greeting">
            <span className="greeting-bold">HELLO!</span>{" "}
            <span className="greeting-accent">I'm Azizul</span>
          </div>
          <p>
            First-semester student in the Advanced Standing (Alih Jenjang) Program
            for Informatics Engineering, Department of Information Technology,
            Politeknik Negeri Jember.
          </p>
          <p>
            My interests span capital markets, information technology, IoT, mobile
            and web application development, public speaking, and photography.
            To me, technology and visual creativity are two sides that complement
            each other.
          </p>
        </motion.div>
      </div>



      {/* ── Row 2: My Campus ── */}
      <motion.div
        className="campus-section"
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={fadeUp}
        custom={3}
      >
        <p className="campus-label">My Campus:</p>
        <div className="campus-logos">
          {campuses.map((c) => (
            <div key={c.logo} className="campus-item">
              <img src={c.logo} alt={c.name} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
              <span className="campus-name">{c.name}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Divider ── */}
      <div className="section-divider" />

      {/* ── Row 3: My Achievement ── */}
      <motion.div
        className="achievement-section"
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={fadeUp}
        custom={4}
      >
        <div className="achievement-header">
          <span className="about-label-code">// achievements</span>
          <h3>ACHIEVEMENTS</h3>
        </div>
        {loading ? (
          <p className="achievement-loading">Loading...</p>
        ) : (
          <div className="achievement-grid">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`achievement-card${ach.image ? " has-image" : ""}`}
                onClick={() => ach.image && setSelected(ach)}
              >
                <div className="achievement-card-inner">
                  {ach.logo && (
                    <img src={ach.logo} alt="Organizer Logo" className="achievement-org-logo" />
                  )}
                  <p>{ach.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── Certificate Modal ── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="cert-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="cert-modal"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="cert-modal-header">
                <h4>{selected.text}</h4>
                <button className="cert-close" onClick={() => setSelected(null)}>
                  ✕
                </button>
              </div>
              <div className="cert-modal-body">
                <img src={selected.image} alt={selected.text} />
              </div>
              <div className="cert-modal-footer">
                <button className="cert-btn-close" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
}

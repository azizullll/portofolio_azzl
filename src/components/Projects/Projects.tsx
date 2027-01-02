import { useRef, useState } from "react";
import {
  motion,
  useInView,
  type Easing,
} from "framer-motion";
import { useProjects } from "../../context/ProjectContext";
import type { ProjectData } from "../../context/ProjectContext";
import { useLanguage } from "../../i18n/LanguageContext";
import ProjectModal from "../ProjectModal/ProjectModal";
import "./Projects.css";

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.12,
      duration: 0.5,
      ease: "easeOut" as Easing,
    },
  }),
};

// Tech-style icons for cards
const TECH_ICONS = [
  "⚡", "🔧", "💻", "🚀", "⚙️", "📱", "🎮", "🔥",
];

export default function Projects() {
  const { projects } = useProjects();
  const { t } = useLanguage();
  const cardsRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardsRef, { once: true, margin: "-50px" });
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  const [filter, setFilter] = useState<string>("__all__");

  // Exclude video projects — they only appear in Reels
  const nonVideoProjects = projects.filter(p => !p.youtubeUrl);

  const allCategories = nonVideoProjects.flatMap(p => p.category ? p.category.split(',').map(c => c.trim()) : ["__other__"]);
  const categories = ["__all__", ...Array.from(new Set(allCategories))];
  const filteredProjects = nonVideoProjects.filter(p => {
    if (filter === "__all__") return true;
    const cats = p.category ? p.category.split(',').map(c => c.trim()) : ["__other__"];
    return cats.includes(filter);
  });

  const getYoutubeId = (url: string) => {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i;
    const match = url.match(regExp);
    return match ? match[1] : null;
  };

  return (
    <section className="portfolio" id="portfolio">
      <div className="portfolio-container">
        {/* Section Header */}
        <motion.div
          className="portfolio-header"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="portfolio-title">
            {t("proj.title1")} <span className="portfolio-title-highlight">{t("proj.title2")}</span>
          </h2>
          <motion.div
            className="portfolio-divider"
            initial={{ width: 0 }}
            whileInView={{ width: 96 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />

          {/* Category Filters */}
          <div className="portfolio-filters">
            {categories.map(cat => (
              <button 
                key={cat} 
                className={`portfolio-filter-btn ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat === "__all__" ? t("proj.all") : cat === "__other__" ? t("proj.other") : cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Projects Grid */}
        <div className="portfolio-grid" ref={cardsRef}>
          {filteredProjects.map((project, i) => (
            <motion.div
              key={project.id}
              className="portfolio-card"
              custom={i}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={cardVariants}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              onClick={() => setSelectedProject(project)}
            >
              {/* Card Preview */}
              <div
                className="portfolio-card-preview"
                style={{ backgroundColor: project.color }}
              >
                {project.youtubeUrl && getYoutubeId(project.youtubeUrl) ? (
                  <img
                    className="portfolio-card-image"
                    src={project.thumbnail || project.image || `https://img.youtube.com/vi/${getYoutubeId(project.youtubeUrl)}/hqdefault.jpg`}
                    alt={project.name}
                    style={{ objectFit: 'cover' }}
                  />
                ) : project.image ? (
                  <img
                    className="portfolio-card-image"
                    src={project.image.split(',')[0]}
                    alt={project.name}
                  />
                ) : (
                  <div className="portfolio-card-icon">
                    <span className="card-tech-icon">
                      {TECH_ICONS[i % TECH_ICONS.length]}
                    </span>
                    <Mockup type={project.mockup} />
                  </div>
                )}

                {/* Hover overlay */}
                <div className="portfolio-card-overlay">
                  <span className="overlay-text">{t("proj.view")}</span>
                </div>
              </div>

              {/* Card Info */}
              <div className="portfolio-card-info">
                {project.category && (
                  <div className="card-category-list">
                    {project.category.split(',').map((cat, idx) => (
                      <span key={idx} className="card-category-badge">{cat.trim()}</span>
                    ))}
                  </div>
                )}
                <h3>{project.name}</h3>
                <p>{project.desc}</p>
                
                {project.partners && project.partners.length > 0 && (
                  <div className="card-partners">
                    {project.partners.map((partner, pIdx) => (
                      partner.logo ? (
                        <img key={pIdx} src={partner.logo} alt={partner.name} title={partner.name} className="card-partner-logo" />
                      ) : (
                        <span key={pIdx} className="card-partner-name" title={partner.name}>{partner.name}</span>
                      )
                    ))}
                  </div>
                )}
              </div>

              {/* Accent border on hover */}
              <div className="card-accent-line" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}

/* --- Mockup Components --- */
function Mockup({ type }: { type: ProjectData["mockup"] }) {
  switch (type) {
    case "phones":
      return (
        <div className="project-mockup">
          <div className="phone-mockup">
            <div className="phone-screen" />
          </div>
          <div className="phone-mockup second">
            <div className="phone-screen" />
          </div>
        </div>
      );
    case "phone":
      return (
        <div className="project-mockup">
          <div className="phone-mockup">
            <div className="phone-screen" />
          </div>
        </div>
      );
    case "browser":
      return (
        <div className="project-mockup">
          <div className="browser-mockup">
            <div className="browser-dots">
              <span /><span /><span />
            </div>
            <div className="browser-screen" />
          </div>
        </div>
      );
    case "laptop":
      return (
        <div className="project-mockup">
          <div className="laptop-mockup">
            <div className="laptop-screen" />
          </div>
        </div>
      );
  }
}

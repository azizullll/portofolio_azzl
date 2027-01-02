import { motion } from "framer-motion";
import { GraduationCap, Award, Globe, Building2, Calendar, Pin } from "lucide-react";
import { useAchievements } from "../../context/AchievementContext";
import { useLanguage } from "../../i18n/LanguageContext";
import "./Education.css";



// Card component matching reference `$f` exactly, using custom CSS
function EducationCard({ item, locale }: { item: any; locale: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="edu-card"
    >
      {/* Pinned Badge */}
      {item.pinned && (
        <div className="edu-card-pin">
          <Pin size={14} />
        </div>
      )}

      {/* Image */}
      {(item.image || item.image_url) && (
        <div className="edu-card-image-wrap">
          <img
            src={item.image || item.image_url}
            alt={item.title}
            className="edu-card-image"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x225?text=No+Image";
            }}
          />
          <div className="edu-card-image-overlay" />
        </div>
      )}

      {/* Content */}
      <div className="edu-card-body">
        <h3 className="edu-card-title">
          {item.title}
        </h3>
        
        <div className="edu-card-meta">
          {/* Platform / Source */}
          {(item.platform || item.source) && (
            <div className="edu-card-meta-row">
              <Globe size={12} />
              <span>{item.platform || item.source}</span>
            </div>
          )}
          
          {/* Institution / Issuer */}
          {(item.institution || item.issuer) && (
            <div className="edu-card-meta-row">
              <Building2 size={12} />
              <span>{item.institution || item.issuer}</span>
            </div>
          )}
          
          {/* Period / Date */}
          {(item.period || item.date) && (
            <div className="edu-card-date">
              <Calendar size={12} />
              <span>
                {item.date 
                  ? new Date(item.date).toLocaleDateString(locale, { month: 'long', year: 'numeric' }) 
                  : item.period}
              </span>
            </div>
          )}
          
          {/* Grade */}
          {item.grade && (
            <div className="edu-card-grade">
              {item.grade}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Timeline item matching reference `ep`, using custom CSS
function TimelineItem({ item, index, locale }: { item: any; index: number; locale: string }) {
  const isEven = index % 2 === 0;
  
  return (
    <div className={`edu-timeline-item ${isEven ? 'even' : 'odd'}`}>
      {/* Spacer for alternate sides */}
      <div className="edu-timeline-spacer" />
      
      {/* Center Line Dot */}
      <div className="edu-timeline-dot">
        <div className="edu-timeline-dot-inner">
          {index + 1}
        </div>
      </div>
      
      {/* Card */}
      <motion.div
        initial={{ opacity: 0, x: isEven ? 40 : -40 }}
        whileInView={{ opacity: 1, x: 0 }}
        className="edu-timeline-content"
      >
        <EducationCard item={item} locale={locale} />
      </motion.div>
    </div>
  );
}

export default function Education() {
  const { achievements, loading } = useAchievements();
  const { t, lang } = useLanguage();
  const locale = lang === "id" ? "id-ID" : "en-US";

  const parsedItems = achievements.map(ach => {
    try {
      const parsed = JSON.parse(ach.text);
      if (parsed.type) return { ...ach, ...parsed };
    } catch (e) {
      // ignore
    }
    return { ...ach, type: "certificate", title: ach.text };
  });

  const academics = parsedItems.filter(a => a.type === "academic");
  const certificates = parsedItems.filter(a => a.type === "certificate");

  return (
    <section className="edu-section">
      <div className="edu-container">
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="edu-header"
        >
          <h2 className="edu-title">
            {t("edu.title1")} <span className="edu-title-brand">&</span><br />
            <span className="edu-title-sub">{t("edu.title2")}</span>
          </h2>
          <div className="edu-divider" />
        </motion.div>

        {/* Academic Path Section */}
        <div className="edu-group">
          <div className="edu-group-header">
            <GraduationCap size={24} />
            <h4 className="edu-group-title">
              {t("edu.academic")}
            </h4>
          </div>
          <div className="edu-timeline">
            {/* Center Line */}
            <div className="edu-timeline-line" />
            
            {academics.map((item, i) => (
              <TimelineItem key={item.id || i} item={item} index={i} locale={locale} />
            ))}

            {academics.length === 0 && !loading && (
              <div className="edu-empty" style={{ margin: "40px 0" }}>
                {t("edu.emptyAcademic")}
              </div>
            )}
          </div>
        </div>

        {/* Certificates Section */}
        <div className="edu-group-last">
          <div className="edu-group-header">
            <Award size={24} />
            <h4 className="edu-group-title">
              {t("edu.certificates")}
            </h4>
          </div>
          
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px', color: 'var(--color-brand)' }}>
              {t("edu.loading")}
            </div>
          ) : (
            <div className="edu-grid">
              {certificates.map((item, i) => (
                <EducationCard key={item.id || i} item={item} locale={locale} />
              ))}
              
              {certificates.length === 0 && (
                <div className="edu-empty">
                  {t("edu.emptyCerts")}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </section>
  );
}

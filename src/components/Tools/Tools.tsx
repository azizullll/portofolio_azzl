import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Code, Layout, Server, PenTool, Wrench, Cpu } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import type { TranslationKey } from "../../i18n/translations";
import "./Tools.css";

const TOOLS_DATA: { titleKey: TranslationKey; icon: ReactNode; tools: { name: string; icon: string; color: string }[] }[] = [
  {
    titleKey: "tools.catLang",
    icon: <Code size={24} />,
    tools: [
      { name: "JavaScript", icon: "https://cdn.simpleicons.org/javascript/F7DF1E", color: "#F7DF1E" },
      { name: "TypeScript", icon: "https://cdn.simpleicons.org/typescript/3178C6", color: "#3178C6" },
      { name: "Python", icon: "https://cdn.simpleicons.org/python/3776AB", color: "#3776AB" },
      { name: "Dart", icon: "https://cdn.simpleicons.org/dart/0175C2", color: "#0175C2" },
      { name: "SQL", icon: "https://cdn.simpleicons.org/mysql/4479A1", color: "#4479A1" },
    ]
  },
  {
    titleKey: "tools.catWeb",
    icon: <Layout size={24} />,
    tools: [
      { name: "React", icon: "https://cdn.simpleicons.org/react/61DAFB", color: "#61DAFB" },
      { name: "Next.js", icon: "https://cdn.simpleicons.org/nextdotjs/white", color: "#ffffff" },
      { name: "Flutter", icon: "https://cdn.simpleicons.org/flutter/02569B", color: "#02569B" },
      { name: "Tailwind", icon: "https://cdn.simpleicons.org/tailwindcss/06B6D4", color: "#06B6D4" },
      { name: "Vite", icon: "https://cdn.simpleicons.org/vite/646CFF", color: "#646CFF" },
    ]
  },
  {
    titleKey: "tools.catBackend",
    icon: <Server size={24} />,
    tools: [
      { name: "Node.js", icon: "https://cdn.simpleicons.org/nodedotjs/339933", color: "#339933" },
      { name: "Express", icon: "https://cdn.simpleicons.org/express/white", color: "#ffffff" },
      { name: "MySQL", icon: "https://cdn.simpleicons.org/mysql/4479A1", color: "#4479A1" },
      { name: "PostgreSQL", icon: "https://cdn.simpleicons.org/postgresql/4169E1", color: "#4169E1" },
      { name: "Supabase", icon: "https://cdn.simpleicons.org/supabase/3ECF8E", color: "#3ECF8E" },
      { name: "Firebase", icon: "https://cdn.simpleicons.org/firebase/FFCA28", color: "#FFCA28" },
    ]
  },
  {
    titleKey: "tools.catIoT",
    icon: <Cpu size={24} />,
    tools: [
      { name: "Arduino", icon: "https://cdn.simpleicons.org/arduino/00979D", color: "#00979D" },
      { name: "ESP32", icon: "https://cdn.simpleicons.org/espressif/E7352C", color: "#E7352C" },
    ]
  },
  {
    titleKey: "tools.catDesign",
    icon: <PenTool size={24} />,
    tools: [
      { name: "Figma", icon: "https://cdn.simpleicons.org/figma/F24E1E", color: "#F24E1E" },
      { name: "Canva", icon: "/assets/tools/canva.svg", color: "#00C4CC" },
      { name: "Notion", icon: "https://cdn.simpleicons.org/notion/white", color: "#ffffff" },
    ]
  },
  {
    titleKey: "tools.catEnv",
    icon: <Wrench size={24} />,
    tools: [
      { name: "Git", icon: "https://cdn.simpleicons.org/git/F05032", color: "#F05032" },
      { name: "GitHub", icon: "https://cdn.simpleicons.org/github/white", color: "#ffffff" },
      { name: "VS Code", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg", color: "#007ACC" },
      { name: "Postman", icon: "https://cdn.simpleicons.org/postman/FF6C37", color: "#FF6C37" },
      { name: "Vercel", icon: "/assets/tools/vercel.svg", color: "#ffffff" },
    ]
  }
];

export default function Tools() {
  const { t } = useLanguage();
  return (
    <section className="tools-section">
      <div className="tools-container">
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="tools-header"
        >
          <h2 className="tools-title">
            {t("tools.title1")} <span className="tools-title-brand">&</span><br />
            <span className="tools-title-sub">{t("tools.title2")}</span>
          </h2>
          <div className="tools-divider" />
        </motion.div>

        {/* Categories */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '80px' }}>
          {TOOLS_DATA.map((category) => (
            <motion.div
              key={category.titleKey}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
              }}
              className="tools-group"
            >
              <div className="tools-group-header">
                {category.icon}
                <h4 className="tools-group-title">{t(category.titleKey)}</h4>
              </div>
              
              <div className="tools-grid">
                {category.tools.map((tool) => (
                  <motion.div
                    key={tool.name}
                    whileHover={{ y: -8 }}
                    className="tool-item group"
                  >
                    <div className="tool-icon-box">
                      <img 
                        src={tool.icon} 
                        alt={tool.name} 
                        className="tool-icon"
                        style={{ filter: tool.color === '#ffffff' ? 'brightness(0) invert(1)' : 'none' }}
                      />
                      <div className="tool-glow" />
                    </div>
                    <span className="tool-name">{tool.name}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

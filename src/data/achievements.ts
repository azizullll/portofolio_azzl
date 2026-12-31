import type { AchievementData } from "../context/AchievementContext";

/**
 * Static content used when Supabase is not configured (no .env).
 * Edit this file to update the hero profile, academic path, and certificates.
 */
export const AZIZUL_ACHIEVEMENTS: AchievementData[] = [
  {
    id: "static-hero",
    sortOrder: 0,
    image: "/foto-azizul.jpeg",
    text: JSON.stringify({
      type: "hero_profile",
      name: "Ahmad Azizul Amin",
      roles: [
        "Informatics Engineering Student",
        "IoT Enthusiast",
        "Mobile & Web Developer",
        "Capital Market Learner",
        "Public Speaker",
        "Photographer",
      ],
      bio: "First-semester student in the Advanced Standing (Alih Jenjang) Program for Informatics Engineering, Department of Information Technology, Politeknik Negeri Jember.\n\nPassionate about capital markets, information technology, IoT, mobile and web application development, public speaking, and photography.",
      // Replace public/cv.pdf with your actual CV
      cvUrl: "/cv.pdf",
    }),
  },
  {
    id: "static-academic-1",
    sortOrder: 1,
    image: "/assets/academic/smkn4-jember.jpg",
    text: JSON.stringify({
      type: "academic",
      title: "Accounting and Financial Institution",
      institution: "SMK Negeri 4 Jember",
      period: "2020 - 2023",
    }),
  },
  {
    id: "static-academic-2",
    sortOrder: 2,
    image: "/assets/academic/polije.webp",
    text: JSON.stringify({
      type: "academic",
      title: "D3 Informatics Management",
      institution: "Politeknik Negeri Jember",
      period: "2023 - 2026",
    }),
  },
  {
    id: "static-academic-3",
    sortOrder: 3,
    image: "/assets/academic/polije.webp",
    text: JSON.stringify({
      type: "academic",
      title: "Informatics Engineering — Advanced Standing Program (PAJ)",
      institution: "Politeknik Negeri Jember",
      period: "2026 - Present",
    }),
  },
];

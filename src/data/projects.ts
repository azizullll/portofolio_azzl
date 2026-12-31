import type { ProjectData } from "../context/ProjectContext";

/**
 * Sample project data for Ahmad Azizul Amin.
 * Can be seeded to Supabase from the Admin Panel → "Seed Projects" button.
 * Feel free to replace or add projects based on your own experience.
 */
export const AZIZUL_PROJECTS: Omit<ProjectData, "id">[] = [
  {
    name: "StockTrack",
    desc: "A stock market monitoring and portfolio dashboard.",
    color: "#10b981",
    mockup: "browser",
    numberColor: "#047857",
    category: "WEB DEVELOPMENT",
    description:
      "StockTrack is a web dashboard for tracking stock movements on the Indonesia Stock Exchange (IDX). I built it as a way to learn about capital markets while practicing how to design informative data interfaces. I worked as the Full-Stack Developer.",
    features: [
      "Personal stock watchlist",
      "Price charts and portfolio performance summary",
      "Market news highlights and indicators",
      "Responsive layout for desktop and mobile",
    ],
    developedBy: ["Ahmad Azizul Amin"],
    links: [],
  },
  {
    name: "AgriSense IoT",
    desc: "An ESP32-based temperature and humidity monitoring system.",
    color: "#0ea5e9",
    mockup: "laptop",
    numberColor: "#0369a1",
    category: "IOT",
    description:
      "AgriSense is an IoT environmental monitoring prototype built with an ESP32 and a DHT22 sensor. Sensor data is sent to a web dashboard in real time to help monitor plant conditions. I handled the hardware, firmware, and dashboard.",
    features: [
      "Periodic temperature and humidity readings",
      "Real-time monitoring dashboard",
      "Automatic alerts when readings go out of range",
      "Historical sensor data storage",
    ],
    developedBy: ["Ahmad Azizul Amin"],
    links: [],
  },
  {
    name: "InvestWallet",
    desc: "A mobile app for tracking stock and mutual fund transactions.",
    color: "#f59e0b",
    mockup: "phone",
    numberColor: "#b45309",
    category: "MOBILE APPS",
    description:
      "InvestWallet is a mobile app for simply recording purchases, sales, and investment performance. It is designed for beginner investors who want to monitor asset allocation without spreadsheets. Built with Flutter.",
    features: [
      "Buy and sell transaction records",
      "Average price and profit/loss calculation",
      "Portfolio allocation summary",
      "Dark mode and a user-friendly interface",
    ],
    developedBy: ["Ahmad Azizul Amin"],
    links: [],
  },
  {
    name: "Campus Lens",
    desc: "A photography gallery of campus events and everyday life.",
    color: "#8b5cf6",
    mockup: "browser",
    numberColor: "#6d28d9",
    category: "PHOTOGRAPHY",
    description:
      "Campus Lens is a gallery website for showcasing campus event photography. The project combines my interest in photography with web development, covering album management, category filters, and an optimized photo viewing experience.",
    features: [
      "Responsive grid gallery",
      "Filter photos by event category",
      "Lightbox for viewing photos in detail",
      "Simple admin panel for adding albums",
    ],
    developedBy: ["Ahmad Azizul Amin"],
    links: [],
  },
  {
    name: "Personal Portfolio",
    desc: "An interactive portfolio website built with React and TypeScript.",
    color: "#14b8a6",
    mockup: "laptop",
    numberColor: "#0f766e",
    category: "WEB DEVELOPMENT",
    description:
      "A personal portfolio website showcasing my profile, skills, education, projects, and contact information. Built with React, TypeScript, Vite, Framer Motion, and Supabase as the content database. This project also serves as a way to practice public speaking by presenting my work clearly and concisely.",
    features: [
      "Responsive design with animated section transitions",
      "Admin panel for managing projects and education",
      "Supabase integration for data and image storage",
      "Contact page and CV link",
    ],
    developedBy: ["Ahmad Azizul Amin"],
    links: [],
  },
  {
    // Any project with a valid youtubeUrl appears in the Reels section.
    // TODO: replace this placeholder URL with your own video.
    name: "Project Walkthrough",
    desc: "A short video walkthrough of my projects.",
    color: "#ef4444",
    mockup: "browser",
    numberColor: "#b91c1c",
    category: "VIDEO EDITING",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    description:
      "A video showcase presenting project demos and walkthroughs. This is a placeholder reel — replace the YouTube URL with your own video.",
    features: [
      "Short project demo",
      "Behind-the-scenes walkthrough",
    ],
    developedBy: ["Ahmad Azizul Amin"],
    links: [],
  },
];

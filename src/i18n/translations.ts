export type Lang = "id" | "en";

const en = {
  // ── Navbar ──
  "nav.home": "Home",
  "nav.tools": "Tools",
  "nav.education": "Education",
  "nav.projects": "Projects",
  "nav.reels": "Reels",
  "nav.contact": "Contact",
  "nav.cv": "My CV",
  "nav.cvLocked": "CV (Locked)",

  // ── Section transition overlay ──
  "sec.home": "Home",
  "sec.tools": "Tools",
  "sec.education": "Education",
  "sec.projects": "Projects",
  "sec.reels": "Reels",
  "sec.contact": "Contact",

  // ── Intro loader ──
  "intro.welcome": "Welcome",
  "intro.toPortfolio": "To My Portofolio",

  // ── Hero ──
  "hero.role1": "Informatics Engineering Student",
  "hero.role2": "IoT Enthusiast",
  "hero.role3": "Mobile & Web Developer",
  "hero.role4": "Capital Market Learner",
  "hero.role5": "Public Speaker",
  "hero.role6": "Photographer",
  "hero.bio":
    "First-semester student in the Advanced Standing (Alih Jenjang) Program for Informatics Engineering, Department of Information Technology, Politeknik Negeri Jember.\n\nPassionate about capital markets, information technology, IoT, mobile and web application development, public speaking, and photography.",

  // ── Home intro ──
  "home.hi": "Hi, I'm",
  "home.contactBtn": "Contact Me",
  "home.hintActive": "Transformation Active",
  "home.hintHover": "Hover to Transform",
  "home.hintTouch": "Hold to Transform",
  "home.para1":
    "I'm an **Informatics Engineering student** at Politeknik Negeri Jember with a strong interest in web and mobile development, IoT, and capital markets. I enjoy combining code, design, and creativity to build digital solutions that are not only functional, but also intuitive, responsive, and meaningful.",
  "home.para2":
    "Through internships at PT Trans Retail Indonesia and **PT PLN Nusantara Power Gresik**, I gained hands-on experience in web and app development, troubleshooting, network maintenance, database administration, and data center operations. I also led the HRD Division at HIMANIKA, coordinating 50+ members and strengthening my communication, teamwork, and leadership skills.",
  "home.ariaSection": "About Ahmad Azizul Amin",
  "home.ariaPhoto":
    "Ahmad Azizul Amin. Hover or touch the photo to see the Ben 10 transformation.",

  // ── Tools ──
  "tools.title1": "Tools",
  "tools.title2": "Technology",
  "tools.catLang": "Programming Languages",
  "tools.catWeb": "Web & Mobile Development",
  "tools.catBackend": "Backend & Database",
  "tools.catIoT": "IoT & Hardware",
  "tools.catDesign": "Design, Photography & Productivity",
  "tools.catEnv": "Tools & Environment",

  // ── Education ──
  "edu.title1": "Education",
  "edu.title2": "Certifications",
  "edu.academic": "Academic Path",
  "edu.certificates": "Certificates",
  "edu.loading": "Loading...",
  "edu.emptyAcademic": "No academic history found.",
  "edu.emptyCerts": "No certifications found.",

  // ── Projects ──
  "proj.title1": "Featured",
  "proj.title2": "Projects",
  "proj.view": "View Project",
  "proj.all": "All",
  "proj.other": "Other",

  // ── Project modal ──
  "modal.description": "Description",
  "modal.features": "Main Feature :",
  "modal.developedBy": "Developed by :",
  "modal.partners": "Partners :",
  "modal.close": "Close",

  // ── Reels ──
  "reels.title1": "Video",
  "reels.title2": "Showcase",
  "reels.subtitle": "Swipe to explore project demos & walkthroughs",
  "reels.empty": "No video projects yet",

  // ── Contact ──
  "contact.label": "contact",
  "contact.title": "Let's Connect",
  "contact.desc":
    "Open to collaborations in mobile and web application development, IoT, capital markets, public speaking, and photography. Let's connect and bring the next idea to life together.",
  "contact.location": "Jember, East Java, Indonesia",
  "contact.name": "Name",
  "contact.email": "Email",
  "contact.message": "Message",
  "contact.phName": "Your name",
  "contact.phEmail": "your@email.com",
  "contact.phMessage": "Tell me about your project...",
  "contact.sending": "Sending...",
  "contact.sent": "Sent!",
  "contact.send": "Send Message",
  "contact.footerRights": "All Rights Reserved.",
  "contact.mailSubject": "Portfolio Contact from {name}",

  // ── Lanyard card ──
  "lanyard.flip": "Click to flip",
  "lanyard.swing": "Drag to swing",
  "lanyard.student": "— Informatics Engineering Student —",
  "lanyard.scan": "SCAN HERE",
  "lanyard.connect": "CONNECT WITH ME",
};

export type TranslationKey = keyof typeof en;

const id: Record<TranslationKey, string> = {
  // ── Navbar ──
  "nav.home": "Beranda",
  "nav.tools": "Tools",
  "nav.education": "Pendidikan",
  "nav.projects": "Proyek",
  "nav.reels": "Reels",
  "nav.contact": "Kontak",
  "nav.cv": "CV Saya",
  "nav.cvLocked": "CV (Terkunci)",

  // ── Section transition overlay ──
  "sec.home": "Beranda",
  "sec.tools": "Tools",
  "sec.education": "Pendidikan",
  "sec.projects": "Proyek",
  "sec.reels": "Reels",
  "sec.contact": "Kontak",

  // ── Intro loader ──
  "intro.welcome": "Selamat Datang",
  "intro.toPortfolio": "Ke Portofolio Saya",

  // ── Hero ──
  "hero.role1": "Mahasiswa Teknik Informatika",
  "hero.role2": "Penggemar IoT",
  "hero.role3": "Pengembang Mobile & Web",
  "hero.role4": "Pelajar Pasar Modal",
  "hero.role5": "Pembicara Publik",
  "hero.role6": "Fotografer",
  "hero.bio":
    "Mahasiswa semester pertama Program Alih Jenjang (Advanced Standing) Teknik Informatika, Jurusan Teknologi Informasi, Politeknik Negeri Jember.\n\nMenyukai pasar modal, teknologi informasi, IoT, pengembangan aplikasi mobile dan web, public speaking, dan fotografi.",

  // ── Home intro ──
  "home.hi": "Halo, saya",
  "home.contactBtn": "Hubungi Saya",
  "home.hintActive": "Transformasi Aktif",
  "home.hintHover": "Hover untuk Transformasi",
  "home.hintTouch": "Tahan untuk Transformasi",
  "home.para1":
    "Saya seorang **mahasiswa Teknik Informatika** di Politeknik Negeri Jember dengan ketertarikan kuat pada pengembangan web dan mobile, IoT, serta pasar modal. Saya senang memadukan kode, desain, dan kreativitas untuk membangun solusi digital yang tidak hanya fungsional, tetapi juga intuitif, responsif, dan bermakna.",
  "home.para2":
    "Melalui magang di PT Trans Retail Indonesia dan **PT PLN Nusantara Power Gresik**, saya memperoleh pengalaman langsung dalam pengembangan web dan aplikasi, troubleshooting, pemeliharaan jaringan, administrasi basis data, serta operasi data center. Saya juga memimpin Divisi HRD di HIMANIKA, mengoordinasikan lebih dari 50 anggota dan memperkuat kemampuan komunikasi, kerja tim, dan kepemimpinan saya.",
  "home.ariaSection": "Tentang Ahmad Azizul Amin",
  "home.ariaPhoto":
    "Ahmad Azizul Amin. Arahkan kursor atau sentuh foto untuk melihat transformasi Ben 10.",

  // ── Tools ──
  "tools.title1": "Tools",
  "tools.title2": "Teknologi",
  "tools.catLang": "Bahasa Pemrograman",
  "tools.catWeb": "Pengembangan Web & Mobile",
  "tools.catBackend": "Backend & Basis Data",
  "tools.catIoT": "IoT & Perangkat Keras",
  "tools.catDesign": "Desain, Fotografi & Produktivitas",
  "tools.catEnv": "Alat & Lingkungan Kerja",

  // ── Education ──
  "edu.title1": "Pendidikan",
  "edu.title2": "Sertifikasi",
  "edu.academic": "Jalur Pendidikan",
  "edu.certificates": "Sertifikat",
  "edu.loading": "Memuat...",
  "edu.emptyAcademic": "Riwayat pendidikan tidak ditemukan.",
  "edu.emptyCerts": "Sertifikasi tidak ditemukan.",

  // ── Projects ──
  "proj.title1": "Proyek",
  "proj.title2": "Unggulan",
  "proj.view": "Lihat Proyek",
  "proj.all": "Semua",
  "proj.other": "Lainnya",

  // ── Project modal ──
  "modal.description": "Deskripsi",
  "modal.features": "Fitur Utama :",
  "modal.developedBy": "Dikembangkan oleh :",
  "modal.partners": "Mitra :",
  "modal.close": "Tutup",

  // ── Reels ──
  "reels.title1": "Showcase",
  "reels.title2": "Video",
  "reels.subtitle": "Geser untuk menjelajahi demo & walkthough proyek",
  "reels.empty": "Belum ada proyek video",

  // ── Contact ──
  "contact.label": "kontak",
  "contact.title": "Mari Terhubung",
  "contact.desc":
    "Terbuka untuk kolaborasi dalam pengembangan aplikasi mobile dan web, IoT, pasar modal, public speaking, dan fotografi. Mari terhubung dan wujudkan ide berikutnya bersama.",
  "contact.location": "Jember, Jawa Timur, Indonesia",
  "contact.name": "Nama",
  "contact.email": "Email",
  "contact.message": "Pesan",
  "contact.phName": "Nama Anda",
  "contact.phEmail": "your@email.com",
  "contact.phMessage": "Ceritakan proyek Anda...",
  "contact.sending": "Mengirim...",
  "contact.sent": "Terkirim!",
  "contact.send": "Kirim Pesan",
  "contact.footerRights": "Hak Cipta Dilindungi.",
  "contact.mailSubject": "Kontak Portofolio dari {name}",

  // ── Lanyard card ──
  "lanyard.flip": "Klik untuk membalik",
  "lanyard.swing": "Tarik untuk mengayun",
  "lanyard.student": "— Mahasiswa Teknik Informatika —",
  "lanyard.scan": "SCAN DI SINI",
  "lanyard.connect": "HUBUNGI SAYA",
};

export const translations: Record<Lang, Record<TranslationKey, string>> = {
  en,
  id,
};

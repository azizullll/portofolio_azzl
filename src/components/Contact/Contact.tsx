import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, MessageCircle, MapPin, AtSign, Code, BriefcaseBusiness } from "lucide-react";
import "./Contact.css";

// Contact details shown on the Contact section
const CONTACT_EMAIL = "azizulamin120@gmail.com";
const CONTACT_LOCATION = "Jember, East Java, Indonesia";
const CONTACT_WHATSAPP = "081231947610";
const WHATSAPP_LINK = "https://wa.me/6281231947610";
const INSTAGRAM_LINK = "https://www.instagram.com/4z.zlll?jplx=MXZ2MzUzMnhkZDFrMA%3D%3D&utm_source=qr";
const GITHUB_LINK = "https://github.com/azizullll";
const LINKEDIN_LINK = "https://linkedin.com/in/azizul-amin-a8234b267";

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    
    // Mailto fallback
    const subject = encodeURIComponent(`Portfolio Contact from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    
    setTimeout(() => {
      setStatus("sent");
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setStatus("idle"), 3000);
    }, 1000);
  };

  return (
    <section className="contact" id="contact" ref={ref}>
      <motion.div
        className="contact-header"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <span className="contact-label-code">contact</span>
        <h2 className="contact-title">Let's Connect</h2>
      </motion.div>

      <div className="contact-content">
        {/* Left side - info */}
        <motion.div
          className="contact-info"
          initial={{ opacity: 0, x: -30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
        >
          <p className="contact-description">
            Open to collaborations in mobile and web application development, IoT,
            capital markets, public speaking, and photography. Let's connect and
            bring the next idea to life together.
          </p>
          <div className="contact-details">
            <a href={`mailto:${CONTACT_EMAIL}`} className="contact-detail-item">
              <i className="fas fa-envelope"><Mail size={14} strokeWidth={2.1} /></i>
              <span>{CONTACT_EMAIL}</span>
            </a>
            <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="contact-detail-item">
              <i className="social-icon"><MessageCircle size={14} strokeWidth={2.1} /></i>
              <span>{CONTACT_WHATSAPP}</span>
            </a>
            <a href={`https://maps.google.com/?q=${encodeURIComponent(CONTACT_LOCATION)}`} target="_blank" rel="noreferrer" className="contact-detail-item">
              <i className="social-icon"><MapPin size={14} strokeWidth={2.1} /></i>
              <span>{CONTACT_LOCATION}</span>
            </a>
          </div>

          <div className="contact-socials">
            <a
              href={INSTAGRAM_LINK}
              target="_blank"
              rel="noreferrer"
              className="contact-social-item"
              aria-label="Instagram"
            >
              <AtSign size={18} strokeWidth={2} />
              <span>Instagram</span>
            </a>
            <a
              href={GITHUB_LINK}
              target="_blank"
              rel="noreferrer"
              className="contact-social-item"
              aria-label="GitHub"
            >
              <Code size={18} strokeWidth={2} />
              <span>GitHub</span>
            </a>
            <a
              href={LINKEDIN_LINK}
              target="_blank"
              rel="noreferrer"
              className="contact-social-item"
              aria-label="LinkedIn"
            >
              <BriefcaseBusiness size={18} strokeWidth={2} />
              <span>LinkedIn</span>
            </a>
          </div>
        </motion.div>

        {/* Right side - Form */}
        <motion.form
          className="contact-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, x: 30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
        >
          <div className="form-group">
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Your name"
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="your@email.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Tell me about your project..."
            />
          </div>
          <button
            type="submit"
            className="contact-submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? (
              <>Sending...</>
            ) : status === "sent" ? (
              <>Sent! <i className="fas fa-check" /></>
            ) : (
              <>Send Message <i className="fas fa-paper-plane" /></>
            )}
          </button>
        </motion.form>
      </div>

      <footer className="contact-footer">
        &copy; {new Date().getFullYear()} Ahmad Azizul Amin. All Rights Reserved.
      </footer>
    </section>
  );
}

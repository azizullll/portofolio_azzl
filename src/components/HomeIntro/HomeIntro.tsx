import { useCallback, useEffect, useRef, useState } from "react";
import type { FocusEvent, PointerEvent } from "react";
import { motion } from "framer-motion";
import { FileText, Zap } from "lucide-react";
import "./HomeIntro.css";

interface HomeIntroProps {
  onContact: () => void;
}

const contourPaths = [
  "M-100 70 C 170 10 330 180 610 110 S 1080 0 1720 100",
  "M-100 125 C 150 55 350 230 640 155 S 1090 55 1720 160",
  "M-100 185 C 130 110 370 285 670 205 S 1110 110 1720 225",
  "M-100 250 C 120 170 390 335 700 260 S 1130 165 1720 290",
  "M-100 325 C 160 230 380 390 690 320 S 1100 220 1720 355",
  "M-100 400 C 180 300 370 455 680 385 S 1090 285 1720 420",
  "M-100 480 C 150 375 400 520 660 455 S 1100 360 1720 490",
  "M-100 560 C 190 450 390 605 700 530 S 1120 435 1720 565",
  "M-100 645 C 140 540 410 680 720 610 S 1100 515 1720 640",
  "M-100 730 C 170 625 400 770 690 695 S 1110 600 1720 725",
];

const POSITION_EASE_IN = 0.34;
const POSITION_EASE_OUT = 0.2;
const STRENGTH_EASE_IN = 0.26;
const STRENGTH_EASE_OUT = 0.2;

export default function HomeIntro({ onContact }: HomeIntroProps) {
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0, active: false });
  const currentRef = useRef({ x: 0, y: 0, strength: 0, radius: 150 });
  const rafRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const [isActive, setIsActive] = useState(false);

  // Track prefers-reduced-motion so the reveal snaps instead of animating.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Cancel any pending animation frame when leaving the page/section.
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  /**
   * Single rAF loop: eases the radial mask + neon ring toward the pointer
   * and fades the Ben 10 layer out when the pointer leaves.
   */
  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const wrap = photoWrapRef.current;
      if (!wrap) {
        rafRef.current = null;
        return;
      }

      const target = targetRef.current;
      const current = currentRef.current;
      const reduced = reducedMotionRef.current;

      // First entry: appear right under the cursor instead of flying in.
      if (target.active && current.strength === 0) {
        current.x = target.x;
        current.y = target.y;
      }

      const positionEase = reduced
        ? 1
        : target.active
          ? POSITION_EASE_IN
          : POSITION_EASE_OUT;
      const strengthEase = reduced
        ? 1
        : target.active
          ? STRENGTH_EASE_IN
          : STRENGTH_EASE_OUT;

      current.x += (target.x - current.x) * positionEase;
      current.y += (target.y - current.y) * positionEase;
      current.strength +=
        ((target.active ? 1 : 0) - current.strength) * strengthEase;

      const settled = !target.active && current.strength < 0.004;
      if (settled) current.strength = 0;

      const revealRadius = current.radius * current.strength;
      wrap.style.setProperty("--mx", `${current.x.toFixed(2)}px`);
      wrap.style.setProperty("--my", `${current.y.toFixed(2)}px`);
      wrap.style.setProperty("--reveal-r", `${revealRadius.toFixed(2)}px`);
      wrap.style.setProperty(
        "--reveal-o",
        `${Math.min(1, current.strength * 1.15).toFixed(3)}`,
      );

      if (settled) {
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const syncPointer = useCallback((clientX: number, clientY: number) => {
    const wrap = photoWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const target = targetRef.current;
    target.x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    target.y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
  }, []);

  const activate = useCallback(() => {
    const wrap = photoWrapRef.current;
    if (!wrap) return;

    // Radius lives in CSS (--reveal-radius) so it can adapt per breakpoint.
    const radius = parseFloat(
      getComputedStyle(wrap).getPropertyValue("--reveal-radius"),
    );
    currentRef.current.radius =
      Number.isFinite(radius) && radius > 0 ? radius : 150;

    targetRef.current.active = true;
    setIsActive(true);
    startLoop();
  }, [startLoop]);

  const deactivate = useCallback(() => {
    targetRef.current.active = false;
    setIsActive(false);
    startLoop();
  }, [startLoop]);

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return; // touch is handled on pointerdown
    syncPointer(event.clientX, event.clientY);
    activate();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" && !targetRef.current.active) return;
    syncPointer(event.clientX, event.clientY);
    if (!targetRef.current.active) activate();
    else startLoop();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    syncPointer(event.clientX, event.clientY);
    activate();
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") deactivate();
  };

  const handlePointerLeave = () => deactivate();

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.matches(":focus-visible")) return;
    const wrap = photoWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    targetRef.current.x = rect.width / 2;
    targetRef.current.y = rect.height * 0.42;
    activate();
  };

  return (
    <section className="home-intro" id="home-intro" aria-label="About Ahmad Azizul Amin">
      {/* Topographic contour lines */}
      <svg
        className="home-intro-contours"
        viewBox="0 0 1600 760"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.1">
          {contourPaths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </svg>

      <div className="home-intro-glow" aria-hidden="true" />

      <div className="home-intro-inner">
        {/* ── Left: greeting, name, contact button ── */}
        <motion.div
          className="home-intro-left"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="home-intro-hi">Hi, I'm</p>
          <h2 className="home-intro-name">
            <span className="home-intro-name-white">Ahmad</span>
            <span className="home-intro-name-dim">Azizul Amin</span>
          </h2>
          <button
            type="button"
            className="home-intro-btn"
            onClick={onContact}
          >
            <FileText size={18} strokeWidth={2.2} />
            <span>Contact Me</span>
          </button>
        </motion.div>

        {/* ── Center: real photo + cursor-following Ben 10 transformation ── */}
        <motion.div
          className="home-intro-figure"
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className={`home-intro-photo-wrap${isActive ? " is-active" : ""}`}
            ref={photoWrapRef}
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerLeave}
            onFocus={handleFocus}
            onBlur={deactivate}
            tabIndex={0}
            role="img"
            aria-label="Ahmad Azizul Amin. Arahkan kursor atau sentuh foto untuk melihat transformasi Ben 10."
          >
            {/* Neon energy aura (behind the photo) */}
            <span className="home-intro-aura" aria-hidden="true" />

            {/* Main layer: the real photo */}
            <img
              className="home-intro-photo"
              src="/assets/home/iam.png"
              alt=""
              draggable={false}
            />

            {/* Transformation layer: silhouette + neon rim from the photo shape,
                artwork from the original ben10.png, revealed through a radial
                mask around the cursor */}
            <div className="home-intro-reveal" aria-hidden="true">
              <div className="home-intro-reveal-glow">
                <div className="home-intro-reveal-fit">
                  <span className="home-intro-reveal-bg" />
                  <span className="home-intro-reveal-rim" />
                  <img
                    className="home-intro-reveal-img"
                    src="/assets/home/ben10.png"
                    alt=""
                    draggable={false}
                  />
                </div>
              </div>
            </div>

            {/* Neon green energy ring that traces the reveal edge */}
            <span className="home-intro-reveal-ring" aria-hidden="true" />

            {/* Interaction hint / status */}
            <span className="home-intro-hint" aria-hidden="true">
              {isActive ? (
                <>
                  <Zap size={12} strokeWidth={2.6} className="home-intro-hint-bolt" />
                  <span>Transformasi Aktif</span>
                </>
              ) : (
                <>
                  <span className="home-intro-hint-dot" />
                  <span className="home-intro-hint-label home-intro-hint-label-hover">
                    Hover untuk Transformasi
                  </span>
                  <span className="home-intro-hint-label home-intro-hint-label-touch">
                    Tahan untuk Transformasi
                  </span>
                </>
              )}
            </span>
          </div>
        </motion.div>

        {/* ── Right: explanation from CV ── */}
        <motion.div
          className="home-intro-right"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <p>
            I'm an <strong>Informatics Engineering student</strong> at Politeknik
            Negeri Jember with a strong interest in web and mobile development,
            IoT, and capital markets. I enjoy combining code, design, and
            creativity to build digital solutions that are not only functional,
            but also intuitive, responsive, and meaningful.
          </p>
          <p>
            Through internships at PT Trans Retail Indonesia and{" "}
            <strong>PT PLN Nusantara Power Gresik</strong>, I gained hands-on
            experience in web and app development, troubleshooting, network
            maintenance, database administration, and data center operations. I
            also led the HRD Division at HIMANIKA, coordinating 50+ members and
            strengthening my communication, teamwork, and leadership skills.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

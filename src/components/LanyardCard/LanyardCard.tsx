import { useState, useRef, useCallback, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  useAnimationControls,
  type PanInfo,
} from "framer-motion";
import { useLanguage } from "../../i18n/LanguageContext";
import "./LanyardCard.css";

interface LanyardCardProps {
  image?: string;
  name?: string;
  /** Called when the card is clicked 5 times quickly (secret admin access). */
  onSecretAccess?: () => void;
}

// --- Stage coordinate system (1:1 with CSS pixels) ---
const STAGE_W = 340;
const STAGE_H = 660;
const ANCHOR_X = STAGE_W / 2; // 170 — centre of the lanyard strap
const ANCHOR_Y = 164; // bottom of the metal buckle
const CARD_TOP = 205; // rest position of the card's top edge
const CARD_REST_Y = CARD_TOP - 8; // where the cord meets the clip ring

export default function LanyardCard({
  image = "/foto-azizul.jpeg",
  name = "Ahmad Azizul Amin",
  onSecretAccess,
}: LanyardCardProps) {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const ropeShineRef = useRef<SVGPathElement>(null);
  const clipGroupRef = useRef<SVGGElement>(null);
  const rafRef = useRef<number>(0);
  const draggedRef = useRef(false);
  const clickTimesRef = useRef<number[]>([]);
  const controls = useAnimationControls();

  // --- Motion values for drag ---
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // --- Rotation follows horizontal drag ---
  const rawRotate = useTransform(x, [-220, 0, 220], [-20, 0, 20]);
  const rotate = useSpring(rawRotate, { stiffness: 180, damping: 18 });

  // --- Rope update: direct DOM mutation via ref (no React state = no lag) ---
  const updateRope = useCallback(() => {
    const cx = x.get();
    const cy = y.get();

    // Clip ring position in stage coords
    const tipX = ANCHOR_X + cx;
    const tipY = CARD_REST_Y + cy;

    // Slight sag so the cord curves naturally when the card is pulled
    const dx = tipX - ANCHOR_X;
    const dist = Math.hypot(dx, tipY - ANCHOR_Y);
    const sag = 3 + dist * 0.06;
    const midX = (ANCHOR_X + tipX) / 2 + dx * 0.04;
    const midY = (ANCHOR_Y + tipY) / 2 + sag;

    const ropeD = `M ${ANCHOR_X},${ANCHOR_Y} Q ${midX},${midY} ${tipX},${tipY}`;
    if (ropeRef.current) ropeRef.current.setAttribute("d", ropeD);
    if (ropeShineRef.current) ropeShineRef.current.setAttribute("d", ropeD);

    if (clipGroupRef.current) {
      clipGroupRef.current.setAttribute(
        "transform",
        `translate(${cx}, ${cy})`
      );
    }
  }, [x, y]);

  useEffect(() => {
    const unsubX = x.on("change", () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateRope);
    });
    const unsubY = y.on("change", () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateRope);
    });

    updateRope();

    return () => {
      unsubX();
      unsubY();
      cancelAnimationFrame(rafRef.current);
    };
  }, [x, y, updateRope]);

  // --- Idle gentle swing ---
  useEffect(() => {
    if (hasInteracted) return;
    let cancelled = false;
    const runIdle = async () => {
      await new Promise((r) => setTimeout(r, 1400));
      while (!cancelled) {
        await controls.start({ x: 11, transition: { duration: 2.6, ease: "easeInOut" } });
        if (cancelled) break;
        await controls.start({ x: -9, transition: { duration: 2.6, ease: "easeInOut" } });
        if (cancelled) break;
        await controls.start({ x: 0, transition: { duration: 2.1, ease: "easeInOut" } });
      }
    };
    runIdle();
    return () => {
      cancelled = true;
    };
  }, [hasInteracted, controls]);

  // --- Handlers ---
  const handleDragStart = () => {
    setIsDragging(true);
    draggedRef.current = true;
    if (!hasInteracted) {
      setHasInteracted(true);
      controls.stop();
    }
  };

  const handleDrag = (_: unknown, _info: PanInfo) => {
    // Rope follows x/y motion values via subscription above
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    controls.start({
      x: 0,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 80,
        damping: 9,
        mass: 0.8,
      },
    });
    // Let a potential trailing click be ignored after a drag
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 120);
  };

  const handleFlip = () => {
    if (draggedRef.current) return;

    // Secret admin access: 5 quick clicks on the card opens the login popup
    const now = Date.now();
    const recent = clickTimesRef.current.filter((t) => now - t <= 800);
    recent.push(now);
    clickTimesRef.current = recent;
    if (recent.length >= 5) {
      clickTimesRef.current = [];
      setHasInteracted(true);
      controls.stop();
      onSecretAccess?.();
      return;
    }

    setFlipped((f) => !f);
    setHasInteracted(true);
    controls.start({
      x: 0,
      y: 0,
      transition: { type: "spring", stiffness: 140, damping: 16 },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleFlip();
    }
  };

  const upperName = name.toUpperCase();

  return (
    <div className="lanyard-system" ref={containerRef}>
      {/* Everything inside rotates together on flip, including the lanyard */}
      <div className={`lanyard-world ${flipped ? "is-flipped" : ""}`}>
        {/* Lanyard strap coming down from the top of the screen */}
        <div className="lanyard-strap" aria-hidden="true">
        <span className="lanyard-strap-logo">
          <img
            src="/assets/id-card/polije-shield.png"
            alt=""
            draggable={false}
          />
        </span>
        <span className="lanyard-strap-text">{upperName}</span>
      </div>

      {/* Metal buckle */}
      <div className="lanyard-buckle" aria-hidden="true">
        <span className="lanyard-buckle-grip" />
      </div>

      {/* Cord + clip (follows the card while dragging) */}
      <svg
        className="lanyard-rope"
        width={STAGE_W}
        height={STAGE_H}
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lcMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4f5f7" />
            <stop offset="35%" stopColor="#b9bec6" />
            <stop offset="65%" stopColor="#e3e5e9" />
            <stop offset="100%" stopColor="#7e858e" />
          </linearGradient>
          <filter id="lcDrop" x="-40%" y="-40%" width="180%" height="190%">
            <feDropShadow dx="0.5" dy="1.5" stdDeviation="1.4" floodColor="#000" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* cord */}
        <path
          ref={ropeRef}
          d={`M ${ANCHOR_X},${ANCHOR_Y} L ${ANCHOR_X},${CARD_REST_Y}`}
          stroke="#9aa1aa"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          ref={ropeShineRef}
          d={`M ${ANCHOR_X},${ANCHOR_Y} L ${ANCHOR_X},${CARD_REST_Y}`}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* metal swivel ring + clasp */}
        <g ref={clipGroupRef} filter="url(#lcDrop)">
          <ellipse
            cx={ANCHOR_X}
            cy={CARD_REST_Y}
            rx="4.5"
            ry="6.5"
            stroke="url(#lcMetal)"
            strokeWidth="3"
          />
          <path
            d={`M ${ANCHOR_X - 6},${CARD_TOP - 2} h12 a3,3 0 0 1 3,3 v17 a3,3 0 0 1 -3,3 h-12 a3,3 0 0 1 -3,-3 v-17 a3,3 0 0 1 3,-3 z`}
            fill="url(#lcMetal)"
            stroke="#6b727b"
            strokeWidth="0.9"
          />
          <line
            x1={ANCHOR_X - 4}
            y1={CARD_TOP + 5}
            x2={ANCHOR_X + 4}
            y2={CARD_TOP + 5}
            stroke="#737a83"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <rect
            x={ANCHOR_X - 3}
            y={CARD_TOP + 1}
            width="6"
            height="16"
            rx="2"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1"
          />
        </g>
      </svg>

      {/* Draggable, flippable ID card */}
      <motion.div
        className={`id-card ${isDragging ? "dragging" : ""}`}
        style={{ x, y, rotate }}
        animate={controls}
        drag
        dragConstraints={false}
        dragElastic={0.5}
        dragMomentum={true}
        dragTransition={{
          bounceStiffness: 100,
          bounceDamping: 10,
          power: 0.6,
          timeConstant: 350,
        }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        whileDrag={{ scale: 1.04 }}
        onClick={handleFlip}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={`${name} ID card — click to flip`}
        aria-pressed={flipped}
      >
        <div className="id-card-inner">
          {/* ================= FRONT ================= */}
          <div className="id-card-face id-card-front">
            <div className="idc-slot" aria-hidden="true" />

            <div className="idc-top-row">
              <span className="idc-chip">STUDENT</span>
              <div className="idc-school">
                <span className="idc-logo">
                  <img
                    src="/assets/id-card/polije-shield.png"
                    alt="Politeknik Negeri Jember"
                    draggable={false}
                  />
                </span>
                <span className="idc-school-text">
                  <strong>POLITEKNIK<br />NEGERI JEMBER</strong>
                  <em>TEKNOLOGI INFORMASI</em>
                </span>
              </div>
            </div>

            <div className="idc-front-title">
              <span className="idc-the">the</span>
              <span className="idc-role-big">DEVELOPER</span>
            </div>
            <div className="idc-title-rule" aria-hidden="true">
              <span />
              <i />
              <i />
              <span />
            </div>

            <div className="idc-photo-row">
              <div className="idc-photo-wrap">
                <div
                  className="idc-photo"
                  style={{ backgroundImage: `url(${image})` }}
                  role="img"
                  aria-label={name}
                />
                <span className="idc-photo-badge" aria-hidden="true">IT</span>
              </div>
              <div className="idc-photo-side">
                <span className="idc-vertical-text">TEKNIK INFORMATIKA</span>
              </div>
            </div>

            <div className="idc-nameplate">{upperName}</div>

            <div className="idc-footer">
              <span className="idc-footer-title">PORTFOLIO</span>
              <span className="idc-footer-note">
                Learn, build,
                <br />
                and share.
              </span>
            </div>
          </div>

          {/* ================= BACK ================= */}
          <div className="id-card-face id-card-back">
            <div className="idc-slot" aria-hidden="true" />

            <div className="idc-back-top">
              <div className="idc-scan">
                <span className="idc-scan-title">{t("lanyard.scan")}</span>
                <span className="idc-scan-stripes" aria-hidden="true" />
              </div>
              <div className="idc-school">
                <span className="idc-logo">
                  <img
                    src="/assets/id-card/polije-shield.png"
                    alt="Politeknik Negeri Jember"
                    draggable={false}
                  />
                </span>
                <span className="idc-school-text">
                  <strong>POLITEKNIK<br />NEGERI JEMBER</strong>
                  <em>TEKNOLOGI INFORMASI</em>
                </span>
              </div>
            </div>

            <div className="idc-back-main">
              <div className="idc-qr-panel">
                <span className="idc-qr-heading">{t("lanyard.connect")}</span>
                <span className="idc-qr-sub">— EMAIL —</span>
                <img
                  className="idc-qr"
                  src="/assets/id-card/qr.svg"
                  alt={`QR code to email ${name}`}
                  draggable={false}
                />
                <span className="idc-qr-email">azizulamin120@gmail.com</span>
              </div>
              <div className="idc-back-side">
                <span className="idc-back-stripes" aria-hidden="true" />
                <span className="idc-vertical-text idc-vertical-bold">
                  TEKNIK INFORMATIKA
                </span>
              </div>
            </div>

            <div className="idc-back-nameplate">
              <strong>{upperName}</strong>
              <span>{t("lanyard.student")}</span>
            </div>
            <div className="idc-back-ornament" aria-hidden="true" />
          </div>
        </div>
      </motion.div>
      </div>

      {/* Interaction hint */}
      <div className="lanyard-hint">
        <span>↻ {t("lanyard.flip")}</span>
        <span className="lanyard-hint-dot">•</span>
        <span>{t("lanyard.swing")}</span>
      </div>
    </div>
  );
}

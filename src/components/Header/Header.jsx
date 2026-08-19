import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { scrollToSection, startLenis, stopLenis } from "@/hooks/useLenis";
import { MagneticButton } from "@/components/MagneticButton/MagneticButton";
import "./Header.css";

export const NAV = [
  { id: "conversation", label: "Story" },
  { id: "vibe-matcher", label: "Vibe match" },
  { id: "features", label: "Features" },
  { id: "safety", label: "Safety" },
  { id: "stories", label: "Love stories" },
];

const overlayMotion = {
  initial: { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
  animate: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" },
  exit: { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
  transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
};

export function Header({ onEnter }) {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  const go = useCallback(
    (id) => {
      setOpen(false);
      // Let the overlay start collapsing before the scroll takes over.
      window.setTimeout(() => scrollToSection(id, -40), open ? 260 : 0);
    },
    [open],
  );

  /* Scroll state: the bar materialises only once you have left the hero. */
  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.to(
        ".hdr__bg",
        {
          opacity: 1,
          backdropFilter: "blur(16px)",
          borderBottomColor: "rgba(255,255,255,0.07)",
          duration: 0.5,
          ease: "none",
        },
        0,
      )
        .to(
          ".hdr",
          {
            paddingTop: "0.85rem",
            paddingBottom: "0.85rem",
            duration: 0.5,
            ease: "none",
          },
          0,
        )
        .to(".hdr__logo", { scale: 0.9, duration: 0.5, ease: "none" }, 0)
        .to(".hdr__nav", { gap: "1.5rem", duration: 0.5, ease: "none" }, 0);

      ScrollTrigger.create({
        start: "top -80",
        end: 99999,
        onUpdate: (self) => {
          self.progress > 0 ? tl.play() : tl.reverse();
        },
        onToggle: (self) => {
          self.isActive ? tl.play() : tl.reverse();
        },
      });

      gsap.to(".hdr__progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          start: 0,
          end: () => document.body.scrollHeight - window.innerHeight,
          scrub: 0.3,
        },
      });

      // Active-section dot: each nav target owns a trigger spanning its own height.
      NAV.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (self.isActive) setActive(id);
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  /* Lock the page while the overlay is open — Lenis keeps its own scroll state. */
  useEffect(() => {
    if (open) {
      stopLenis();
      document.body.classList.add("is-locked");
    } else {
      startLenis();
      document.body.classList.remove("is-locked");
    }
    return () => {
      startLenis();
      document.body.classList.remove("is-locked");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="hdr" ref={rootRef}>
        <div className="hdr__bg" aria-hidden="true" />
        <span className="hdr__progress" aria-hidden="true" />
        <div className="shell hdr__inner">
          <a
            className="hdr__logo"
            href="#top"
            aria-label="MEETIKKO — back to top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("top");
            }}>
            {/* <span className="hdr__mark" aria-hidden="true"><i /><i /></span> */}
            <span className="hdr__word">Meetikko</span>
          </a>

          <nav className="hdr__nav" aria-label="Primary">
            {NAV.map((item) => (
              <a
                key={item.id}
                className="hdr__link"
                href={`#${item.id}`}
                data-active={active === item.id}
                aria-current={active === item.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}>
                <i aria-hidden="true" />
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hdr__right">
            <MagneticButton
              className="btn hdr__cta"
              onClick={onEnter}
              strength={14}
              innerStrength={7}>
              Get the app
            </MagneticButton>
            <button
              className="hdr__burger"
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}>
              {open ? "Close" : "Menu"}
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="menu" id="mobile-menu" {...overlayMotion}>
            <nav aria-label="Mobile">
              <ul className="menu__list">
                {NAV.map((item, i) => (
                  <motion.li
                    className="menu__item"
                    key={item.id}
                    initial={{ y: 44, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 24, opacity: 0 }}
                    transition={{
                      delay: 0.14 + i * 0.07,
                      duration: 0.7,
                      ease: [0.16, 1, 0.3, 1],
                    }}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item.id);
                      }}>
                      <span className="menu__num">0{i + 1}</span>
                      {item.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="menu__foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.42, duration: 0.6 }}>
              <MagneticButton
                className="btn"
                onClick={() => {
                  setOpen(false);
                  onEnter?.();
                }}>
                Get the app
              </MagneticButton>
              <p className="micro">18+ · Built on consent</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

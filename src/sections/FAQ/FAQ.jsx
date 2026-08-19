import { useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import './FAQ.css';

const QUESTIONS = [
  {
    q: 'What is Meetikko?',
    a: 'A connection app for adults. You match on interests and the energy you are actually in, then talk by message, voice or video — in that order, at whatever pace suits you.',
  },
  {
    q: 'Is it free to use?',
    a: 'Everything that matters is free: your profile, verification, browsing, matching and the first message. Voice and video minutes use coins. There is no subscription and no locked inbox.',
  },
  {
    q: 'Who can join?',
    a: 'Adults 18 and over, only. Every account has to pass a live selfie check before it can message anyone, and one person may hold one account.',
  },
  {
    q: 'How does matching actually work?',
    a: 'We compare the interests you choose, the values you mark as non-negotiable and the rhythm you keep — when you are awake, how you reply, what you return to. Nobody can pay to appear higher in your matches.',
  },
  {
    q: 'What are coins for?',
    a: 'Coins buy time on voice and video calls, and let you send a note to someone before you have matched. They are never required to read or reply to a message.',
  },
  {
    q: 'Can I get a refund on coins?',
    a: 'Coin purchases are non-refundable in general, with the honest exception: if a call failed or coins were deducted for something that did not work, contact support and we will return them.',
  },
  {
    q: 'Is my conversation private?',
    a: 'Messages are encrypted on your device and decrypted on theirs, so we cannot read them. We do not sell data, and you control who sees your location, photos and active status.',
  },
  {
    q: 'What if someone behaves badly?',
    a: 'Block or report from any profile or chat. Reports reach a human on the safety team, and the median time to a decision is under fifteen minutes. Serious violations end an account permanently.',
  },
  {
    q: 'How do I delete my account?',
    a: 'Settings, then Delete account. Your profile, photos, phone number and activity are removed from our servers — no retention period, no cooling-off window designed to change your mind.',
  },
];

export function FAQ() {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(0);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.faq__intro > *', {
        opacity: 0,
        y: 26,
        duration: 1,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      });
      gsap.from('.faq__item', {
        opacity: 0,
        y: 24,
        duration: 0.9,
        stagger: 0.05,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.faq__list', start: 'top 85%', once: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  /* Animate to the panel's natural height, then release it back to auto so the
     answer can still reflow if the viewport changes while it is open. */
  useIsomorphicLayoutEffect(() => {
    const panels = rootRef.current?.querySelectorAll('.faq__panel');
    if (!panels) return undefined;

    panels.forEach((panel, i) => {
      const isOpen = i === open;
      if (reduced) {
        gsap.set(panel, { height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 });
        return;
      }
      gsap.to(panel, {
        height: isOpen ? 'auto' : 0,
        opacity: isOpen ? 1 : 0,
        duration: 0.55,
        ease: 'expo.out',
        overwrite: true,
      });
    });
    return undefined;
  }, [open, reduced]);

  return (
    <section className="section faq" id="faq" ref={rootRef} aria-labelledby="faq-title">
      <div className="shell faq__grid">
        <div className="faq__intro">
          <p className="micro faq__eyebrow">
            <em aria-hidden="true" />
            15 — Straight answers
          </p>
          <h2 className="faq__title" id="faq-title">
            Questions
            <br />
            <em>worth asking</em>
          </h2>
          <p className="body">
            If something here reads like it was written by a legal team trying not
            to say anything, tell us and we will rewrite it.
          </p>
        </div>

        <ul className="faq__list">
          {QUESTIONS.map((item, i) => (
            <li className="faq__item" key={item.q}>
              <h3>
                <button
                  className="faq__q"
                  type="button"
                  aria-expanded={i === open}
                  aria-controls={`faq-panel-${i}`}
                  id={`faq-q-${i}`}
                  onClick={() => setOpen((prev) => (prev === i ? -1 : i))}
                >
                  <span>{item.q}</span>
                  <span className="faq__mark" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </button>
              </h3>
              <div
                className="faq__panel"
                id={`faq-panel-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                style={{ height: i === open ? 'auto' : 0, opacity: i === open ? 1 : 0 }}
              >
                <p>{item.a}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

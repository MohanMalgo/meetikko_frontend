import { scrollToSection } from '@/hooks/useLenis';
import { StoreButtons } from '@/components/StoreButtons/StoreButtons';
import './Footer.css';

const EXPLORE = [
  { label: 'The story', to: 'conversation' },
  { label: 'Vibe matcher', to: 'vibe-matcher' },
  { label: 'Features', to: 'features' },
  { label: 'Safety', to: 'safety' },
  { label: 'Love stories', to: 'stories' },
  { label: 'How it works', to: 'how-it-works' },
];

const COMPANY = [
  { label: 'Coins & payments', to: 'coins' },
  { label: 'FAQ', to: 'faq' },
  { label: 'Get the app', to: 'download' },
];

// Placeholder destinations — this is a design study, not a live product.
const LEGAL = ['Privacy policy', 'Terms of service', 'Cookie policy', 'Community guidelines', 'Safety tips', 'Account deletion'];

export function Footer() {
  return (
    <footer className="foot">
      <span className="foot__glow" aria-hidden="true" />
      <div className="shell foot__grid">
        <div className="foot__top">
          <div className="foot__brand">
            <p className="foot__word">Meetikko</p>
            <p className="foot__tag">
              A quieter way to meet someone — built for people who would rather be
              understood than ranked.
            </p>
            <StoreButtons size="sm" />
          </div>

          <div className="foot__cols">
            <nav className="foot__col" aria-label="Explore">
              <p className="micro foot__colHead">Explore</p>
              <ul>
                {EXPLORE.map((l) => (
                  <li key={l.label}>
                    <a
                      className="link-flow"
                      href={`#${l.to}`}
                      onClick={(e) => { e.preventDefault(); scrollToSection(l.to, -40); }}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="foot__col" aria-label="Product">
              <p className="micro foot__colHead">Product</p>
              <ul>
                {COMPANY.map((l) => (
                  <li key={l.label}>
                    <a
                      className="link-flow"
                      href={`#${l.to}`}
                      onClick={(e) => { e.preventDefault(); scrollToSection(l.to, -40); }}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="foot__col">
              <p className="micro foot__colHead">Legal</p>
              <ul>
                {LEGAL.map((l) => (
                  <li key={l}>
                    <span className="foot__pending">{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="foot__rule" aria-hidden="true" />

        <p className="foot__about">
          Meetikko brings adults together on real compatibility — shared interests,
          matching energy and mutual respect — rather than on who photographs best.
          Whether you are looking for a partner or simply a conversation worth
          staying up for, Meetikko is built to be a safe, verified and unhurried
          place to find it.
        </p>

        <div className="foot__bottom">
          <span className="foot__age">18+</span>
          <p className="micro foot__sig">
            <i className="foot__dot" aria-hidden="true" />
            Still listening
          </p>
          <p className="micro">© 2026 Meetikko — a fictional brand, built as a design study</p>
        </div>

        <p className="micro foot__disclaimer">
          Meetikko is a platform for adults to meet and connect. Always take care
          when talking to new people online, and meet in public the first time.
        </p>
      </div>
    </footer>
  );
}

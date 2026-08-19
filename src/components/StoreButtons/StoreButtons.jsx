import { Apple, Play } from 'lucide-react';
import './StoreButtons.css';

/**
 * Android ships first, iOS is honest about not being ready — the disabled state
 * is a real state here, not a placeholder waiting to be wired up.
 */
export function StoreButtons({ size = 'md', className = '' }) {
  return (
    <div className={`store store--${size} ${className}`}>
      <a
        className="store__btn store__btn--primary"
        href="#download"
        onClick={(e) => e.preventDefault()}
        aria-label="Get Meetikko on Google Play"
      >
        <Play size={20} strokeWidth={1.4} aria-hidden="true" />
        <span>
          <b>Get it on</b>
          Google Play
        </span>
      </a>

      <span className="store__btn store__btn--soon" aria-disabled="true">
        <Apple size={20} strokeWidth={1.4} aria-hidden="true" />
        <span>
          <b>Coming soon</b>
          App Store
        </span>
      </span>
    </div>
  );
}

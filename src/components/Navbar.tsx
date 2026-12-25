import { memo, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RoyalLogo } from './RoyalLogo';

interface NavbarProps {
  onBookClick: () => void;
  onNavigate?: (id: string) => void;
}

const NAV_LINKS = [
  { href: '#services', id: 'services', label: 'Services' },
  { href: '#grading', id: 'grading', label: 'Grading' },
  { href: '#portfolio', id: 'portfolio', label: 'Portfolio' },
  { href: '#contact', id: 'contact', label: 'Contact' },
];

function NavbarInner({ onBookClick, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleMobileAction = () => {
    setMenuOpen(false);
    onBookClick();
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    setMenuOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(id);
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#070709]/95 border-b border-[#D4AF37]/15 transform-gpu">
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, 'top')}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:rounded"
          aria-label="ROYAL EDITS Home"
        >
          <RoyalLogo size="md" />
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-8 text-[14px] text-[#A9A295]" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.id)}
              className="hover:text-[#EDD27B] transition-colors duration-200 whitespace-nowrap shrink-0 py-1 relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#D4AF37] hover:after:w-full after:transition-[width] after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 min-h-[40px] rounded-md bg-gold-metallic text-[#070709] text-[13px] font-semibold tracking-wide transition-transform duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Edit
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md royal-hairline text-[#F5F1E8] hover:text-[#EDD27B] transition-colors cursor-pointer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer (Android Touch Targets >= 44px) */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-[#0D0D11] border-b border-[#D4AF37]/20 px-5 pt-3 pb-5 shadow-2xl"
        >
          <nav className="flex flex-col divide-y divide-white/5" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.id)}
                className="py-3.5 min-h-[44px] flex items-center text-[15px] text-[#F5F1E8] hover:text-[#EDD27B] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={handleMobileAction}
            className="mt-4 w-full min-h-[48px] rounded-md bg-gold-metallic text-[#070709] text-[14px] font-semibold tracking-wide cursor-pointer"
          >
            Book Edit
          </button>
        </div>
      )}
    </header>
  );
}

export const Navbar = memo(NavbarInner);

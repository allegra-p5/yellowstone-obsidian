import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X } from 'lucide-react';

const publicLinks = [
  { label: 'Thesis', path: '/overview' },
  { label: 'Markets', path: '/market' },
  { label: 'Strategy', path: '/terms' },
  { label: 'Operations', path: '/team' }
];

function HexLogo({ size = 36 }) {
  return (
    <div style={{
      width: size, height: size,
      background: 'linear-gradient(135deg, #c5a44a, #a68b35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
    }}>
      <span style={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontWeight: 700, fontSize: size * 0.5, color: '#0a0a0a',
      }}>Y</span>
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  const isHome = location.pathname === '/';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
      scrolled || !isHome
        ? 'py-3 px-6 lg:px-10 bg-obsidian-950/95 backdrop-blur-xl border-b border-gold/[0.15]'
        : 'py-5 px-6 lg:px-12 bg-transparent'
    }`}>
      <div className="max-w-[1200px] mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <HexLogo size={36} />
          <span className="hidden sm:block font-display font-semibold text-cream text-lg tracking-[2px] uppercase">
            Yellowstone Fund
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-8">
          {publicLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`font-body text-[13px] font-medium tracking-[1.5px] uppercase transition-colors duration-300 ${
                location.pathname === link.path
                  ? 'text-gold'
                  : 'text-warm-gray hover:text-gold'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="hidden lg:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/dashboard" className="font-body text-[12px] font-medium tracking-[1.5px] uppercase text-warm-gray hover:text-gold transition-colors">
                Dashboard
              </Link>
              <button onClick={logout} className="font-body text-[12px] font-medium tracking-[1.5px] uppercase text-warm-gray/50 hover:text-warm-gray transition-colors">
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="font-body text-[12px] font-medium tracking-[1.5px] uppercase text-warm-gray hover:text-gold transition-colors">
                Sign In
              </Link>
              <Link to="/access" className="px-6 py-2.5 border border-gold text-gold font-body text-[12px] font-semibold tracking-[2px] uppercase hover:bg-gold hover:text-obsidian-950 transition-all duration-300">
                Investor Access
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 text-warm-gray hover:text-cream transition-colors"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden bg-obsidian-950/98 backdrop-blur-xl border-b border-gold/[0.15]">
          <div className="px-6 py-4 space-y-1">
            {publicLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className="block px-4 py-3 font-body text-[13px] font-medium tracking-[1.5px] uppercase text-warm-gray hover:text-gold transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-white/[0.06] mt-3 pt-3">
              {user ? (
                <>
                  <Link to="/dashboard" className="block px-4 py-3 font-body text-[13px] font-medium tracking-[1.5px] uppercase text-gold">
                    Dashboard
                  </Link>
                  <button onClick={logout} className="block px-4 py-3 font-body text-[13px] font-medium tracking-[1.5px] uppercase text-warm-gray/50">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-4 py-3 font-body text-[13px] font-medium tracking-[1.5px] uppercase text-warm-gray">
                    Sign In
                  </Link>
                  <Link to="/access" className="block px-4 py-3 font-body text-[13px] font-medium tracking-[1.5px] uppercase text-gold">
                    Investor Access
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export { HexLogo };

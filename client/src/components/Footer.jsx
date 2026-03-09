import { Link } from 'react-router-dom';
import { HexLogo } from './Navbar';

export default function Footer() {
  return (
    <footer className="bg-obsidian-950 border-t border-white/[0.06]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <HexLogo size={24} />
          <span className="font-display text-sm text-warm-gray">
            Yellowstone Fund
          </span>
        </div>
        <p className="text-[11px] text-warm-gray/50 font-body max-w-lg text-center md:text-right leading-relaxed">
          This material is for informational purposes only and does not constitute an offer to sell
          or solicitation of an offer to buy any securities. Past performance is not indicative of
          future results.
        </p>
      </div>
    </footer>
  );
}

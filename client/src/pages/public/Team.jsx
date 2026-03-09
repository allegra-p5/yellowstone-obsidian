import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Team() {
  return (
    <div>
      <section className="pt-32 pb-16" style={{
        background: 'linear-gradient(170deg, #0a0a0a 0%, #111111 100%)',
      }}>
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="section-label">The Team</div>
          <h1 className="font-display font-bold text-[clamp(36px,4vw,52px)] text-cream leading-[1.15] mb-4">
            Experienced Leadership, Systematic Execution
          </h1>
          <p className="font-body text-lg text-cream/65 max-w-[640px]">
            Institutional experience meets AI-powered operations.
          </p>
        </div>
      </section>

      {/* GP + Obsidian */}
      <section className="py-16" style={{
        background: 'linear-gradient(170deg, #0a0a0a 0%, #111111 100%)',
      }}>
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* GP */}
            <div className="p-10 bg-white/[0.03] border border-white/[0.08]">
              <div className="w-20 h-20 flex items-center justify-center font-display text-3xl font-bold text-obsidian-950 mb-6"
                style={{ background: 'linear-gradient(135deg, #c5a44a, #a68b35)' }}>
                GP
              </div>
              <h3 className="font-display text-2xl font-bold text-cream mb-1">General Partner</h3>
              <div className="font-body text-[13px] font-semibold text-gold tracking-wide mb-5">
                MANAGING PARTNER &amp; FUND MANAGER
              </div>
              <p className="font-body text-sm leading-[1.7] text-cream/60">
                [GP bio, track record, and multifamily experience to be provided.
                This section will feature their background, prior fund performance,
                and Eastern Idaho market expertise.]
              </p>
            </div>

            {/* Obsidian */}
            <div className="p-10 bg-white/[0.03] border border-white/[0.08]">
              <div className="w-20 h-20 flex items-center justify-center mb-6"
                style={{ background: 'linear-gradient(135deg, #1a3a5c, #2c5282)' }}>
                <div className="w-9 h-9"
                  style={{
                    background: 'linear-gradient(135deg, #c5a44a, #a68b35)',
                    clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                  }} />
              </div>
              <h3 className="font-display text-2xl font-bold text-cream mb-1">The Obsidian</h3>
              <div className="font-body text-[13px] font-semibold text-gold tracking-wide mb-5">
                AI OPERATIONS PLATFORM
              </div>
              <p className="font-body text-sm leading-[1.7] text-cream/60 mb-5">
                Five specialized AI systems providing institutional-grade analytical
                capacity across the full investment lifecycle.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['Acquisitions', 'Deal screening & underwriting'],
                  ['CFO', 'Fund economics & reporting'],
                  ['Asset Mgmt', 'Portfolio performance'],
                  ['Market Intel', 'Real-time data monitoring'],
                ].map(([name, role]) => (
                  <div key={name} className="px-3 py-2.5 bg-gold/[0.06] border border-gold/[0.12]">
                    <div className="font-body text-[12px] font-bold text-cream">{name}</div>
                    <div className="font-body text-[11px] text-warm-gray">{role}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operations detail */}
      <section className="py-16 bg-section-navy">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <h2 className="font-display font-bold text-2xl text-cream mb-8">AI Operations: Speed vs. Traditional</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { title: 'Deal Screening', time: '< 30 min', vs: '2-3 days', desc: 'Every opportunity scored against 10-point institutional criteria. Pricing matrices across multiple cap rate scenarios.' },
              { title: 'Market Intelligence', time: 'Real-time', vs: 'Quarterly reports', desc: 'Continuous monitoring of occupancy, rent growth, supply pipeline, and economic drivers across all target submarkets.' },
              { title: 'Financial Modeling', time: 'Minutes', vs: 'Days', desc: 'Institutional-grade proformas with sensitivity tables and waterfall distribution modeling.' },
              { title: 'Investor Reporting', time: '< 2 hours', vs: '2-3 days', desc: 'Automated quarterly reports with property-level detail, fund metrics, and capital account statements.' },
            ].map((c, i) => (
              <div key={i} className="p-8 bg-white/[0.04] border border-white/[0.08] hover:border-gold/30 transition-colors duration-300">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-display text-xl font-bold text-cream">{c.title}</h3>
                  <div className="px-3 py-1 bg-emerald-400/10 border border-emerald-400/20">
                    <span className="font-body text-[12px] font-bold text-emerald-400">{c.time}</span>
                  </div>
                </div>
                <p className="font-body text-sm leading-[1.7] text-cream/60 mb-4">{c.desc}</p>
                <div className="px-3 py-2 bg-gold/[0.06] border-l-2 border-gold">
                  <span className="font-body text-[12px] text-warm-gray">
                    Traditional: <span className="text-gold font-semibold">{c.vs}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-obsidian-950 text-center">
        <Link to="/access" className="btn-primary gap-2">
          Request Access <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

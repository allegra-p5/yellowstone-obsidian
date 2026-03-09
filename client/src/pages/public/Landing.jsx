import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

// Reusable fade-in on scroll
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function FadeIn({ children, delay = 0, className = '' }) {
  const [ref, visible] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(32px)',
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

// ─── HERO ───
function Hero() {
  const metrics = [
    { value: '$150M', label: 'Target Fund Size' },
    { value: '15-18%', label: 'Net IRR Target' },
    { value: '2.0x+', label: 'Target MOIC' },
    { value: '95%+', label: 'Market Occupancy' },
  ];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden" style={{
      background: 'linear-gradient(165deg, #0a0a0a 0%, #111111 40%, #142840 100%)',
    }}>
      {/* Geometric pattern */}
      <div className="geo-pattern absolute inset-0" />
      {/* Thermal glow */}
      <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(197,164,74,0.06) 0%, transparent 70%)' }} />
      <div className="absolute bottom-[-5%] left-[10%] w-[400px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(44,82,130,0.08) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-12 pt-36 pb-20 w-full">
        <FadeIn>
          <div className="inline-block px-4 py-1.5 mb-6 border border-gold/30 bg-gold/[0.06]">
            <span className="font-body text-[11px] font-semibold text-gold tracking-[3px] uppercase">
              Now Accepting Qualified Investors
            </span>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h1 className="font-display font-bold text-[clamp(42px,5.5vw,72px)] leading-[1.1] text-cream max-w-[800px] mb-6">
            Institutional Multifamily.{' '}
            <span className="text-gold">AI-Native</span> Operations.
          </h1>
        </FadeIn>

        <FadeIn delay={0.2}>
          <p className="font-body text-[19px] leading-[1.7] text-warm-gray max-w-[620px] mb-12">
            A $150M multifamily investment fund targeting high-growth Eastern Idaho markets
            with institutional rigor and AI-powered operational infrastructure. Built for
            transparency, engineered for returns.
          </p>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="flex flex-wrap gap-4 mb-20">
            <Link to="/overview" className="btn-primary gap-2">
              View Investment Thesis
            </Link>
            <Link to="/access" className="btn-secondary">
              Request Access
            </Link>
          </div>
        </FadeIn>

        {/* Metrics bar */}
        <FadeIn delay={0.4}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gold/[0.15]">
            {metrics.map((m, i) => (
              <div key={i} className="px-6 py-7 bg-obsidian-950/80 backdrop-blur-sm">
                <div className="stat-value">{m.value}</div>
                <div className="stat-label">{m.label}</div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── THESIS ───
function Thesis() {
  const points = [
    { icon: '📉', title: 'Supply Contracting', desc: 'Multifamily starts dropped 40%+ since 2023. New deliveries tapering through 2026-2027, setting up the next growth cycle for existing assets and early-stage development.' },
    { icon: '📈', title: 'Demand Structural', desc: '105% monthly premium to buy vs. rent. 3.4M single-family home shortage. Millennials and Gen Z represent core demand. Baby boomers downsizing add secondary demand.' },
    { icon: '🏔️', title: 'Eastern Idaho Thesis', desc: '95%+ occupancy rates, significant rent growth, and transformative economic catalysts: Idaho National Laboratory expansion, Oklo advanced nuclear, BYU-Idaho enrollment growth.' },
    { icon: '⚡', title: 'AI Operational Alpha', desc: 'Deal screening in minutes, not days. 24/7 market monitoring. Automated reporting. The operational infrastructure of a large fund at an emerging manager cost structure.' },
  ];

  return (
    <section id="thesis" className="bg-section-light py-24 lg:py-32">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <FadeIn>
          <div className="section-label">Investment Thesis</div>
          <h2 className="section-heading-dark max-w-[700px] mb-5">
            The Convergence of Structural Tailwinds
          </h2>
          <p className="section-body-dark mb-16">
            Supply is falling sharply, demand remains structurally strong, and pricing has reset
            from peak levels. The next 12-24 months represent a window to acquire and develop
            assets at attractive bases that will benefit as fundamentals tighten.
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {points.map((p, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="card-light-hover p-9 h-full">
                <div className="text-3xl mb-4">{p.icon}</div>
                <h3 className="font-display text-[22px] font-bold text-obsidian-950 mb-3">{p.title}</h3>
                <p className="font-body text-[15px] leading-[1.7] text-obsidian-600 m-0">{p.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── MARKETS ───
function Markets() {
  const markets = [
    { city: 'Idaho Falls', occ: '96.2%', occNum: 96.2, rentGrowth: '+4.8%', driver: 'INL / Oklo Nuclear', units: '~4,200', avgRent: '$1,150' },
    { city: 'Rexburg', occ: '97.1%', occNum: 97.1, rentGrowth: '+5.2%', driver: 'BYU-Idaho (28K students)', units: '~2,800', avgRent: '$985' },
    { city: 'Pocatello', occ: '95.4%', occNum: 95.4, rentGrowth: '+3.9%', driver: 'ISU / Regional Healthcare', units: '~3,100', avgRent: '$925' },
    { city: 'Twin Falls', occ: '95.8%', occNum: 95.8, rentGrowth: '+4.1%', driver: 'Ag-Tech / Distribution Hub', units: '~2,600', avgRent: '$1,050' },
  ];

  return (
    <section id="markets" className="bg-section-dark relative py-24 lg:py-32">
      <div className="gold-divider absolute top-0 left-0 right-0" />
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <FadeIn>
          <div className="section-label">Market Intelligence</div>
          <h2 className="section-heading-light max-w-[700px] mb-4">
            Eastern Idaho: The Opportunity
          </h2>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-gold/[0.08] border border-gold/20 mb-16">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(74,222,128,0.5)] animate-pulse-subtle" />
            <span className="font-body text-[11px] font-medium text-warm-gray tracking-wide">Live Market Data</span>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-gold/[0.12]">
          {markets.map((m, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="p-8 bg-obsidian-900/90 backdrop-blur-sm h-full hover:bg-navy-deep/30 transition-colors duration-300">
                <h3 className="font-display text-[22px] font-bold text-cream mb-5">{m.city}</h3>

                {/* Occupancy bar */}
                <div className="mb-5">
                  <div className="flex justify-between mb-2">
                    <span className="font-body text-[11px] text-warm-gray tracking-wide uppercase">Occupancy</span>
                    <span className="font-body text-[15px] font-bold text-emerald-400">{m.occ}</span>
                  </div>
                  <div className="h-[3px] bg-white/[0.06] rounded-sm">
                    <div className="h-full rounded-sm transition-all duration-1000"
                      style={{
                        width: `${m.occNum}%`,
                        background: 'linear-gradient(90deg, #c5a44a, #4ade80)',
                      }} />
                  </div>
                </div>

                {/* Stats */}
                {[
                  ['Rent Growth (YoY)', m.rentGrowth, 'text-gold'],
                  ['Avg. Rent', m.avgRent, 'text-cream'],
                  ['Total Units', m.units, 'text-cream'],
                ].map(([label, val, color]) => (
                  <div key={label} className="flex justify-between mb-2.5">
                    <span className="font-body text-[11px] text-warm-gray tracking-wide uppercase">{label}</span>
                    <span className={`font-body text-sm font-semibold ${color}`}>{val}</span>
                  </div>
                ))}

                {/* Driver */}
                <div className="mt-5 px-3 py-2 bg-gold/[0.08] border border-gold/[0.15]">
                  <span className="font-body text-[11px] text-warm-gray">
                    Key Driver: <span className="text-gold font-semibold">{m.driver}</span>
                  </span>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── STRATEGY ───
function Strategy() {
  const strategies = [
    { name: 'Core-Plus', allocation: '10-20%', irr: '8-12%', multiple: '1.3-1.5x', risk: 'Lower', desc: 'Stabilized, institutional-quality assets in strong markets. Steady cash flow with moderate upside.' },
    { name: 'Value-Add', allocation: '40-50%', irr: '13-18%', multiple: '1.6-2.0x', risk: 'Moderate', desc: 'Existing assets with identifiable upside: renovations, operational improvements, rent repositioning, RUBS.' },
    { name: 'Development', allocation: '30-40%', irr: '18-22%+', multiple: '2.0-2.5x', risk: 'Higher', desc: 'Ground-up multifamily in supply-constrained, high-demand markets. Highest return potential.' },
    { name: 'Opportunistic', allocation: '0-10%', irr: '20%+', multiple: '2.5x+', risk: 'Highest', desc: 'Distressed acquisitions and special situations from capital markets dislocation.' },
  ];

  return (
    <section id="strategy" className="bg-section-light py-24 lg:py-32">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <FadeIn>
          <div className="section-label">Investment Strategy</div>
          <h2 className="section-heading-dark max-w-[700px] mb-16">
            Diversified by Strategy, Unified by Discipline
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {strategies.map((s, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="bg-white border border-cream-dark overflow-hidden h-full flex flex-col hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] transition-shadow duration-300">
                {/* Header */}
                <div className="px-6 py-5 bg-obsidian-950 border-b-2 border-gold">
                  <h3 className="font-display text-xl font-bold text-cream m-0">{s.name}</h3>
                  <div className="font-body text-[12px] font-semibold text-gold tracking-wide mt-1">{s.allocation} of Fund</div>
                </div>
                {/* Body */}
                <div className="p-6 flex-1 flex flex-col">
                  <p className="font-body text-sm leading-relaxed text-obsidian-600 mb-5 flex-1">{s.desc}</p>
                  {[
                    ['Target IRR', s.irr],
                    ['Equity Multiple', s.multiple],
                    ['Risk Profile', s.risk],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between py-2 border-t border-cream-dark/60">
                      <span className="font-body text-[12px] text-warm-gray uppercase tracking-wide">{label}</span>
                      <span className="font-body text-sm font-bold text-obsidian-950">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── OPERATIONS ───
function Operations() {
  const capabilities = [
    { title: 'Deal Screening', time: '< 30 min', vs: '2-3 days', desc: 'Every opportunity scored against 10-point institutional criteria. Pricing matrices across multiple cap rate scenarios. Automated comparable analysis.' },
    { title: 'Market Intelligence', time: 'Real-time', vs: 'Quarterly reports', desc: 'Continuous monitoring of occupancy, rent growth, supply pipeline, and economic drivers across all target submarkets.' },
    { title: 'Financial Modeling', time: 'Minutes', vs: 'Days', desc: 'Institutional-grade proformas with per-property analysis, multi-variable sensitivity tables, and waterfall distribution modeling.' },
    { title: 'Investor Reporting', time: '< 2 hours', vs: '2-3 days', desc: 'Automated quarterly reports with property-level detail, fund performance metrics, and capital account statements.' },
  ];

  return (
    <section id="operations" className="bg-section-navy relative py-24 lg:py-32">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <FadeIn>
          <div className="section-label" style={{ color: '#d4b86a' }}>AI-Native Operations</div>
          <h2 className="section-heading-light max-w-[750px] mb-4">
            The Infrastructure of a Large Fund. The Agility of an Emerging Manager.
          </h2>
          <p className="section-body-light mb-16">
            AI-assisted analysis, GP-approved decisions. Our operational platform doesn't replace
            human judgment; it gives our team superhuman analytical capacity. Every output is
            reviewed, validated, and approved before action.
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {capabilities.map((c, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="p-9 bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm hover:border-gold/30 transition-colors duration-300">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-display text-[22px] font-bold text-cream m-0">{c.title}</h3>
                  <div className="px-3 py-1 bg-emerald-400/10 border border-emerald-400/20">
                    <span className="font-body text-[12px] font-bold text-emerald-400">{c.time}</span>
                  </div>
                </div>
                <p className="font-body text-sm leading-[1.7] text-cream/60 mb-4">{c.desc}</p>
                <div className="px-3 py-2 bg-gold/[0.06] border-l-2 border-gold">
                  <span className="font-body text-[12px] text-warm-gray">
                    Traditional timeline: <span className="text-gold font-semibold">{c.vs}</span>
                  </span>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.5}>
          <div className="mt-12 p-8 text-center border border-gold/20 bg-gold/[0.04]">
            <p className="font-display text-xl italic text-cream leading-relaxed m-0">
              "You're not just seeing a pitch. You're seeing exactly what your operational
              experience will look like. This portal demonstrates our process, not just our promises."
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── TERMS PREVIEW ───
function TermsPreview() {
  const terms = [
    ['Fund Size', '$150,000,000'],
    ['Capital Structure', '35% Equity / 65% Debt'],
    ['Fund Life', '5 Years + 2 Year Extension'],
    ['Preferred Return', '8% IRR'],
    ['Carried Interest', '20% Above Preferred Return'],
    ['Management Fee', '1.5-2.0% (Investment Period)'],
    ['GP Commitment', '5-10% of Total Equity'],
    ['Distribution Frequency', 'Quarterly (Post-Stabilization)'],
    ['Target Net IRR', '15-18% (Blended)'],
    ['Target Net MOIC', '2.0x+'],
  ];

  return (
    <section id="terms" className="bg-section-light py-24 lg:py-32">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <FadeIn>
          <div className="section-label">Fund Terms</div>
          <h2 className="section-heading-dark mb-16">Aligned Incentives, Institutional Structure</h2>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="max-w-[800px]">
            {terms.map(([label, val], i) => (
              <div key={i} className={`flex justify-between items-center py-[18px] ${i < terms.length - 1 ? 'border-b border-cream-dark' : ''}`}>
                <span className="font-body text-[15px] text-obsidian-600">{label}</span>
                <span className="font-display text-lg font-bold text-obsidian-950">{val}</span>
              </div>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="mt-12 p-8 bg-obsidian-950 flex items-center gap-5">
            <div className="w-12 h-12 min-w-[48px] flex items-center justify-center border border-gold text-gold text-xl">
              ⚖
            </div>
            <div>
              <div className="font-body text-sm font-bold text-cream mb-1">Five-Tier Distribution Waterfall</div>
              <div className="font-body text-[13px] text-warm-gray leading-relaxed">
                Return of Capital, then Preferred Return (8% IRR), then GP Catch-Up, then 80/20
                Profit Split to 15% IRR, then 70/30 Super Promote above second hurdle.
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── TEAM ───
function TeamSection() {
  return (
    <section id="team" className="py-24 lg:py-32" style={{
      background: 'linear-gradient(170deg, #0a0a0a 0%, #111111 100%)',
    }}>
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <FadeIn>
          <div className="section-label">The Team</div>
          <h2 className="section-heading-light max-w-[700px] mb-16">
            Experienced Leadership, Systematic Execution
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* GP */}
          <FadeIn delay={0.1}>
            <div className="p-10 bg-white/[0.03] border border-white/[0.08]">
              <div className="w-20 h-20 flex items-center justify-center font-display text-3xl font-bold text-obsidian-950 mb-6"
                style={{ background: 'linear-gradient(135deg, #c5a44a, #a68b35)' }}>
                GP
              </div>
              <h3 className="font-display text-2xl font-bold text-cream mb-1">General Partner</h3>
              <div className="font-body text-[13px] font-semibold text-gold tracking-wide mb-5">
                MANAGING PARTNER &amp; FUND MANAGER
              </div>
              <p className="font-body text-sm leading-[1.7] text-cream/60 m-0">
                [GP bio, track record, and multifamily experience to be provided.
                This section will feature their background, prior fund performance,
                and Eastern Idaho market expertise.]
              </p>
            </div>
          </FadeIn>

          {/* AI Ops */}
          <FadeIn delay={0.2}>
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
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── CTA ───
function CTA() {
  return (
    <section id="access" className="relative py-24 bg-obsidian-950">
      <div className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, rgba(197,164,74,0.06) 0%, transparent 60%)' }} />
      <div className="relative max-w-[700px] mx-auto px-6 text-center">
        <FadeIn>
          <h2 className="font-display font-bold text-[clamp(28px,3vw,42px)] text-cream leading-[1.2] mb-5">
            Explore the Opportunity
          </h2>
          <p className="font-body text-base leading-[1.7] text-warm-gray mb-10">
            Request access to our deal pipeline, interactive financial models, and sample
            investor reporting. See exactly what your operational experience will look like.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/access" className="btn-primary">
              Request Investor Access
            </Link>
            <Link to="/overview" className="btn-secondary">
              Read the Thesis
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── MAIN LANDING ───
export default function Landing() {
  return (
    <div>
      <Hero />
      <Thesis />
      <Markets />
      <Strategy />
      <Operations />
      <TermsPreview />
      <TeamSection />
      <CTA />
    </div>
  );
}

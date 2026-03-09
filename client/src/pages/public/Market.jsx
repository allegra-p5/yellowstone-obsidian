import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Market() {
  const markets = [
    { city: 'Idaho Falls', pop: '~160,000 MSA', occ: '96.2%', occNum: 96.2, rentGrowth: '+4.8%', avgRent: '$1,150', units: '~4,200', driver: 'INL / Oklo Nuclear', thesis: 'Primary target market. INL expansion creates sustained housing demand. Limited institutional multifamily supply. Strong rent growth trajectory.' },
    { city: 'Rexburg', pop: '~35,000', occ: '97.1%', occNum: 97.1, rentGrowth: '+5.2%', avgRent: '$985', units: '~2,800', driver: 'BYU-Idaho (28K students)', thesis: 'Student and workforce housing demand year-round. Extremely limited institutional supply. University provides recession-resistant demand base.' },
    { city: 'Pocatello', pop: '~57,000', occ: '95.4%', occNum: 95.4, rentGrowth: '+3.9%', avgRent: '$925', units: '~3,100', driver: 'ISU / Regional Healthcare', thesis: 'Most affordable market in the corridor. Growing healthcare sector. Value-add opportunities at attractive basis with strong yield potential.' },
    { city: 'Twin Falls', pop: '~50,000', occ: '95.8%', occNum: 95.8, rentGrowth: '+4.1%', avgRent: '$1,050', units: '~2,600', driver: 'Ag-Tech / Distribution Hub', thesis: 'Regional commercial hub. Growing technology presence. Diversified employment base with agricultural and manufacturing sectors.' },
  ];

  return (
    <div>
      {/* Header */}
      <section className="pt-32 pb-16 bg-section-dark relative">
        <div className="gold-divider absolute bottom-0 left-0 right-0" />
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="section-label">Market Intelligence</div>
          <h1 className="font-display font-bold text-[clamp(36px,4vw,52px)] text-cream leading-[1.15] mb-4">
            Eastern Idaho Markets
          </h1>
          <p className="font-body text-lg text-cream/65 max-w-[640px]">
            Multifamily fundamentals across the Idaho Falls, Rexburg, Pocatello, and Twin Falls corridor.
          </p>
        </div>
      </section>

      {/* Summary Stats */}
      <section className="bg-section-dark py-12">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-gold/[0.12]">
            {[
              ['95%+', 'Corridor Occupancy'],
              ['1.5-2%', 'Annual Pop Growth'],
              ['$4B+', 'INL Annual Budget'],
              ['28,000', 'BYU-Idaho Students'],
            ].map(([value, label], i) => (
              <div key={i} className="px-6 py-7 bg-obsidian-900/90 text-center">
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Individual Markets */}
      <section className="bg-section-dark py-16">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12 space-y-4">
          {markets.map((m, i) => (
            <div key={i} className="bg-white/[0.03] border border-white/[0.08] p-8 hover:border-gold/30 transition-colors duration-300">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-64 flex-shrink-0">
                  <h3 className="font-display text-2xl font-bold text-cream mb-1">{m.city}</h3>
                  <span className="font-body text-[12px] text-warm-gray">{m.pop}</span>

                  {/* Occupancy bar */}
                  <div className="mt-5">
                    <div className="flex justify-between mb-2">
                      <span className="font-body text-[11px] text-warm-gray tracking-wide uppercase">Occupancy</span>
                      <span className="font-body text-sm font-bold text-emerald-400">{m.occ}</span>
                    </div>
                    <div className="h-[3px] bg-white/[0.06] rounded-sm">
                      <div className="h-full rounded-sm" style={{
                        width: `${m.occNum}%`,
                        background: 'linear-gradient(90deg, #c5a44a, #4ade80)',
                      }} />
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    {[
                      ['Rent Growth', m.rentGrowth, 'text-gold'],
                      ['Avg. Rent', m.avgRent, 'text-cream'],
                      ['Total Units', m.units, 'text-cream'],
                    ].map(([label, val, color]) => (
                      <div key={label} className="flex justify-between">
                        <span className="font-body text-[11px] text-warm-gray tracking-wide uppercase">{label}</span>
                        <span className={`font-body text-sm font-semibold ${color}`}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1">
                  <p className="font-body text-sm leading-[1.7] text-cream/60 mb-4">{m.thesis}</p>
                  <div className="px-3 py-2 bg-gold/[0.06] border border-gold/[0.12] inline-block">
                    <span className="font-body text-[11px] text-warm-gray">
                      Key Driver: <span className="text-gold font-semibold">{m.driver}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* National Context */}
      <section className="bg-section-dark py-16">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <h2 className="font-display font-bold text-2xl text-cream mb-8">National Multifamily Context</h2>
          <div className="bg-white/[0.03] border border-white/[0.08] p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="font-display font-semibold text-gold mb-3">Supply Dynamics</h3>
                <p className="font-body text-sm leading-[1.7] text-cream/60">
                  National apartment construction starts dropped 40%+ between 2023 and 2025. The 500,000+ units
                  delivered in 2025 represent the peak of the current cycle. As deliveries taper through 2026-2027,
                  vacancy rates will continue declining and rent growth will accelerate.
                </p>
              </div>
              <div>
                <h3 className="font-display font-semibold text-gold mb-3">Demand Fundamentals</h3>
                <p className="font-body text-sm leading-[1.7] text-cream/60">
                  Structural demand drivers remain strong: 105% monthly premium to buy vs. rent, 3.4M single-family
                  home shortage, elevated mortgage rates, and $7T in outstanding mortgages below 4% keeping
                  existing owners in place. Wages have risen faster than rents for three consecutive years.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-section-dark py-16 text-center">
        <p className="font-body text-cream/50 mb-6">
          Request access for detailed submarket analytics, rent comps, and supply pipeline data.
        </p>
        <Link to="/access" className="btn-primary gap-2">
          Request Access <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

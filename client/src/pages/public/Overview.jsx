import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Overview() {
  return (
    <div>
      {/* Header */}
      <section className="pt-32 pb-20 bg-section-light">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="section-label">Investment Thesis</div>
          <h1 className="font-display font-bold text-[clamp(36px,4vw,52px)] text-obsidian-950 leading-[1.15] mb-6">
            Fund Overview
          </h1>
          <p className="font-display text-xl text-obsidian-600 leading-relaxed italic max-w-[700px]">
            A $150 million multifamily investment fund targeting Eastern Idaho's
            supply-constrained, high-growth corridor with institutional-grade
            AI-powered operations.
          </p>
        </div>
      </section>

      {/* Thesis */}
      <section className="py-20 bg-section-light">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <h2 className="font-display font-bold text-2xl text-obsidian-950 mb-8">Investment Thesis</h2>
          <div className="bg-white border border-cream-dark p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div>
                <h3 className="font-display font-semibold text-lg text-gold-dark mb-4">The Opportunity</h3>
                <p className="font-body text-obsidian-600 leading-relaxed mb-4">
                  Eastern Idaho represents a rare convergence: accelerating demand driven by INL expansion,
                  university growth, and healthcare buildout meets severely constrained supply with minimal
                  institutional competition. The corridor maintains 95%+ occupancy with strong rent growth
                  fundamentals.
                </p>
                <p className="font-body text-obsidian-600 leading-relaxed">
                  National multifamily construction starts dropped 40%+ between 2023 and 2025. As deliveries
                  taper through 2026-2027, existing assets and early-stage developments will benefit from
                  tightening fundamentals. This is the entry window.
                </p>
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg text-gold-dark mb-4">Our Edge</h3>
                <p className="font-body text-obsidian-600 leading-relaxed mb-4">
                  Local market knowledge combined with institutional-grade operations infrastructure.
                  The Obsidian platform delivers AI-powered deal screening, underwriting, and asset
                  management, giving this fund operational capabilities that typically require a team
                  of 15-20 analysts.
                </p>
                <p className="font-body text-obsidian-600 leading-relaxed">
                  Acquisitions at 60-75% of replacement cost provide a structural margin of safety.
                  Value-add repositioning and RUBS implementation drive NOI growth well above
                  market averages.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fund Terms Grid */}
      <section className="py-20 bg-section-light">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <h2 className="font-display font-bold text-2xl text-obsidian-950 mb-8">Fund Structure</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              ['Fund Size', '$150,000,000'],
              ['Target Net IRR', '15-18%'],
              ['Target MOIC', '2.0x+'],
              ['Fund Term', '7-10 Years'],
              ['Cash-on-Cash', '6-10%'],
              ['Preferred Return', '7-9%'],
            ].map(([label, value], i) => (
              <div key={i} className="bg-white border border-cream-dark p-6">
                <span className="font-body text-[11px] text-warm-gray uppercase tracking-[2px]">{label}</span>
                <div className="font-display font-bold text-2xl text-obsidian-950 mt-2">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Strategy Allocation */}
      <section className="py-20 bg-section-light">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <h2 className="font-display font-bold text-2xl text-obsidian-950 mb-8">Strategy Allocation</h2>
          <div className="space-y-3">
            {[
              { strategy: 'Value-Add', pct: '40-50%', irr: '13-18% IRR', desc: 'Renovations, RUBS, operational improvements' },
              { strategy: 'Development', pct: '30-40%', irr: '18-22% IRR', desc: 'Ground-up in supply-constrained submarkets' },
              { strategy: 'Core-Plus', pct: '10-20%', irr: '8-12% IRR', desc: 'Stabilized assets for cash flow' },
              { strategy: 'Opportunistic', pct: '0-10%', irr: '20%+ IRR', desc: 'Distressed and special situations' },
            ].map((s, i) => (
              <div key={i} className="bg-white border border-cream-dark p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="font-display font-bold text-obsidian-950 text-lg w-32">{s.strategy}</div>
                  <div className="font-body text-obsidian-600 text-sm">{s.desc}</div>
                </div>
                <div className="flex items-center gap-6 flex-shrink-0">
                  <span className="font-body text-sm text-warm-gray">{s.pct}</span>
                  <span className="font-body text-sm text-gold font-semibold">{s.irr}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-section-light text-center">
        <p className="font-body text-obsidian-600 mb-6">
          Interested in learning more? Request access to view the full deal pipeline and financial models.
        </p>
        <Link to="/access" className="btn-primary gap-2">
          Request Access <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

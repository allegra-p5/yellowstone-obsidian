import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Terms() {
  const terms = [
    ['Fund Size', '$150,000,000'],
    ['Vehicle', 'Limited Partnership (LP)'],
    ['Capital Structure', '35% Equity / 65% Debt'],
    ['Primary Strategy', 'Multifamily Development & Acquisition'],
    ['Target Markets', 'Eastern Idaho (Idaho Falls, Rexburg, Pocatello)'],
    ['Investment Period', '2-3 years'],
    ['Fund Term', '5 Years + 2 Year Extension'],
    ['Target Investments', '8-15 deals'],
    ['Average Deal Size', '$10M-$25M equity per deal'],
    ['GP Commitment', '5-10% of total equity'],
    ['Management Fee', '1.5-2.0% (Investment Period); 1.0-1.5% (Post-Investment)'],
    ['Preferred Return', '8% IRR'],
    ['Carried Interest', '20% above preferred return'],
    ['Distribution Frequency', 'Quarterly (post-stabilization)'],
    ['Target Net IRR', '15-18% (blended)'],
    ['Target Net MOIC', '2.0x+'],
    ['Target Cash-on-Cash', '6-10% (post-stabilization)'],
  ];

  return (
    <div>
      <section className="pt-32 pb-20 bg-section-light">
        <div className="max-w-[900px] mx-auto px-6 lg:px-12">
          <div className="section-label">Fund Structure</div>
          <h1 className="font-display font-bold text-[clamp(36px,4vw,52px)] text-obsidian-950 leading-[1.15] mb-6">
            Fund Terms
          </h1>
          <p className="font-body text-lg text-obsidian-600 max-w-[640px]">
            Key terms and structure for the Yellowstone Fund.
          </p>
        </div>
      </section>

      {/* Terms table */}
      <section className="py-16 bg-section-light">
        <div className="max-w-[900px] mx-auto px-6 lg:px-12">
          <div className="max-w-[800px]">
            {terms.map(([label, val], i) => (
              <div key={i} className={`flex justify-between items-center py-[18px] ${i < terms.length - 1 ? 'border-b border-cream-dark' : ''}`}>
                <span className="font-body text-[15px] text-obsidian-600">{label}</span>
                <span className="font-display text-base font-bold text-obsidian-950 text-right">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Waterfall */}
      <section className="py-16 bg-section-light">
        <div className="max-w-[900px] mx-auto px-6 lg:px-12">
          <h2 className="font-display font-bold text-2xl text-obsidian-950 mb-8">Distribution Waterfall</h2>
          <div className="space-y-3">
            {[
              { tier: 'Tier 1', name: 'Return of Capital', desc: 'All distributions first return 100% of contributed capital to LPs and GP pro rata.' },
              { tier: 'Tier 2', name: 'Preferred Return', desc: 'Distributions to LPs until they receive their preferred return (8% IRR) on invested capital.' },
              { tier: 'Tier 3', name: 'GP Catch-Up', desc: 'Distributions to GP until proportionate carried interest is achieved on Tiers 1 and 2.' },
              { tier: 'Tier 4', name: 'Profit Split (80/20)', desc: 'Remaining profits split 80% LP / 20% GP until second hurdle (15% IRR).' },
              { tier: 'Tier 5', name: 'Super Promote', desc: 'Profits above the second hurdle split 70/30 or 65/35 (LP/GP).' },
            ].map((tier, i) => (
              <div key={i} className="bg-white border border-cream-dark p-6 flex items-start gap-5">
                <div className="w-16 flex-shrink-0">
                  <span className="font-body text-[11px] font-semibold uppercase tracking-[2px] text-gold">{tier.tier}</span>
                </div>
                <div>
                  <div className="font-display font-bold text-obsidian-950 text-sm mb-1">{tier.name}</div>
                  <p className="font-body text-obsidian-600 text-sm m-0">{tier.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 bg-section-light">
        <div className="max-w-[900px] mx-auto px-6 lg:px-12">
          <div className="p-6 bg-obsidian-950/[0.03] border border-cream-dark">
            <p className="font-body text-obsidian-600/50 text-xs leading-relaxed m-0">
              The terms presented above are indicative and subject to change. Final terms will be defined
              in the Limited Partnership Agreement (LPA). This does not constitute an offer to sell or
              solicitation of an offer to buy any securities. Securities offered only to qualified investors
              pursuant to applicable exemptions from registration requirements.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 bg-section-light text-center">
        <Link to="/access" className="btn-primary gap-2">
          Request Full Terms <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/client';
import { MessageSquare, TrendingUp, FileText, BarChart3 } from 'lucide-react';

const agents = [
  { id: 'atlas', name: 'Atlas', role: 'Chief Strategy Officer', desc: 'Fund strategy, portfolio construction, and high-level decision support.', color: '#c5a44a' },
  { id: 'acquisitions', name: 'Acquisitions', role: 'Deal Screening & Underwriting', desc: 'Automated deal scoring, pricing matrices, and comparable analysis.', color: '#4a90d9' },
  { id: 'cfo', name: 'CFO', role: 'Fund Economics', desc: 'Waterfall modeling, fee calculations, capital account management.', color: '#4ade80' },
  { id: 'asset-management', name: 'Asset Mgmt', role: 'Portfolio Performance', desc: 'Property-level NOI tracking, renovation progress, and operational KPIs.', color: '#e8734a' },
  { id: 'market-intel', name: 'Market Intel', role: 'Research & Data', desc: 'Real-time occupancy, rent growth, supply pipeline, and economic indicators.', color: '#a78bfa' },
  { id: 'investor-relations', name: 'Investor Relations', role: 'LP Communications', desc: 'Quarterly reports, capital statements, and investor Q&A support.', color: '#f472b6' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    api.getFundMetrics().then(setMetrics).catch(() => {});
  }, []);

  const fundStats = metrics ? [
    { label: 'Total AUM', value: metrics.total_aum || '$150M' },
    { label: 'Active Deals', value: metrics.active_deals || '3' },
    { label: 'Net IRR', value: metrics.net_irr || '16.2%' },
    { label: 'MOIC', value: metrics.moic || '1.8x' },
  ] : [
    { label: 'Total AUM', value: '$150M' },
    { label: 'Active Deals', value: '3' },
    { label: 'Net IRR', value: '16.2%' },
    { label: 'MOIC', value: '1.8x' },
  ];

  return (
    <div className="pt-24 pb-16 bg-obsidian-950 min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-10">
          <div className="section-label">The Obsidian</div>
          <h1 className="font-display font-bold text-3xl text-cream mb-2">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="font-body text-warm-gray">Fund operations dashboard and AI agent access.</p>
        </div>

        {/* Fund metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-gold/[0.12] mb-12">
          {fundStats.map((s, i) => (
            <div key={i} className="px-6 py-6 bg-obsidian-900/90">
              <div className="stat-label mb-1">{s.label}</div>
              <div className="stat-value text-2xl">{s.value}</div>
            </div>
          ))}
        </div>

        {/* AI Agents */}
        <div className="mb-12">
          <h2 className="font-display font-bold text-xl text-cream mb-6">AI Operations Team</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <Link
                key={agent.id}
                to={`/chat/${agent.id}`}
                className="group p-6 bg-white/[0.03] border border-white/[0.08] hover:border-gold/30 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center font-display font-bold text-obsidian-950 text-sm"
                    style={{ backgroundColor: agent.color }}>
                    {agent.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-cream group-hover:text-gold transition-colors">
                      {agent.name}
                    </h3>
                    <div className="font-body text-[11px] text-gold tracking-wide uppercase mb-2">{agent.role}</div>
                    <p className="font-body text-[13px] text-warm-gray/70 leading-relaxed">{agent.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="font-display font-bold text-xl text-cream mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: MessageSquare, label: 'Chat with Atlas', to: '/chat/atlas' },
              { icon: TrendingUp, label: 'Deal Pipeline', to: '/chat/acquisitions' },
              { icon: FileText, label: 'Fund Documents', to: '/chat/cfo' },
              { icon: BarChart3, label: 'Market Data', to: '/chat/market-intel' },
            ].map((action, i) => (
              <Link
                key={i}
                to={action.to}
                className="flex items-center gap-3 p-4 bg-white/[0.03] border border-white/[0.08] hover:border-gold/30 transition-colors duration-300"
              >
                <action.icon size={18} className="text-gold flex-shrink-0" />
                <span className="font-body text-sm text-cream">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

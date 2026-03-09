import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function RequestAccess() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', company: '', type: '', commitment: '', message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 pt-20 bg-obsidian-950">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-gold" />
          </div>
          <h2 className="font-display font-bold text-2xl text-cream mb-4">Request Received</h2>
          <p className="font-body text-warm-gray leading-relaxed mb-8">
            Thank you for your interest in Yellowstone Fund. We will review your request
            and reach out within 48 hours with next steps.
          </p>
          <Link to="/" className="btn-secondary">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-16 bg-obsidian-950 min-h-screen">
      <div className="max-w-2xl mx-auto px-6">
        <div className="section-label">Investor Access</div>
        <h1 className="font-display font-bold text-3xl text-cream mb-4">Request Access</h1>
        <p className="font-body text-warm-gray mb-10">
          Complete the form below to request access to the Yellowstone Fund investor portal.
          Qualified investors will receive login credentials to view the full deal pipeline,
          financial models, and LP reporting suite.
        </p>

        <form onSubmit={handleSubmit} className="bg-white/[0.03] border border-white/[0.08] p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-body text-[11px] font-semibold text-warm-gray uppercase tracking-[2px] mb-2">Full Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field" required />
            </div>
            <div>
              <label className="block font-body text-[11px] font-semibold text-warm-gray uppercase tracking-[2px] mb-2">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field" required />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-body text-[11px] font-semibold text-warm-gray uppercase tracking-[2px] mb-2">Company / Family Office</label>
              <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="input-field" />
            </div>
            <div>
              <label className="block font-body text-[11px] font-semibold text-warm-gray uppercase tracking-[2px] mb-2">Investor Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field" required>
                <option value="">Select...</option>
                <option value="accredited">Accredited Individual</option>
                <option value="family_office">Family Office</option>
                <option value="ria">RIA / Wealth Manager</option>
                <option value="institutional">Institutional</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-body text-[11px] font-semibold text-warm-gray uppercase tracking-[2px] mb-2">Anticipated Commitment Range</label>
            <select value={form.commitment} onChange={(e) => setForm({ ...form, commitment: e.target.value })}
              className="input-field">
              <option value="">Select...</option>
              <option value="250k-500k">$250K - $500K</option>
              <option value="500k-1m">$500K - $1M</option>
              <option value="1m-5m">$1M - $5M</option>
              <option value="5m-10m">$5M - $10M</option>
              <option value="10m+">$10M+</option>
            </select>
          </div>

          <div>
            <label className="block font-body text-[11px] font-semibold text-warm-gray uppercase tracking-[2px] mb-2">Message (Optional)</label>
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="input-field min-h-[100px] resize-none"
              placeholder="Any questions or context you'd like to share..." />
          </div>

          <button type="submit" className="btn-primary w-full justify-center">
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
}

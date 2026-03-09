require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool, testConnection } = require('../config/database');

async function initDatabase() {
  console.log('Initializing Obsidian database...');

  const connected = await testConnection();
  if (!connected) {
    console.error('Cannot connect to database. Check DATABASE_URL.');
    process.exit(1);
  }

  const client = await pool.connect();

  try {
    // Run schema
    console.log('Creating tables...');
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);
    console.log('Tables created.');

    // Seed admin user (Freddie Botur, GP)
    console.log('Seeding admin user...');
    const adminEmail = 'freddie@yellowstonefund1.com';
    const existing = await client.query('SELECT id FROM users WHERE email = $1', [adminEmail]);

    if (existing.rows.length === 0) {
      const passwordHash = await bcrypt.hash('changeme123', 12);
      await client.query(
        `INSERT INTO users (email, password_hash, name, role, company)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminEmail, passwordHash, 'Freddie Botur', 'admin', 'Yellowstone Fund']
      );
      console.log('Admin user created: freddie@yellowstonefund1.com (password: changeme123)');
      console.log('CHANGE THIS PASSWORD IMMEDIATELY after first login.');
    } else {
      console.log('Admin user already exists.');
    }

    // Seed initial fund metrics
    console.log('Seeding fund metrics...');
    const metricsExist = await client.query('SELECT id FROM fund_metrics LIMIT 1');
    if (metricsExist.rows.length === 0) {
      await client.query(
        `INSERT INTO fund_metrics (fund_size, total_equity, total_debt)
         VALUES (150000000, 52500000, 97500000)`
      );
      console.log('Initial fund metrics seeded.');
    }

    // Seed knowledge base documents for each agent
    console.log('Seeding agent knowledge base...');
    const knowledgeExists = await client.query('SELECT id FROM knowledge_documents LIMIT 1');
    if (knowledgeExists.rows.length === 0) {
      const knowledgeDocs = [
        {
          agent_id: 'atlas',
          title: 'Fund Structure and Strategy',
          content: `Yellowstone Fund is a $150M multifamily investment fund. Structure: 35% equity ($52.5M) / 65% debt ($97.5M). Fund life: 5+2 years. Target markets: Eastern Idaho (Idaho Falls, Rexburg, Pocatello).

Strategy allocation: Core-Plus 10-20%, Value-Add 40-50%, Development 30-40%, Opportunistic 0-10%.

Return targets: 15-18% net IRR to LPs, 1.8-2.2x net equity multiple, 6-10% cash-on-cash post-stabilization.

GP/LP structure: 5-10% GP commitment, 7-9% preferred return, 20% carry above pref, 80/20 LP/GP split to 15% IRR, 70/30 above second hurdle.`,
          priority: 10
        },
        {
          agent_id: 'market_intelligence',
          title: 'Eastern Idaho Market Overview',
          content: `Eastern Idaho multifamily market fundamentals (as of February 2026):

Idaho Falls MSA: ~160,000 population, 1.5-2% annual growth. Major employers: Idaho National Laboratory (6,000+ employees, $4B+ annual budget, expanding), Eastern Idaho Regional Medical Center, City of Idaho Falls.

Rexburg: ~35,000 population, BYU-Idaho enrollment ~28,000. Student housing demand is year-round. Limited institutional multifamily supply.

Pocatello: ~57,000 population, Idaho State University. More affordable than Idaho Falls, growing healthcare sector.

Key metrics across corridor: 95%+ occupancy rates, strong rent growth, limited institutional competition, affordable cost of living (40-50% below Boise). New supply pipeline is constrained by construction costs and limited developer activity.`,
          priority: 10
        },
        {
          agent_id: 'acquisitions',
          title: 'My Neighborhood Rentals Portfolio',
          content: `Initial pipeline deal: My Neighborhood Rentals (MNR) portfolio acquisition.

Portfolio: BTR/multifamily properties across Idaho Falls, Rexburg, and Pocatello. Unit count requires verification (850-990 unit range creates significant valuation variance of $35-57M).

Key underwriting considerations: Unit count verification is highest-priority due diligence item. Cap rate assumptions: 5.5-6.5% range depending on asset quality and location. Property tax reassessment on acquisition. Insurance cost escalation in Idaho market. RUBS implementation opportunity across portfolio.

Deal screening: Must meet 15%+ levered IRR for value-add, breakeven occupancy below 85%, DSCR 1.25x+.`,
          priority: 10
        },
        {
          agent_id: 'investor_relations',
          title: 'Fundraising and LP Engagement',
          content: `Fundraising environment: Cycles average 16-20 months (up from 11 months in 2022). Differentiation is critical.

LP priorities (2025-2026): DPI is 2.5x more important than three years ago. 80% expect asset-level performance data. Operational expertise prioritized over financial engineering. Co-investment access is a top differentiator. 24/7 self-service access expected. ILPA 2.0 reporting mandatory 2026.

The Obsidian portal differentiator: "You're not just seeing a pitch; you're seeing exactly what your operational experience will look like." Demonstrate AI operations through implementation, not claims. Portal adoption increases from 20% to 60%+ with professional platforms.

AI positioning: Follow the credibility framework. Comprehensible, credible, feasible claims only. Show outputs, not process. Frame as operational infrastructure, not a gimmick.`,
          priority: 10
        }
      ];

      for (const doc of knowledgeDocs) {
        await client.query(
          `INSERT INTO knowledge_documents (agent_id, title, content, priority)
           VALUES ($1, $2, $3, $4)`,
          [doc.agent_id, doc.title, doc.content, doc.priority]
        );
      }
      console.log(`Seeded ${knowledgeDocs.length} knowledge documents.`);
    }

    console.log('\nDatabase initialization complete.');
    console.log('Admin login: freddie@yellowstonefund1.com');
    console.log('Temp password: changeme123');

  } catch (err) {
    console.error('Initialization error:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

initDatabase();

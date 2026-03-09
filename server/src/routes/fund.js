const express = require('express');
const { query } = require('../config/database');
const { requireAuth, requireRole, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// ──────────────────────────────────────────────
// FUND METRICS (public summary + detailed for auth users)
// ──────────────────────────────────────────────

// GET /api/fund/metrics - fund-level summary
router.get('/metrics', optionalAuth, async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM fund_metrics ORDER BY as_of_date DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      return res.json({
        metrics: {
          fund_size: 150000000,
          total_equity: 52500000,
          total_debt: 97500000,
          deployed_capital: 0,
          remaining_capital: 52500000,
          fund_irr_gross: null,
          fund_irr_net: null,
          fund_moic: null,
          total_distributions: 0,
          active_properties: 0,
          total_units: 0,
          avg_occupancy: null,
          as_of_date: new Date().toISOString()
        }
      });
    }

    if (!req.user) {
      const m = result.rows[0];
      return res.json({
        metrics: {
          fund_size: m.fund_size,
          active_properties: m.active_properties,
          total_units: m.total_units,
          target_markets: 'Eastern Idaho'
        }
      });
    }

    res.json({ metrics: result.rows[0] });
  } catch (err) {
    console.error('Fund metrics error:', err);
    res.status(500).json({ error: 'Failed to fetch fund metrics' });
  }
});

// PUT /api/fund/metrics - update fund metrics (admin only)
router.put('/metrics', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const {
      fund_size, total_equity, total_debt, deployed_capital, remaining_capital,
      fund_irr_gross, fund_irr_net, fund_moic, total_distributions,
      active_properties, total_units, avg_occupancy
    } = req.body;

    const result = await query(
      `INSERT INTO fund_metrics (
        fund_size, total_equity, total_debt, deployed_capital, remaining_capital,
        fund_irr_gross, fund_irr_net, fund_moic, total_distributions,
        active_properties, total_units, avg_occupancy
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [fund_size, total_equity, total_debt, deployed_capital, remaining_capital,
       fund_irr_gross, fund_irr_net, fund_moic, total_distributions,
       active_properties, total_units, avg_occupancy]
    );

    res.json({ metrics: result.rows[0] });
  } catch (err) {
    console.error('Update metrics error:', err);
    res.status(500).json({ error: 'Failed to update metrics' });
  }
});

// ──────────────────────────────────────────────
// DEALS
// ──────────────────────────────────────────────

router.get('/deals', requireAuth, async (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM deals';
    const params = [];

    if (status) {
      sql += ' WHERE status = $1';
      params.push(status);
    }

    if (req.user.role === 'prospect') {
      sql = `SELECT id, name, market, strategy, status, total_units, 
             target_irr, target_moic, created_at FROM deals`;
      if (status) {
        sql += ' WHERE status = $1';
      }
    }

    sql += ' ORDER BY created_at DESC';
    const result = await query(sql, params);
    res.json({ deals: result.rows });
  } catch (err) {
    console.error('List deals error:', err);
    res.status(500).json({ error: 'Failed to fetch deals' });
  }
});

router.get('/deals/:id', requireAuth, async (req, res) => {
  try {
    const dealResult = await query('SELECT * FROM deals WHERE id = $1', [req.params.id]);
    if (dealResult.rows.length === 0) {
      return res.status(404).json({ error: 'Deal not found' });
    }
    const propResult = await query(
      'SELECT * FROM properties WHERE deal_id = $1 ORDER BY name',
      [req.params.id]
    );
    res.json({ deal: dealResult.rows[0], properties: propResult.rows });
  } catch (err) {
    console.error('Deal detail error:', err);
    res.status(500).json({ error: 'Failed to fetch deal' });
  }
});

router.post('/deals', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const {
      name, market, submarket, strategy, status = 'pipeline',
      total_units, purchase_price, total_project_cost, equity_required,
      target_irr, target_moic, target_coc, going_in_cap, exit_cap,
      hold_period_years, description, notes
    } = req.body;

    const result = await query(
      `INSERT INTO deals (
        name, market, submarket, strategy, status,
        total_units, purchase_price, total_project_cost, equity_required,
        target_irr, target_moic, target_coc, going_in_cap, exit_cap,
        hold_period_years, description, notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [name, market, submarket, strategy, status,
       total_units, purchase_price, total_project_cost, equity_required,
       target_irr, target_moic, target_coc, going_in_cap, exit_cap,
       hold_period_years, description, notes]
    );
    res.status(201).json({ deal: result.rows[0] });
  } catch (err) {
    console.error('Create deal error:', err);
    res.status(500).json({ error: 'Failed to create deal' });
  }
});

router.put('/deals/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const fields = req.body;
    const setClauses = [];
    const values = [];
    let idx = 1;

    for (const [key, value] of Object.entries(fields)) {
      setClauses.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    setClauses.push(`updated_at = NOW()`);
    values.push(req.params.id);

    const result = await query(
      `UPDATE deals SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Deal not found' });
    }
    res.json({ deal: result.rows[0] });
  } catch (err) {
    console.error('Update deal error:', err);
    res.status(500).json({ error: 'Failed to update deal' });
  }
});

// ──────────────────────────────────────────────
// PROPERTIES
// ──────────────────────────────────────────────

router.get('/properties', requireAuth, async (req, res) => {
  try {
    const result = await query(
      `SELECT p.*, d.name as deal_name, d.strategy 
       FROM properties p 
       LEFT JOIN deals d ON p.deal_id = d.id 
       ORDER BY p.name`
    );
    res.json({ properties: result.rows });
  } catch (err) {
    console.error('List properties error:', err);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

router.post('/properties', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const {
      deal_id, name, address, city, state, zip, units, year_built,
      building_type, current_occupancy, current_noi, market_value, notes
    } = req.body;

    const result = await query(
      `INSERT INTO properties (
        deal_id, name, address, city, state, zip, units, year_built,
        building_type, current_occupancy, current_noi, market_value, notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *`,
      [deal_id, name, address, city, state, zip, units, year_built,
       building_type, current_occupancy, current_noi, market_value, notes]
    );
    res.status(201).json({ property: result.rows[0] });
  } catch (err) {
    console.error('Create property error:', err);
    res.status(500).json({ error: 'Failed to create property' });
  }
});

// ──────────────────────────────────────────────
// LP ACCOUNTS
// ──────────────────────────────────────────────

router.get('/lp-account', requireAuth, requireRole('lp', 'admin'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM lp_accounts WHERE user_id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No LP account found' });
    }
    res.json({ account: result.rows[0] });
  } catch (err) {
    console.error('LP account error:', err);
    res.status(500).json({ error: 'Failed to fetch LP account' });
  }
});

router.get('/lp-accounts', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const result = await query(
      `SELECT la.*, u.name, u.email, u.company 
       FROM lp_accounts la 
       JOIN users u ON la.user_id = u.id 
       ORDER BY la.commitment DESC`
    );
    res.json({ accounts: result.rows });
  } catch (err) {
    console.error('LP accounts list error:', err);
    res.status(500).json({ error: 'Failed to fetch LP accounts' });
  }
});

// ──────────────────────────────────────────────
// CAPITAL CALLS & DISTRIBUTIONS
// ──────────────────────────────────────────────

router.get('/capital-calls', requireAuth, requireRole('lp', 'admin'), async (req, res) => {
  try {
    let sql, params;
    if (req.user.role === 'admin') {
      sql = `SELECT cc.*, u.name as lp_name FROM capital_calls cc 
             JOIN lp_accounts la ON cc.lp_account_id = la.id 
             JOIN users u ON la.user_id = u.id 
             ORDER BY cc.call_date DESC`;
      params = [];
    } else {
      sql = `SELECT cc.* FROM capital_calls cc 
             JOIN lp_accounts la ON cc.lp_account_id = la.id 
             WHERE la.user_id = $1 
             ORDER BY cc.call_date DESC`;
      params = [req.user.id];
    }
    const result = await query(sql, params);
    res.json({ capitalCalls: result.rows });
  } catch (err) {
    console.error('Capital calls error:', err);
    res.status(500).json({ error: 'Failed to fetch capital calls' });
  }
});

router.get('/distributions', requireAuth, requireRole('lp', 'admin'), async (req, res) => {
  try {
    let sql, params;
    if (req.user.role === 'admin') {
      sql = `SELECT d.*, u.name as lp_name FROM distributions d 
             JOIN lp_accounts la ON d.lp_account_id = la.id 
             JOIN users u ON la.user_id = u.id 
             ORDER BY d.distribution_date DESC`;
      params = [];
    } else {
      sql = `SELECT d.* FROM distributions d 
             JOIN lp_accounts la ON d.lp_account_id = la.id 
             WHERE la.user_id = $1 
             ORDER BY d.distribution_date DESC`;
      params = [req.user.id];
    }
    const result = await query(sql, params);
    res.json({ distributions: result.rows });
  } catch (err) {
    console.error('Distributions error:', err);
    res.status(500).json({ error: 'Failed to fetch distributions' });
  }
});

module.exports = router;

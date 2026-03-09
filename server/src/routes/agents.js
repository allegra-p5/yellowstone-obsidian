const express = require('express');
const { query } = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');
const { listAgents, getAgent } = require('../config/agents');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const agents = listAgents();
  if (req.user.role === 'admin') {
    return res.json({ agents });
  }
  const publicAgents = agents.filter(a =>
    ['atlas', 'market_intelligence', 'investor_relations'].includes(a.id)
  );
  res.json({ agents: publicAgents });
});

router.get('/:id', requireAuth, (req, res) => {
  const agent = getAgent(req.params.id);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  const { systemPrompt, ...publicAgent } = agent;
  if (req.user.role === 'admin') {
    return res.json({ agent });
  }
  res.json({ agent: publicAgent });
});

// Knowledge base management (admin only)
router.get('/:id/knowledge', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const result = await query(
      `SELECT id, agent_id, title, priority, active, created_at, updated_at,
       LENGTH(content) as content_length
       FROM knowledge_documents 
       WHERE agent_id = $1 
       ORDER BY priority DESC`,
      [req.params.id]
    );
    res.json({ documents: result.rows });
  } catch (err) {
    console.error('Knowledge list error:', err);
    res.status(500).json({ error: 'Failed to list knowledge documents' });
  }
});

router.post('/:id/knowledge', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { title, content, priority = 1 } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }
    const agent = getAgent(req.params.id);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }
    const result = await query(
      `INSERT INTO knowledge_documents (agent_id, title, content, priority)
       VALUES ($1, $2, $3, $4)
       RETURNING id, agent_id, title, priority, active, created_at`,
      [req.params.id, title, content, priority]
    );
    res.status(201).json({ document: result.rows[0] });
  } catch (err) {
    console.error('Knowledge add error:', err);
    res.status(500).json({ error: 'Failed to add knowledge document' });
  }
});

router.put('/:agentId/knowledge/:docId', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { title, content, priority, active } = req.body;
    const result = await query(
      `UPDATE knowledge_documents 
       SET title = COALESCE($1, title), 
           content = COALESCE($2, content), 
           priority = COALESCE($3, priority),
           active = COALESCE($4, active),
           updated_at = NOW()
       WHERE id = $5 AND agent_id = $6
       RETURNING id, agent_id, title, priority, active, updated_at`,
      [title, content, priority, active, req.params.docId, req.params.agentId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Knowledge document not found' });
    }
    res.json({ document: result.rows[0] });
  } catch (err) {
    console.error('Knowledge update error:', err);
    res.status(500).json({ error: 'Failed to update knowledge document' });
  }
});

router.delete('/:agentId/knowledge/:docId', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM knowledge_documents WHERE id = $1 AND agent_id = $2 RETURNING id',
      [req.params.docId, req.params.agentId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Knowledge document not found' });
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('Knowledge delete error:', err);
    res.status(500).json({ error: 'Failed to delete knowledge document' });
  }
});

// Usage stats (admin only)
router.get('/usage/summary', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        agent_id,
        COUNT(*) as total_requests,
        SUM(tokens_in) as total_tokens_in,
        SUM(tokens_out) as total_tokens_out,
        SUM(tokens_in + tokens_out) as total_tokens,
        ROUND(SUM(tokens_in + tokens_out) * 0.000003, 2) as estimated_cost_usd
      FROM api_usage 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY agent_id
      ORDER BY total_tokens DESC
    `);
    res.json({ usage: result.rows });
  } catch (err) {
    console.error('Usage summary error:', err);
    res.status(500).json({ error: 'Failed to fetch usage summary' });
  }
});

module.exports = router;

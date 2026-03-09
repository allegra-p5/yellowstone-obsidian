const express = require('express');
const { query } = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(requireAuth, requireRole('admin'));

// ──────────────────────────────────────────────
// KNOWLEDGE BASE MANAGEMENT
// ──────────────────────────────────────────────

// GET /api/admin/knowledge - list all knowledge documents
router.get('/knowledge', async (req, res) => {
  try {
    const { agent_id } = req.query;

    let sql = 'SELECT * FROM knowledge_documents';
    const params = [];

    if (agent_id) {
      sql += ' WHERE agent_id = $1';
      params.push(agent_id);
    }

    sql += ' ORDER BY agent_id, priority DESC, created_at DESC';

    const result = await query(sql, params);
    res.json({ documents: result.rows });
  } catch (err) {
    console.error('List knowledge error:', err);
    res.status(500).json({ error: 'Failed to list knowledge documents' });
  }
});

// POST /api/admin/knowledge - add a knowledge document
router.post('/knowledge', async (req, res) => {
  try {
    const { agent_id, title, content, priority = 1 } = req.body;

    if (!agent_id || !title || !content) {
      return res.status(400).json({ error: 'agent_id, title, and content are required' });
    }

    const result = await query(
      `INSERT INTO knowledge_documents (agent_id, title, content, priority)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [agent_id, title, content, priority]
    );

    res.status(201).json({ document: result.rows[0] });
  } catch (err) {
    console.error('Add knowledge error:', err);
    res.status(500).json({ error: 'Failed to add knowledge document' });
  }
});

// PUT /api/admin/knowledge/:id - update a knowledge document
router.put('/knowledge/:id', async (req, res) => {
  try {
    const { title, content, priority, active } = req.body;

    const updates = [];
    const params = [];
    let paramCount = 0;

    if (title !== undefined) { paramCount++; updates.push(`title = $${paramCount}`); params.push(title); }
    if (content !== undefined) { paramCount++; updates.push(`content = $${paramCount}`); params.push(content); }
    if (priority !== undefined) { paramCount++; updates.push(`priority = $${paramCount}`); params.push(priority); }
    if (active !== undefined) { paramCount++; updates.push(`active = $${paramCount}`); params.push(active); }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = NOW()`);
    paramCount++;
    params.push(req.params.id);

    const result = await query(
      `UPDATE knowledge_documents SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ document: result.rows[0] });
  } catch (err) {
    console.error('Update knowledge error:', err);
    res.status(500).json({ error: 'Failed to update knowledge document' });
  }
});

// DELETE /api/admin/knowledge/:id
router.delete('/knowledge/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM knowledge_documents WHERE id = $1 RETURNING id',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete knowledge error:', err);
    res.status(500).json({ error: 'Failed to delete knowledge document' });
  }
});

// ──────────────────────────────────────────────
// BULK KNOWLEDGE IMPORT
// ──────────────────────────────────────────────

// POST /api/admin/knowledge/bulk - add multiple documents at once
router.post('/knowledge/bulk', async (req, res) => {
  try {
    const { documents } = req.body;

    if (!Array.isArray(documents) || documents.length === 0) {
      return res.status(400).json({ error: 'documents array is required' });
    }

    const inserted = [];
    for (const doc of documents) {
      if (!doc.agent_id || !doc.title || !doc.content) continue;

      const result = await query(
        `INSERT INTO knowledge_documents (agent_id, title, content, priority)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [doc.agent_id, doc.title, doc.content, doc.priority || 1]
      );
      inserted.push(result.rows[0]);
    }

    res.status(201).json({ documents: inserted, count: inserted.length });
  } catch (err) {
    console.error('Bulk knowledge import error:', err);
    res.status(500).json({ error: 'Failed to import knowledge documents' });
  }
});

// ──────────────────────────────────────────────
// API USAGE STATS
// ──────────────────────────────────────────────

router.get('/usage', async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const result = await query(
      `SELECT agent_id, 
        COUNT(*) as total_calls,
        SUM(tokens_in) as total_tokens_in,
        SUM(tokens_out) as total_tokens_out,
        SUM(tokens_in + tokens_out) as total_tokens
       FROM api_usage 
       WHERE created_at > NOW() - INTERVAL '${parseInt(days)} days'
       GROUP BY agent_id
       ORDER BY total_tokens DESC`
    );

    res.json({ usage: result.rows });
  } catch (err) {
    console.error('Usage stats error:', err);
    res.status(500).json({ error: 'Failed to fetch usage stats' });
  }
});

module.exports = router;

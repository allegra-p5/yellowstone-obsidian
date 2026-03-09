const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');
const { uploadFile, getFilePath, deleteFile, listFiles, buildKey } = require('../services/storage');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB max

// Document categories and access levels
const CATEGORIES = {
  legal: { roles: ['lp', 'admin'], label: 'Legal Documents' },
  reports: { roles: ['lp', 'admin'], label: 'Quarterly Reports' },
  deals: { roles: ['prospect', 'lp', 'admin'], label: 'Deal Materials' },
  'market-research': { roles: ['prospect', 'lp', 'admin'], label: 'Market Research' },
  investors: { roles: ['lp', 'admin'], label: 'Investor Documents' },
  internal: { roles: ['admin'], label: 'Internal Documents' }
};

router.get('/', requireAuth, async (req, res) => {
  try {
    const { category, deal_id } = req.query;
    let sql = `SELECT d.* FROM documents d WHERE 1=1`;
    const params = [];

    if (category) {
      sql += ` AND d.category = $${params.length + 1}`;
      params.push(category);
    }

    if (deal_id) {
      sql += ` AND d.deal_id = $${params.length + 1}`;
      params.push(deal_id);
    }

    const accessibleCategories = Object.entries(CATEGORIES)
      .filter(([_, config]) => config.roles.includes(req.user.role))
      .map(([cat]) => cat);

    sql += ` AND d.category = ANY($${params.length + 1})`;
    params.push(accessibleCategories);
    sql += ' ORDER BY d.created_at DESC';

    const result = await query(sql, params);
    res.json({ documents: result.rows });
  } catch (err) {
    console.error('List documents error:', err);
    res.status(500).json({ error: 'Failed to list documents' });
  }
});

// GET /api/documents/:id/download - stream file directly
router.get('/:id/download', requireAuth, async (req, res) => {
  try {
    const result = await query('SELECT * FROM documents WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const doc = result.rows[0];
    const catConfig = CATEGORIES[doc.category];
    if (catConfig && !catConfig.roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { fullPath, contentType } = await getFilePath(doc.s3_key);

    // Log document view
    await query(
      `INSERT INTO document_views (document_id, user_id) VALUES ($1, $2)`,
      [doc.id, req.user.id]
    );

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${doc.filename}"`);
    const stream = require('fs').createReadStream(fullPath);
    stream.pipe(res);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: 'Failed to download file' });
  }
});

// POST /api/documents/upload - upload a document (admin only)
router.post('/upload', requireAuth, requireRole('admin'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { category = 'internal', deal_id, title, description } = req.body;
    if (!CATEGORIES[category]) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const filename = req.file.originalname;
    const storageKey = buildKey(category, `${uuidv4()}-${filename}`, deal_id);

    await uploadFile({
      key: storageKey,
      body: req.file.buffer,
      contentType: req.file.mimetype,
      metadata: {
        'uploaded-by': req.user.id.toString(),
        'original-name': filename
      }
    });

    const result = await query(
      `INSERT INTO documents (
        filename, title, description, category, deal_id, 
        s3_key, content_type, file_size, uploaded_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [filename, title || filename, description, category, deal_id,
       storageKey, req.file.mimetype, req.file.size, req.user.id]
    );

    res.status(201).json({ document: result.rows[0] });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload document' });
  }
});

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM documents WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    await deleteFile(result.rows[0].s3_key);
    await query('DELETE FROM documents WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete document error:', err);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

router.get('/categories', requireAuth, (req, res) => {
  const accessible = Object.entries(CATEGORIES)
    .filter(([_, config]) => config.roles.includes(req.user.role))
    .map(([key, config]) => ({ id: key, label: config.label }));
  res.json({ categories: accessible });
});

module.exports = router;

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const { requireAuth, requireRole, logApiUsage } = require('../middleware/auth');
const { getAgent } = require('../config/agents');
const { sendMessage, streamMessage } = require('../services/anthropic');

const router = express.Router();

// ──────────────────────────────────────────────
// CONVERSATIONS
// ──────────────────────────────────────────────

// GET /api/chat/conversations - list user's conversations
router.get('/conversations', requireAuth, async (req, res) => {
  try {
    const { agent_id, limit = 20, offset = 0 } = req.query;

    let sql = `SELECT c.*, 
      (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count
      FROM conversations c 
      WHERE c.user_id = $1`;
    const params = [req.user.id];

    if (agent_id) {
      sql += ` AND c.agent_id = $${params.length + 1}`;
      params.push(agent_id);
    }

    sql += ` ORDER BY c.updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await query(sql, params);
    res.json({ conversations: result.rows });
  } catch (err) {
    console.error('List conversations error:', err);
    res.status(500).json({ error: 'Failed to list conversations' });
  }
});

// POST /api/chat/conversations - create a new conversation
router.post('/conversations', requireAuth, async (req, res) => {
  try {
    const { agent_id, title } = req.body;

    if (!agent_id) {
      return res.status(400).json({ error: 'agent_id is required' });
    }

    const agent = getAgent(agent_id);
    if (!agent) {
      return res.status(400).json({ error: 'Invalid agent_id' });
    }

    const result = await query(
      `INSERT INTO conversations (user_id, agent_id, title)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, agent_id, title || `Chat with ${agent.name}`]
    );

    res.status(201).json({ conversation: result.rows[0] });
  } catch (err) {
    console.error('Create conversation error:', err);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

// GET /api/chat/conversations/:id - get conversation with messages
router.get('/conversations/:id', requireAuth, async (req, res) => {
  try {
    const convResult = await query(
      'SELECT * FROM conversations WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (convResult.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const msgResult = await query(
      'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
      [req.params.id]
    );

    res.json({
      conversation: convResult.rows[0],
      messages: msgResult.rows
    });
  } catch (err) {
    console.error('Get conversation error:', err);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// DELETE /api/chat/conversations/:id
router.delete('/conversations/:id', requireAuth, async (req, res) => {
  try {
    await query('DELETE FROM messages WHERE conversation_id = $1', [req.params.id]);
    const result = await query(
      'DELETE FROM conversations WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete conversation error:', err);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

// ──────────────────────────────────────────────
// MESSAGES (non-streaming)
// ──────────────────────────────────────────────

// POST /api/chat/conversations/:id/messages - send a message and get AI response
router.post('/conversations/:id/messages', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Get conversation
    const convResult = await query(
      'SELECT * FROM conversations WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (convResult.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const conversation = convResult.rows[0];
    const agent = getAgent(conversation.agent_id);

    if (!agent) {
      return res.status(500).json({ error: 'Agent configuration not found' });
    }

    // Save user message
    await query(
      `INSERT INTO messages (conversation_id, role, content)
       VALUES ($1, 'user', $2)`,
      [req.params.id, content]
    );

    // Get conversation history (last 20 messages for context)
    const historyResult = await query(
      `SELECT role, content FROM messages 
       WHERE conversation_id = $1 
       ORDER BY created_at ASC 
       LIMIT 20`,
      [req.params.id]
    );

    // Build messages array for Anthropic
    const messages = historyResult.rows.map(m => ({
      role: m.role,
      content: m.content
    }));

    // Add knowledge context if available
    const knowledgeContext = await getAgentKnowledge(conversation.agent_id);
    let systemPrompt = agent.systemPrompt;
    if (knowledgeContext) {
      systemPrompt += `\n\n<knowledge_base>\n${knowledgeContext}\n</knowledge_base>`;
    }

    // Call Anthropic
    const response = await sendMessage({
      systemPrompt,
      messages,
      model: agent.model
    });

    // Save assistant message
    const assistantMsg = await query(
      `INSERT INTO messages (conversation_id, role, content, tokens_in, tokens_out)
       VALUES ($1, 'assistant', $2, $3, $4)
       RETURNING *`,
      [req.params.id, response.content, response.usage.input_tokens, response.usage.output_tokens]
    );

    // Update conversation timestamp
    await query('UPDATE conversations SET updated_at = NOW() WHERE id = $1', [req.params.id]);

    // Log usage
    await logApiUsage(req.user.id, conversation.agent_id, response.usage.input_tokens, response.usage.output_tokens);

    res.json({
      message: assistantMsg.rows[0],
      usage: response.usage
    });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// ──────────────────────────────────────────────
// STREAMING
// ──────────────────────────────────────────────

// POST /api/chat/conversations/:id/stream - stream a response via SSE
router.post('/conversations/:id/stream', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Get conversation
    const convResult = await query(
      'SELECT * FROM conversations WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (convResult.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const conversation = convResult.rows[0];
    const agent = getAgent(conversation.agent_id);

    if (!agent) {
      return res.status(500).json({ error: 'Agent configuration not found' });
    }

    // Save user message
    await query(
      `INSERT INTO messages (conversation_id, role, content)
       VALUES ($1, 'user', $2)`,
      [req.params.id, content]
    );

    // Get conversation history
    const historyResult = await query(
      `SELECT role, content FROM messages 
       WHERE conversation_id = $1 
       ORDER BY created_at ASC 
       LIMIT 20`,
      [req.params.id]
    );

    const messages = historyResult.rows.map(m => ({
      role: m.role,
      content: m.content
    }));

    // Knowledge context
    const knowledgeContext = await getAgentKnowledge(conversation.agent_id);
    let systemPrompt = agent.systemPrompt;
    if (knowledgeContext) {
      systemPrompt += `\n\n<knowledge_base>\n${knowledgeContext}\n</knowledge_base>`;
    }

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Stream response
    const response = await streamMessage({
      systemPrompt,
      messages,
      model: agent.model,
      onText: (text) => {
        res.write(`data: ${JSON.stringify({ type: 'text', text })}\n\n`);
      },
      onDone: async (fullText, usage) => {
        // Save assistant message
        await query(
          `INSERT INTO messages (conversation_id, role, content, tokens_in, tokens_out)
           VALUES ($1, 'assistant', $2, $3, $4)`,
          [req.params.id, fullText, usage.input_tokens, usage.output_tokens]
        );

        // Update conversation
        await query('UPDATE conversations SET updated_at = NOW() WHERE id = $1', [req.params.id]);

        // Log usage
        await logApiUsage(req.user.id, conversation.agent_id, usage.input_tokens, usage.output_tokens);

        // Send done event
        res.write(`data: ${JSON.stringify({ type: 'done', usage })}\n\n`);
        res.end();
      }
    });
  } catch (err) {
    console.error('Stream error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to stream response' });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
      res.end();
    }
  }
});

// ──────────────────────────────────────────────
// KNOWLEDGE BASE
// ──────────────────────────────────────────────

async function getAgentKnowledge(agentId) {
  try {
    const result = await query(
      `SELECT title, content FROM knowledge_documents 
       WHERE agent_id = $1 AND active = true
       ORDER BY priority DESC
       LIMIT 5`,
      [agentId]
    );

    if (result.rows.length === 0) return null;

    return result.rows.map(doc => `## ${doc.title}\n${doc.content}`).join('\n\n');
  } catch (err) {
    console.error('Knowledge fetch error:', err.message);
    return null;
  }
}

module.exports = router;

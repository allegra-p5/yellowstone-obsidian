const API_BASE = import.meta.env.PROD
  ? 'https://yellowstonefund1.com/api'
  : '/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('obsidian_token');
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('obsidian_token', token);
    } else {
      localStorage.removeItem('obsidian_token');
    }
  }

  getToken() {
    return this.token;
  }

  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });

    if (response.status === 401) {
      this.setToken(null);
      window.location.href = '/login';
      throw new Error('Session expired');
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }

    return data;
  }

  // Auth
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    this.setToken(data.token);
    return data;
  }

  async register(userData) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    this.setToken(data.token);
    return data;
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async changePassword(currentPassword, newPassword) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  }

  // Agents
  async getAgents() {
    return this.request('/agents');
  }

  // Conversations
  // Backend returns { conversations: [...] }
  async getConversations(agentId) {
    const params = agentId ? `?agent_id=${agentId}` : '';
    const data = await this.request(`/chat/conversations${params}`);
    return data.conversations || [];
  }

  // Backend returns { conversation: {...} }
  async createConversation(agentId, title) {
    const data = await this.request('/chat/conversations', {
      method: 'POST',
      body: JSON.stringify({ agent_id: agentId, title })
    });
    return data.conversation;
  }

  // Backend GET /conversations/:id returns { conversation, messages }
  async getMessages(conversationId) {
    const data = await this.request(`/chat/conversations/${conversationId}`);
    return data.messages || [];
  }

  // Backend returns { message: {...}, usage: {...} }
  async sendMessage(conversationId, content) {
    const data = await this.request(`/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
    return data.message;
  }

  // SSE streaming for chat
  streamMessage(conversationId, content, onChunk, onDone, onError) {
    const url = `${API_BASE}/chat/conversations/${conversationId}/stream`;
    
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify({ content })
    }).then(response => {
      if (!response.ok) {
        response.json().then(data => onError?.(data.error || 'Request failed')).catch(() => onError?.('Request failed'));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      function read() {
        reader.read().then(({ done, value }) => {
          if (done) {
            onDone?.();
            return;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                onDone?.();
                return;
              }
              try {
                const parsed = JSON.parse(data);
                if (parsed.type === 'text') {
                  onChunk?.(parsed.text || '');
                } else if (parsed.type === 'done') {
                  onDone?.();
                } else if (parsed.type === 'error') {
                  onError?.(parsed.error);
                }
              } catch {
                // skip non-JSON lines
              }
            }
          }

          read();
        }).catch(err => onError?.(err.message));
      }

      read();
    }).catch(err => onError?.(err.message));
  }

  // Fund data
  async getFundMetrics() {
    return this.request('/fund/metrics');
  }

  async getDeals() {
    return this.request('/fund/deals');
  }

  async getDeal(id) {
    return this.request(`/fund/deals/${id}`);
  }

  async getLpAccount() {
    return this.request('/fund/lp/account');
  }

  // Documents
  async getDocuments(category) {
    const params = category ? `?category=${category}` : '';
    return this.request(`/documents${params}`);
  }

  async getDocumentCategories() {
    return this.request('/documents/categories');
  }

  // Knowledge Base (admin)
  async getKnowledgeDocs(agentId) {
    const params = agentId ? `?agent_id=${agentId}` : '';
    return this.request(`/admin/knowledge${params}`);
  }

  async addKnowledgeDoc(agentId, title, content, priority = 0) {
    return this.request('/admin/knowledge', {
      method: 'POST',
      body: JSON.stringify({ agent_id: agentId, title, content, priority })
    });
  }

  async updateKnowledgeDoc(id, updates) {
    return this.request(`/admin/knowledge/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  async deleteKnowledgeDoc(id) {
    return this.request(`/admin/knowledge/${id}`, {
      method: 'DELETE'
    });
  }
}

export const api = new ApiClient();
export default api;

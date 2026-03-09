import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { ArrowLeft, Send, Plus, MessageSquare } from 'lucide-react';

const agentInfo = {
  atlas: { name: 'Atlas', role: 'Chief Strategy Officer', color: '#c5a44a' },
  acquisitions: { name: 'Acquisitions', role: 'Deal Screening & Underwriting', color: '#4a90d9' },
  cfo: { name: 'CFO', role: 'Fund Economics', color: '#4ade80' },
  'asset-management': { name: 'Asset Mgmt', role: 'Portfolio Performance', color: '#e8734a' },
  'market-intel': { name: 'Market Intel', role: 'Research & Data', color: '#a78bfa' },
  'investor-relations': { name: 'Investor Relations', role: 'LP Communications', color: '#f472b6' },
};

export default function AgentChat() {
  const { agentId } = useParams();
  const agent = agentInfo[agentId] || agentInfo.atlas;

  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);

  // Load conversations
  useEffect(() => {
    api.getConversations(agentId)
      .then(data => setConversations(data || []))
      .catch(() => {});
  }, [agentId]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startNewChat = async () => {
    try {
      const convo = await api.createConversation(agentId, `Chat with ${agent.name}`);
      setConversations(prev => [convo, ...prev]);
      setActiveConvo(convo.id);
      setMessages([]);
    } catch (err) {
      console.error('Failed to create conversation:', err);
    }
  };

  const loadConversation = async (convoId) => {
    try {
      const msgs = await api.getMessages(convoId);
      setActiveConvo(convoId);
      setMessages(msgs || []);
      setSidebarOpen(false);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    let convoId = activeConvo;
    if (!convoId) {
      try {
        const convo = await api.createConversation(agentId, input.slice(0, 50));
        setConversations(prev => [convo, ...prev]);
        convoId = convo.id;
        setActiveConvo(convoId);
      } catch (err) {
        console.error('Failed to create conversation:', err);
        return;
      }
    }

    const userMsg = { role: 'user', content: input, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.sendMessage(convoId, input);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.content || response.message || 'Response received.',
        created_at: new Date().toISOString(),
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I encountered an error processing your request. Please try again.',
        created_at: new Date().toISOString(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="pt-16 bg-obsidian-950 min-h-screen flex">
      {/* Sidebar */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-40 w-72 bg-obsidian-900/95 backdrop-blur-xl
        border-r border-white/[0.06] flex flex-col pt-16 lg:pt-0
        transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Agent info */}
        <div className="p-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 flex items-center justify-center font-display font-bold text-obsidian-950 text-sm"
              style={{ backgroundColor: agent.color }}>
              {agent.name[0]}
            </div>
            <div>
              <div className="font-display font-bold text-cream text-sm">{agent.name}</div>
              <div className="font-body text-[10px] text-warm-gray uppercase tracking-wider">{agent.role}</div>
            </div>
          </div>
          <Link to="/dashboard" className="flex items-center gap-2 font-body text-[11px] text-warm-gray/60 hover:text-gold transition-colors uppercase tracking-wider">
            <ArrowLeft size={12} /> Back to Dashboard
          </Link>
        </div>

        {/* New chat button */}
        <div className="p-3">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gold/30 text-gold font-body text-[12px] font-semibold uppercase tracking-wider hover:bg-gold/10 transition-colors"
          >
            <Plus size={14} /> New Chat
          </button>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => loadConversation(c.id)}
              className={`w-full text-left px-3 py-2.5 mb-1 font-body text-[13px] transition-colors ${
                activeConvo === c.id
                  ? 'bg-gold/10 text-gold'
                  : 'text-warm-gray/70 hover:text-cream hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center gap-2">
                <MessageSquare size={12} className="flex-shrink-0 opacity-50" />
                <span className="truncate">{c.title || 'Untitled'}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-white/[0.06]">
          <button onClick={() => setSidebarOpen(true)} className="text-warm-gray hover:text-cream transition-colors">
            <MessageSquare size={18} />
          </button>
          <span className="font-display font-bold text-cream text-sm">{agent.name}</span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-md">
                <div className="w-14 h-14 flex items-center justify-center mx-auto mb-4 font-display font-bold text-obsidian-950 text-lg"
                  style={{ backgroundColor: agent.color }}>
                  {agent.name[0]}
                </div>
                <h2 className="font-display font-bold text-xl text-cream mb-2">{agent.name}</h2>
                <p className="font-body text-sm text-warm-gray/60 mb-6">{agent.role}</p>
                <p className="font-body text-sm text-warm-gray/40 leading-relaxed">
                  Start a conversation or select a previous chat from the sidebar.
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-agent'}>
                    <p className="font-body text-sm leading-relaxed text-cream/90 whitespace-pre-wrap m-0">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="chat-bubble-agent">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-warm-gray/40 animate-pulse" />
                      <div className="w-2 h-2 rounded-full bg-warm-gray/40 animate-pulse" style={{ animationDelay: '0.15s' }} />
                      <div className="w-2 h-2 rounded-full bg-warm-gray/40 animate-pulse" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-white/[0.06] px-4 lg:px-8 py-4">
          <div className="max-w-3xl mx-auto flex gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${agent.name}...`}
              className="input-field flex-1 min-h-[44px] max-h-[120px] resize-none py-3"
              rows={1}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="px-4 bg-gold text-obsidian-950 hover:bg-gold-light disabled:opacity-30 transition-all duration-200 flex-shrink-0"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

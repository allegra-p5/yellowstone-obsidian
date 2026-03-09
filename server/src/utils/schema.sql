-- The Obsidian: Yellowstone Fund Database Schema
-- PostgreSQL 16+
-- Run: node src/utils/initDb.js

-- USERS & AUTH
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'prospect' CHECK (role IN ('admin', 'prospect', 'lp')),
  company VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- CONVERSATIONS & MESSAGES
CREATE TABLE IF NOT EXISTS conversations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  agent_id VARCHAR(50) NOT NULL,
  title VARCHAR(500) DEFAULT 'New Conversation',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_agent ON conversations(agent_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  tokens_in INTEGER DEFAULT 0,
  tokens_out INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

-- KNOWLEDGE BASE
CREATE TABLE IF NOT EXISTS knowledge_documents (
  id SERIAL PRIMARY KEY,
  agent_id VARCHAR(50) NOT NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  priority INTEGER DEFAULT 1,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_knowledge_agent ON knowledge_documents(agent_id);

-- DEALS & PROPERTIES
CREATE TABLE IF NOT EXISTS deals (
  id SERIAL PRIMARY KEY,
  name VARCHAR(500) NOT NULL,
  market VARCHAR(255),
  submarket VARCHAR(255),
  strategy VARCHAR(50) CHECK (strategy IN ('core_plus', 'value_add', 'development', 'opportunistic')),
  status VARCHAR(50) DEFAULT 'pipeline' CHECK (status IN ('pipeline', 'screening', 'underwriting', 'due_diligence', 'closed', 'passed', 'exited')),
  total_units INTEGER,
  purchase_price DECIMAL(15,2),
  total_project_cost DECIMAL(15,2),
  equity_required DECIMAL(15,2),
  target_irr DECIMAL(5,2),
  target_moic DECIMAL(5,2),
  target_coc DECIMAL(5,2),
  going_in_cap DECIMAL(5,2),
  exit_cap DECIMAL(5,2),
  hold_period_years INTEGER,
  description TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deals_status ON deals(status);
CREATE INDEX IF NOT EXISTS idx_deals_strategy ON deals(strategy);

CREATE TABLE IF NOT EXISTS properties (
  id SERIAL PRIMARY KEY,
  deal_id INTEGER REFERENCES deals(id) ON DELETE SET NULL,
  name VARCHAR(500) NOT NULL,
  address VARCHAR(500),
  city VARCHAR(255),
  state VARCHAR(50),
  zip VARCHAR(20),
  units INTEGER,
  year_built INTEGER,
  building_type VARCHAR(100),
  current_occupancy DECIMAL(5,2),
  current_noi DECIMAL(15,2),
  market_value DECIMAL(15,2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_deal ON properties(deal_id);

-- FUND METRICS
CREATE TABLE IF NOT EXISTS fund_metrics (
  id SERIAL PRIMARY KEY,
  fund_size DECIMAL(15,2) DEFAULT 150000000,
  total_equity DECIMAL(15,2) DEFAULT 52500000,
  total_debt DECIMAL(15,2) DEFAULT 97500000,
  deployed_capital DECIMAL(15,2) DEFAULT 0,
  remaining_capital DECIMAL(15,2) DEFAULT 52500000,
  fund_irr_gross DECIMAL(5,2),
  fund_irr_net DECIMAL(5,2),
  fund_moic DECIMAL(5,2),
  total_distributions DECIMAL(15,2) DEFAULT 0,
  active_properties INTEGER DEFAULT 0,
  total_units INTEGER DEFAULT 0,
  avg_occupancy DECIMAL(5,2),
  as_of_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- LP ACCOUNTS & TRANSACTIONS
CREATE TABLE IF NOT EXISTS lp_accounts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  commitment DECIMAL(15,2) NOT NULL,
  called_capital DECIMAL(15,2) DEFAULT 0,
  uncalled_capital DECIMAL(15,2),
  total_distributions DECIMAL(15,2) DEFAULT 0,
  current_nav DECIMAL(15,2) DEFAULT 0,
  irr DECIMAL(5,2),
  moic DECIMAL(5,2),
  dpi DECIMAL(5,2) DEFAULT 0,
  ownership_pct DECIMAL(5,4),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lp_accounts_user ON lp_accounts(user_id);

CREATE TABLE IF NOT EXISTS capital_calls (
  id SERIAL PRIMARY KEY,
  lp_account_id INTEGER NOT NULL REFERENCES lp_accounts(id) ON DELETE CASCADE,
  call_number INTEGER NOT NULL,
  call_date DATE NOT NULL,
  due_date DATE NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  purpose TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  paid_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_capital_calls_lp ON capital_calls(lp_account_id);

CREATE TABLE IF NOT EXISTS distributions (
  id SERIAL PRIMARY KEY,
  lp_account_id INTEGER NOT NULL REFERENCES lp_accounts(id) ON DELETE CASCADE,
  distribution_date DATE NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  type VARCHAR(50) CHECK (type IN ('income', 'return_of_capital', 'capital_gain', 'preferred_return')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_distributions_lp ON distributions(lp_account_id);

-- DOCUMENTS
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(500) NOT NULL,
  title VARCHAR(500),
  description TEXT,
  category VARCHAR(50) NOT NULL CHECK (category IN ('legal', 'reports', 'deals', 'market-research', 'investors', 'internal')),
  deal_id INTEGER REFERENCES deals(id) ON DELETE SET NULL,
  s3_key VARCHAR(1000) NOT NULL,
  content_type VARCHAR(255),
  file_size INTEGER,
  uploaded_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_deal ON documents(deal_id);

CREATE TABLE IF NOT EXISTS document_views (
  id SERIAL PRIMARY KEY,
  document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_document_views_doc ON document_views(document_id);

-- API USAGE TRACKING
CREATE TABLE IF NOT EXISTS api_usage (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  agent_id VARCHAR(50),
  tokens_in INTEGER DEFAULT 0,
  tokens_out INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_usage_user ON api_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_agent ON api_usage(agent_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_date ON api_usage(created_at);

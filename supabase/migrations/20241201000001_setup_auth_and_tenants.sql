-- Create tickets table with tenant support
CREATE TABLE IF NOT EXISTS tickets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'open',
  priority TEXT DEFAULT 'medium',
  severity TEXT DEFAULT 'medium',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table for additional user data
CREATE TABLE IF NOT EXISTS users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tickets_tenant_id ON tickets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id);

-- Enable realtime for tickets table
ALTER PUBLICATION supabase_realtime ADD TABLE tickets;
ALTER PUBLICATION supabase_realtime ADD TABLE users;

-- Insert sample data for testing
INSERT INTO tickets (tenant_id, title, description, status, priority, severity) VALUES
('tenant_1', 'Login Issue', 'User cannot log into the system', 'open', 'high', 'critical'),
('tenant_1', 'Feature Request', 'Add dark mode support', 'in_progress', 'medium', 'low'),
('tenant_1', 'Bug Report', 'Button not working on mobile', 'resolved', 'low', 'medium'),
('tenant_2', 'Database Error', 'Connection timeout issues', 'open', 'critical', 'high'),
('tenant_2', 'UI Improvement', 'Update dashboard layout', 'open', 'medium', 'low')
ON CONFLICT DO NOTHING;

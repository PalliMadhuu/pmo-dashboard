/*
  # Comprehensive Projects Management Schema

  ## Overview
  This migration creates a complete project management system with support for:
  - Project tracking with detailed metadata
  - Resource allocation and team management
  - Sprint tracking and metrics
  - Applications/modules
  - Client POCs
  - Risks and issues
  - Project health monitoring

  ## New Tables

  ### `projects_extended`
  Extended project information including:
  - `id` (uuid, primary key)
  - `client_id` (uuid, references clients)
  - `name` (text)
  - `status` (text: active, on_hold, completed)
  - `technologies` (text array)
  - `start_date` (date)
  - `end_date` (date, nullable)
  - `current_sprint` (integer)
  - `health_status` (text: green, amber, red)
  - `avg_utilization` (numeric)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `project_applications`
  Applications/modules within projects

  ### `project_sprints`
  Sprint tracking with metrics

  ### `project_team_members`
  Team member assignments

  ### `client_pocs`
  Client points of contact

  ### `project_risks_issues`
  Risk and issue tracking

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to read data
  - Add policies for authorized users to edit data

  ## Sample Data
  Includes sample projects, sprints, team members, and related data
*/

-- Create projects_extended table
CREATE TABLE IF NOT EXISTS projects_extended (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  technologies text[] DEFAULT '{}',
  start_date date NOT NULL,
  end_date date,
  current_sprint integer DEFAULT 1,
  health_status text DEFAULT 'green',
  avg_utilization numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create project_applications table
CREATE TABLE IF NOT EXISTS project_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects_extended(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create project_sprints table
CREATE TABLE IF NOT EXISTS project_sprints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects_extended(id) ON DELETE CASCADE,
  sprint_number integer NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text DEFAULT 'completed',
  planned_items integer DEFAULT 0,
  completed_items integer DEFAULT 0,
  spillover_count integer DEFAULT 0,
  velocity numeric DEFAULT 0,
  delivery_percentage numeric DEFAULT 0,
  usage_percentage numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, sprint_number)
);

-- Create project_team_members table
CREATE TABLE IF NOT EXISTS project_team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects_extended(id) ON DELETE CASCADE,
  resource_id uuid REFERENCES resources(id) ON DELETE CASCADE,
  role text NOT NULL,
  allocation_percentage numeric DEFAULT 100,
  onboarded boolean DEFAULT false,
  is_reserve boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, resource_id)
);

-- Create client_pocs table
CREATE TABLE IF NOT EXISTS client_pocs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  project_id uuid REFERENCES projects_extended(id) ON DELETE SET NULL,
  name text NOT NULL,
  role text NOT NULL,
  email text,
  created_at timestamptz DEFAULT now()
);

-- Create project_risks_issues table
CREATE TABLE IF NOT EXISTS project_risks_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects_extended(id) ON DELETE CASCADE,
  type text NOT NULL,
  description text NOT NULL,
  severity text DEFAULT 'medium',
  owner text,
  status text DEFAULT 'open',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE projects_extended ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_sprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_pocs ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_risks_issues ENABLE ROW LEVEL SECURITY;

-- Create policies for projects_extended
CREATE POLICY "Anyone can view projects"
  ON projects_extended FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert projects"
  ON projects_extended FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update projects"
  ON projects_extended FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for project_applications
CREATE POLICY "Anyone can view applications"
  ON project_applications FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert applications"
  ON project_applications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policies for project_sprints
CREATE POLICY "Anyone can view sprints"
  ON project_sprints FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert sprints"
  ON project_sprints FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update sprints"
  ON project_sprints FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for project_team_members
CREATE POLICY "Anyone can view team members"
  ON project_team_members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert team members"
  ON project_team_members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update team members"
  ON project_team_members FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for client_pocs
CREATE POLICY "Anyone can view client POCs"
  ON client_pocs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert client POCs"
  ON client_pocs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policies for project_risks_issues
CREATE POLICY "Anyone can view risks and issues"
  ON project_risks_issues FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert risks and issues"
  ON project_risks_issues FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update risks and issues"
  ON project_risks_issues FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert sample data
-- Insert sample projects
INSERT INTO projects_extended (client_id, name, status, technologies, start_date, end_date, current_sprint, health_status, avg_utilization)
SELECT 
  c.id,
  CASE 
    WHEN ROW_NUMBER() OVER () = 1 THEN 'E-Commerce Platform Redesign'
    WHEN ROW_NUMBER() OVER () = 2 THEN 'Mobile Banking App'
    WHEN ROW_NUMBER() OVER () = 3 THEN 'CRM Integration Suite'
    WHEN ROW_NUMBER() OVER () = 4 THEN 'Data Analytics Dashboard'
    WHEN ROW_NUMBER() OVER () = 5 THEN 'Cloud Migration Project'
    WHEN ROW_NUMBER() OVER () = 6 THEN 'AI Chatbot Implementation'
    WHEN ROW_NUMBER() OVER () = 7 THEN 'Legacy System Modernization'
    ELSE 'Customer Portal Development'
  END,
  CASE 
    WHEN ROW_NUMBER() OVER () <= 6 THEN 'active'
    WHEN ROW_NUMBER() OVER () = 7 THEN 'on_hold'
    ELSE 'completed'
  END,
  CASE 
    WHEN ROW_NUMBER() OVER () = 1 THEN ARRAY['React', 'Node.js', 'PostgreSQL', 'AWS']
    WHEN ROW_NUMBER() OVER () = 2 THEN ARRAY['React Native', 'Firebase', 'TypeScript']
    WHEN ROW_NUMBER() OVER () = 3 THEN ARRAY['Java', 'Spring Boot', 'Oracle', 'REST API']
    WHEN ROW_NUMBER() OVER () = 4 THEN ARRAY['Python', 'Django', 'PowerBI', 'Azure']
    WHEN ROW_NUMBER() OVER () = 5 THEN ARRAY['AWS', 'Docker', 'Kubernetes', 'Terraform']
    WHEN ROW_NUMBER() OVER () = 6 THEN ARRAY['Python', 'OpenAI', 'LangChain', 'FastAPI']
    WHEN ROW_NUMBER() OVER () = 7 THEN ARRAY['Angular', 'C#', '.NET Core', 'SQL Server']
    ELSE ARRAY['Vue.js', 'Laravel', 'MySQL', 'Redis']
  END,
  CURRENT_DATE - INTERVAL '1 day' * (ROW_NUMBER() OVER () * 30),
  CASE 
    WHEN ROW_NUMBER() OVER () <= 5 THEN CURRENT_DATE + INTERVAL '1 day' * (90 - ROW_NUMBER() OVER () * 10)
    WHEN ROW_NUMBER() OVER () = 8 THEN CURRENT_DATE - INTERVAL '15 days'
    ELSE NULL
  END,
  CASE 
    WHEN ROW_NUMBER() OVER () <= 6 THEN ((ROW_NUMBER() OVER () - 1) % 4) + 3
    ELSE 1
  END,
  CASE 
    WHEN ROW_NUMBER() OVER () % 3 = 0 THEN 'green'
    WHEN ROW_NUMBER() OVER () % 3 = 1 THEN 'amber'
    ELSE 'red'
  END,
  75 + ((ROW_NUMBER() OVER () - 1) % 20)
FROM clients c
LIMIT 8
ON CONFLICT DO NOTHING;

-- Insert sample applications
INSERT INTO project_applications (project_id, name, description)
SELECT 
  pe.id,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 1 THEN 'User Management Module'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 2 THEN 'Payment Processing'
    ELSE 'Reporting Engine'
  END,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 1 THEN 'Handles user authentication and authorization'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 2 THEN 'Processes transactions and integrates payment gateways'
    ELSE 'Generates reports and analytics'
  END
FROM projects_extended pe, generate_series(1, 3) AS s
ON CONFLICT DO NOTHING;

-- Insert sample sprints
INSERT INTO project_sprints (project_id, sprint_number, start_date, end_date, status, planned_items, completed_items, spillover_count, velocity, delivery_percentage, usage_percentage)
SELECT 
  pe.id,
  s.sprint_num,
  pe.start_date + INTERVAL '1 day' * ((s.sprint_num - 1) * 14),
  pe.start_date + INTERVAL '1 day' * (s.sprint_num * 14),
  CASE WHEN s.sprint_num < pe.current_sprint THEN 'completed' ELSE 'in_progress' END,
  20 + (s.sprint_num % 5) * 2,
  CASE WHEN s.sprint_num < pe.current_sprint THEN 18 + (s.sprint_num % 4) ELSE 12 END,
  CASE WHEN s.sprint_num < pe.current_sprint THEN (s.sprint_num % 3) ELSE 0 END,
  15 + (s.sprint_num % 8),
  CASE WHEN s.sprint_num < pe.current_sprint THEN 85 + (s.sprint_num % 15) ELSE 60 END,
  70 + (s.sprint_num % 20)
FROM projects_extended pe
CROSS JOIN (SELECT generate_series AS sprint_num FROM generate_series(1, 6)) AS s
WHERE pe.status = 'active' AND s.sprint_num <= pe.current_sprint + 1
ON CONFLICT (project_id, sprint_number) DO NOTHING;

-- Insert sample team members
INSERT INTO project_team_members (project_id, resource_id, role, allocation_percentage, onboarded, is_reserve)
SELECT 
  pe.id,
  r.id,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 1 THEN 'pm'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 2 THEN 'lead'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) <= 5 THEN 'developer'
    ELSE 'qa'
  END,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) <= 2 THEN 100
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) % 3 = 0 THEN 50
    ELSE 100
  END,
  ROW_NUMBER() OVER (PARTITION BY pe.id) <= 4,
  ROW_NUMBER() OVER (PARTITION BY pe.id) > 5
FROM projects_extended pe
CROSS JOIN LATERAL (
  SELECT id FROM resources WHERE status = 'active' LIMIT 6
) r
WHERE pe.status IN ('active', 'on_hold')
ON CONFLICT (project_id, resource_id) DO NOTHING;

-- Insert sample client POCs
INSERT INTO client_pocs (client_id, project_id, name, role, email)
SELECT 
  pe.client_id,
  pe.id,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 1 THEN 'John Smith'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 2 THEN 'Sarah Johnson'
    ELSE 'Michael Chen'
  END,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 1 THEN 'tech'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 2 THEN 'business'
    ELSE 'client_poc'
  END,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 1 THEN 'john.smith@client.com'
    WHEN ROW_NUMBER() OVER (PARTITION BY pe.id) = 2 THEN 'sarah.j@client.com'
    ELSE 'michael.c@client.com'
  END
FROM projects_extended pe, generate_series(1, 3) AS s
ON CONFLICT DO NOTHING;

-- Insert sample risks and issues
INSERT INTO project_risks_issues (project_id, type, description, severity, owner, status)
SELECT 
  pe.id,
  CASE WHEN s % 2 = 0 THEN 'risk' ELSE 'issue' END,
  CASE 
    WHEN s = 1 THEN 'Resource availability constraint for Q2'
    WHEN s = 2 THEN 'Third-party API integration delay'
    WHEN s = 3 THEN 'Performance bottleneck in data processing'
    ELSE 'Scope creep in sprint planning'
  END,
  CASE 
    WHEN s = 1 THEN 'high'
    WHEN s = 2 THEN 'critical'
    WHEN s = 3 THEN 'medium'
    ELSE 'low'
  END,
  'Project Manager',
  CASE 
    WHEN s <= 2 THEN 'open'
    WHEN s = 3 THEN 'in_progress'
    ELSE 'resolved'
  END
FROM projects_extended pe
CROSS JOIN generate_series(1, 4) AS s
WHERE pe.status = 'active'
ON CONFLICT DO NOTHING;
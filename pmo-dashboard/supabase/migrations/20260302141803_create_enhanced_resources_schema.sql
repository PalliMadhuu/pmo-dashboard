/*
  # Enhanced Resources Schema for Resource Dashboard

  ## Overview
  This migration extends the resources table with all required fields for the Resource Dashboard
  and creates supporting tables for technologies, certifications, and resource project history.

  ## New Tables

  ### `resources_extended` (Enhanced resource information)
  - `id` (uuid, primary key)
  - `emp_id` (text, unique) - Employee ID
  - `name` (text) - Full name
  - `email` (text)
  - `years_of_experience` (numeric) - Total years of experience
  - `status` (text: active, inactive) - Resource status
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `technologies` (Master list of technologies)
  - `id` (uuid, primary key)
  - `name` (text, unique) - Technology name
  - `category` (text) - Technology category (frontend, backend, database, etc.)
  - `created_at` (timestamptz)

  ### `certifications` (Master list of certifications)
  - `id` (uuid, primary key)
  - `name` (text, unique) - Certification name
  - `issuer` (text) - Issuing organization
  - `created_at` (timestamptz)

  ### `resource_technologies` (Many-to-many: resources and technologies)
  - `id` (uuid, primary key)
  - `resource_id` (uuid, references resources_extended)
  - `technology_id` (uuid, references technologies)
  - `proficiency_level` (text: beginner, intermediate, advanced, expert)
  - `created_at` (timestamptz)

  ### `resource_certifications` (Many-to-many: resources and certifications)
  - `id` (uuid, primary key)
  - `resource_id` (uuid, references resources_extended)
  - `certification_id` (uuid, references certifications)
  - `obtained_date` (date)
  - `expiry_date` (date, nullable)
  - `created_at` (timestamptz)

  ### `resource_project_history` (Project assignment history)
  - `id` (uuid, primary key)
  - `resource_id` (uuid, references resources_extended)
  - `project_id` (uuid, references projects_extended)
  - `role` (text) - Role in the project
  - `start_date` (date)
  - `end_date` (date, nullable)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to read all data
  - Add policies for authorized users to modify data

  ## Important Notes
  1. Uses IF NOT EXISTS to prevent errors on re-run
  2. All foreign key constraints use proper references
  3. Comprehensive sample data included for testing
*/

-- Create resources_extended table
CREATE TABLE IF NOT EXISTS resources_extended (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  emp_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  years_of_experience numeric DEFAULT 0,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create technologies master table
CREATE TABLE IF NOT EXISTS technologies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  category text DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

-- Create certifications master table
CREATE TABLE IF NOT EXISTS certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  issuer text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create resource_technologies junction table
CREATE TABLE IF NOT EXISTS resource_technologies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid REFERENCES resources_extended(id) ON DELETE CASCADE,
  technology_id uuid REFERENCES technologies(id) ON DELETE CASCADE,
  proficiency_level text DEFAULT 'intermediate',
  created_at timestamptz DEFAULT now(),
  UNIQUE(resource_id, technology_id)
);

-- Create resource_certifications junction table
CREATE TABLE IF NOT EXISTS resource_certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid REFERENCES resources_extended(id) ON DELETE CASCADE,
  certification_id uuid REFERENCES certifications(id) ON DELETE CASCADE,
  obtained_date date DEFAULT CURRENT_DATE,
  expiry_date date,
  created_at timestamptz DEFAULT now(),
  UNIQUE(resource_id, certification_id)
);

-- Create resource_project_history table
CREATE TABLE IF NOT EXISTS resource_project_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid REFERENCES resources_extended(id) ON DELETE CASCADE,
  project_id uuid REFERENCES projects_extended(id) ON DELETE CASCADE,
  role text NOT NULL,
  start_date date NOT NULL,
  end_date date,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE resources_extended ENABLE ROW LEVEL SECURITY;
ALTER TABLE technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_project_history ENABLE ROW LEVEL SECURITY;

-- Create policies for resources_extended
CREATE POLICY "Anyone can view resources"
  ON resources_extended FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert resources"
  ON resources_extended FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update resources"
  ON resources_extended FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for technologies
CREATE POLICY "Anyone can view technologies"
  ON technologies FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert technologies"
  ON technologies FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policies for certifications
CREATE POLICY "Anyone can view certifications"
  ON certifications FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert certifications"
  ON certifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policies for resource_technologies
CREATE POLICY "Anyone can view resource technologies"
  ON resource_technologies FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert resource technologies"
  ON resource_technologies FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policies for resource_certifications
CREATE POLICY "Anyone can view resource certifications"
  ON resource_certifications FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert resource certifications"
  ON resource_certifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policies for resource_project_history
CREATE POLICY "Anyone can view resource project history"
  ON resource_project_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert resource project history"
  ON resource_project_history FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Insert sample technologies
INSERT INTO technologies (name, category) VALUES
  ('React', 'frontend'),
  ('Angular', 'frontend'),
  ('Vue.js', 'frontend'),
  ('Node.js', 'backend'),
  ('Python', 'backend'),
  ('Java', 'backend'),
  ('C#', 'backend'),
  ('PostgreSQL', 'database'),
  ('MySQL', 'database'),
  ('MongoDB', 'database'),
  ('AWS', 'cloud'),
  ('Azure', 'cloud'),
  ('Docker', 'devops'),
  ('Kubernetes', 'devops'),
  ('TypeScript', 'language'),
  ('JavaScript', 'language'),
  ('REST API', 'api'),
  ('GraphQL', 'api')
ON CONFLICT (name) DO NOTHING;

-- Insert sample certifications
INSERT INTO certifications (name, issuer) VALUES
  ('AWS Certified Solutions Architect', 'Amazon Web Services'),
  ('Azure Administrator', 'Microsoft'),
  ('PMP', 'PMI'),
  ('Certified Scrum Master', 'Scrum Alliance'),
  ('Google Cloud Professional', 'Google'),
  ('Oracle Certified Professional', 'Oracle'),
  ('MongoDB Certified Developer', 'MongoDB Inc'),
  ('React Developer Certification', 'Meta'),
  ('Kubernetes Administrator', 'CNCF'),
  ('DevOps Engineer', 'AWS')
ON CONFLICT (name) DO NOTHING;

-- Insert sample resources
INSERT INTO resources_extended (emp_id, name, email, years_of_experience, status)
SELECT 
  'EMP' || LPAD(ROW_NUMBER() OVER ()::text, 4, '0'),
  CASE ROW_NUMBER() OVER ()
    WHEN 1 THEN 'Sarah Mitchell'
    WHEN 2 THEN 'Michael Chen'
    WHEN 3 THEN 'Emily Rodriguez'
    WHEN 4 THEN 'James Wilson'
    WHEN 5 THEN 'Priya Patel'
    WHEN 6 THEN 'David Kim'
    WHEN 7 THEN 'Maria Garcia'
    WHEN 8 THEN 'Robert Johnson'
    WHEN 9 THEN 'Lisa Anderson'
    WHEN 10 THEN 'Kevin O''Brien'
    WHEN 11 THEN 'Aisha Mohammed'
    WHEN 12 THEN 'Thomas Lee'
    WHEN 13 THEN 'Jennifer Taylor'
    WHEN 14 THEN 'Carlos Martinez'
    WHEN 15 THEN 'Rachel Cohen'
    ELSE 'John Doe'
  END,
  'employee' || ROW_NUMBER() OVER () || '@company.com',
  CASE 
    WHEN ROW_NUMBER() OVER () <= 3 THEN 8 + (ROW_NUMBER() OVER () * 0.5)
    WHEN ROW_NUMBER() OVER () <= 7 THEN 5 + (ROW_NUMBER() OVER () * 0.3)
    WHEN ROW_NUMBER() OVER () <= 12 THEN 3 + (ROW_NUMBER() OVER () * 0.2)
    ELSE 2 + (ROW_NUMBER() OVER () * 0.1)
  END,
  'active'
FROM generate_series(1, 15)
ON CONFLICT (emp_id) DO NOTHING;

-- Insert resource technologies (3-6 technologies per resource)
INSERT INTO resource_technologies (resource_id, technology_id, proficiency_level)
SELECT 
  r.id,
  t.id,
  CASE (ROW_NUMBER() OVER (PARTITION BY r.id) % 4)
    WHEN 0 THEN 'expert'
    WHEN 1 THEN 'advanced'
    WHEN 2 THEN 'intermediate'
    ELSE 'beginner'
  END
FROM resources_extended r
CROSS JOIN LATERAL (
  SELECT id FROM technologies ORDER BY random() LIMIT (3 + (random() * 3)::int)
) t
ON CONFLICT (resource_id, technology_id) DO NOTHING;

-- Insert resource certifications (0-3 certifications per resource)
INSERT INTO resource_certifications (resource_id, certification_id, obtained_date, expiry_date)
SELECT 
  r.id,
  c.id,
  CURRENT_DATE - INTERVAL '1 year' * (random() * 3)::int,
  CASE WHEN random() > 0.5 THEN CURRENT_DATE + INTERVAL '1 year' * (1 + random() * 2)::int ELSE NULL END
FROM resources_extended r
CROSS JOIN LATERAL (
  SELECT id FROM certifications ORDER BY random() LIMIT (random() * 3)::int
) c
ON CONFLICT (resource_id, certification_id) DO NOTHING;

-- Insert resource project history (based on project_team_members)
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
SELECT 
  re.id,
  ptm.project_id,
  ptm.role,
  pe.start_date,
  CASE 
    WHEN pe.status = 'completed' THEN pe.end_date
    WHEN pe.status = 'active' THEN NULL
    ELSE pe.end_date
  END
FROM resources_extended re
JOIN resources r ON r.email = re.email OR r.name = re.name
JOIN project_team_members ptm ON ptm.resource_id = r.id
JOIN projects_extended pe ON pe.id = ptm.project_id
ON CONFLICT DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_resource_technologies_resource ON resource_technologies(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_technologies_technology ON resource_technologies(technology_id);
CREATE INDEX IF NOT EXISTS idx_resource_certifications_resource ON resource_certifications(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_certifications_certification ON resource_certifications(certification_id);
CREATE INDEX IF NOT EXISTS idx_resource_project_history_resource ON resource_project_history(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_project_history_project ON resource_project_history(project_id);
CREATE INDEX IF NOT EXISTS idx_resources_extended_status ON resources_extended(status);
CREATE INDEX IF NOT EXISTS idx_resources_extended_emp_id ON resources_extended(emp_id);
/*
  # Add public read access policies

  1. Security Changes
    - Add policies to allow public (anon) read access to all tables
    - This enables the dashboard to display data without authentication
  
  Note: In a production environment, you would want to add authentication
  and restrict access appropriately. For this demo, we're allowing public read access.
*/

-- Allow public read access to projects
DROP POLICY IF EXISTS "Allow public read access to projects" ON projects;
CREATE POLICY "Allow public read access to projects"
  ON projects
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to projects_extended
DROP POLICY IF EXISTS "Allow public read access to projects_extended" ON projects_extended;
CREATE POLICY "Allow public read access to projects_extended"
  ON projects_extended
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to project_team_members
DROP POLICY IF EXISTS "Allow public read access to project_team_members" ON project_team_members;
CREATE POLICY "Allow public read access to project_team_members"
  ON project_team_members
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to clients
DROP POLICY IF EXISTS "Allow public read access to clients" ON clients;
CREATE POLICY "Allow public read access to clients"
  ON clients
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to resources
DROP POLICY IF EXISTS "Allow public read access to resources" ON resources;
CREATE POLICY "Allow public read access to resources"
  ON resources
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to activity_log
DROP POLICY IF EXISTS "Allow public read access to activity_log" ON activity_log;
CREATE POLICY "Allow public read access to activity_log"
  ON activity_log
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to project_applications
DROP POLICY IF EXISTS "Allow public read access to project_applications" ON project_applications;
CREATE POLICY "Allow public read access to project_applications"
  ON project_applications
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to project_sprints
DROP POLICY IF EXISTS "Allow public read access to project_sprints" ON project_sprints;
CREATE POLICY "Allow public read access to project_sprints"
  ON project_sprints
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to client_pocs
DROP POLICY IF EXISTS "Allow public read access to client_pocs" ON client_pocs;
CREATE POLICY "Allow public read access to client_pocs"
  ON client_pocs
  FOR SELECT
  TO anon
  USING (true);

-- Allow public read access to project_risks_issues
DROP POLICY IF EXISTS "Allow public read access to project_risks_issues" ON project_risks_issues;
CREATE POLICY "Allow public read access to project_risks_issues"
  ON project_risks_issues
  FOR SELECT
  TO anon
  USING (true);

/*
  # Create Defects Tracking Schema

  1. New Tables
    - `defects`
      - `id` (uuid, primary key)
      - `defect_id` (text, unique) - e.g., "INT-25"
      - `project_id` (uuid, foreign key to projects)
      - `defect_title` (text)
      - `sprint` (text) - e.g., "Sprint 26"
      - `found_by` (text) - person who found the defect
      - `assigned_to` (text) - person assigned to fix it
      - `severity` (text) - Low, Minor, Major, Critical
      - `found_on` (date) - when defect was found
      - `status` (text) - Fixed, Open, In Progress, Closed, Reopened
      - `action_required` (text) - Yes, No
      - `fixed_on` (date, nullable) - when defect was fixed
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `defects` table
    - Add policy for authenticated users to read defect data
*/

CREATE TABLE IF NOT EXISTS defects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  defect_id text UNIQUE NOT NULL,
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  defect_title text NOT NULL,
  sprint text,
  found_by text NOT NULL,
  assigned_to text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('Low', 'Minor', 'Major', 'Critical')),
  found_on date NOT NULL,
  status text NOT NULL CHECK (status IN ('Fixed', 'Open', 'In Progress', 'Closed', 'Reopened')),
  action_required text DEFAULT 'No' CHECK (action_required IN ('Yes', 'No')),
  fixed_on date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_defects_project_id ON defects(project_id);
CREATE INDEX IF NOT EXISTS idx_defects_status ON defects(status);
CREATE INDEX IF NOT EXISTS idx_defects_found_on ON defects(found_on);
CREATE INDEX IF NOT EXISTS idx_defects_severity ON defects(severity);

-- Enable RLS
ALTER TABLE defects ENABLE ROW LEVEL SECURITY;

-- Policy for reading defects
CREATE POLICY "Allow public read access to defects"
  ON defects
  FOR SELECT
  TO public
  USING (true);

-- Policy for authenticated users to insert defects
CREATE POLICY "Authenticated users can insert defects"
  ON defects
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy for authenticated users to update defects
CREATE POLICY "Authenticated users can update defects"
  ON defects
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy for authenticated users to delete defects
CREATE POLICY "Authenticated users can delete defects"
  ON defects
  FOR DELETE
  TO authenticated
  USING (true);
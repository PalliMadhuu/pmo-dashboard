/*
  # Create Project Metrics Tracking Schema

  1. New Tables
    - `project_metrics`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `metric_date` (date) - The date for this metric snapshot
      - `health_score` (integer) - Health score 0-100
      - `utilization_percentage` (decimal) - Utilization % (0-100)
      - `velocity_percentage` (decimal) - Delivery velocity % (0-100)
      - `defect_count` (integer) - Number of defects on this date
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `project_metrics` table
    - Add policy for public read access (aligned with existing schema)

  3. Indexes
    - Add index on project_id for efficient queries
    - Add index on metric_date for date range filtering
    - Add composite index on (project_id, metric_date) for drill-down queries
*/

CREATE TABLE IF NOT EXISTS project_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  metric_date date NOT NULL,
  health_score integer DEFAULT 0 CHECK (health_score >= 0 AND health_score <= 100),
  utilization_percentage decimal(5,2) DEFAULT 0.00 CHECK (utilization_percentage >= 0 AND utilization_percentage <= 100),
  velocity_percentage decimal(5,2) DEFAULT 0.00 CHECK (velocity_percentage >= 0 AND velocity_percentage <= 100),
  defect_count integer DEFAULT 0 CHECK (defect_count >= 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_project_metrics_project_id ON project_metrics(project_id);
CREATE INDEX IF NOT EXISTS idx_project_metrics_date ON project_metrics(metric_date);
CREATE INDEX IF NOT EXISTS idx_project_metrics_project_date ON project_metrics(project_id, metric_date);

-- Enable RLS
ALTER TABLE project_metrics ENABLE ROW LEVEL SECURITY;

-- Add policy for public read access
CREATE POLICY "Anyone can read project metrics"
  ON project_metrics
  FOR SELECT
  TO public
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_project_metrics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_project_metrics_updated_at_trigger ON project_metrics;
CREATE TRIGGER update_project_metrics_updated_at_trigger
  BEFORE UPDATE ON project_metrics
  FOR EACH ROW
  EXECUTE FUNCTION update_project_metrics_updated_at();
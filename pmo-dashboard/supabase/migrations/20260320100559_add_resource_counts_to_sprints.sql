/*
  # Add Resource Counts to Project Sprints

  1. Changes
    - Add onboarded_resources column to track onboarded resources count
    - Add reserves_resources column to track reserves count
    - Add resource_pool_count column to track resource pool count
    - Update existing sprints with sample data
  
  2. Notes
    - These columns help track team composition per sprint
    - Data is initialized based on team size variations
*/

-- Add resource count columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_sprints' AND column_name = 'onboarded_resources'
  ) THEN
    ALTER TABLE project_sprints ADD COLUMN onboarded_resources INTEGER DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_sprints' AND column_name = 'reserves_resources'
  ) THEN
    ALTER TABLE project_sprints ADD COLUMN reserves_resources INTEGER DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_sprints' AND column_name = 'resource_pool_count'
  ) THEN
    ALTER TABLE project_sprints ADD COLUMN resource_pool_count INTEGER DEFAULT 0;
  END IF;
END $$;

-- Update existing sprints with sample resource counts
UPDATE project_sprints 
SET 
  onboarded_resources = FLOOR(RANDOM() * 8 + 5)::INTEGER,  -- 5-12 onboarded
  reserves_resources = FLOOR(RANDOM() * 3)::INTEGER,        -- 0-2 reserves
  resource_pool_count = FLOOR(RANDOM() * 2)::INTEGER        -- 0-1 pool
WHERE onboarded_resources = 0;
/*
  # Add Project Manager and PMO Columns

  1. Changes
    - Add `project_manager` column to `projects_extended` table
    - Add `pmo` column to `projects_extended` table
    - Store the names of project manager and PMO for each project
    - Default to empty string for existing projects

  2. Notes
    - This is a non-destructive change
    - Existing projects will have empty fields
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects_extended' AND column_name = 'project_manager'
  ) THEN
    ALTER TABLE projects_extended ADD COLUMN project_manager text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects_extended' AND column_name = 'pmo'
  ) THEN
    ALTER TABLE projects_extended ADD COLUMN pmo text DEFAULT '';
  END IF;
END $$;

UPDATE projects_extended
SET 
  project_manager = CASE 
    WHEN name LIKE '%E-commerce%' THEN 'Sarah Johnson'
    WHEN name LIKE '%Mobile Banking%' THEN 'Michael Chen'
    ELSE project_manager
  END,
  pmo = CASE 
    WHEN name LIKE '%E-commerce%' THEN 'David Williams'
    WHEN name LIKE '%Mobile Banking%' THEN 'Emily Rodriguez'
    ELSE pmo
  END
WHERE name LIKE '%E-commerce%' OR name LIKE '%Mobile Banking%';
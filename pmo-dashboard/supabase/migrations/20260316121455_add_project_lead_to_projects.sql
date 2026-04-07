/*
  # Add Project Lead to Projects

  1. Changes
    - Add `project_lead` column to `projects_extended` table
    - Store the name of the project lead/manager for each project
    - Default to empty string for existing projects

  2. Notes
    - This is a non-destructive change
    - Existing projects will have an empty project_lead field
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects_extended' AND column_name = 'project_lead'
  ) THEN
    ALTER TABLE projects_extended ADD COLUMN project_lead text DEFAULT '';
  END IF;
END $$;
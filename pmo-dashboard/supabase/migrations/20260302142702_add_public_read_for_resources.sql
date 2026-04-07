/*
  # Add Public Read Access for Resource Dashboard

  ## Overview
  This migration adds public read policies to allow unauthenticated access
  to resource-related tables for read-only operations.

  ## Security Changes
  - Add public SELECT policies for:
    - resources_extended
    - technologies
    - certifications
    - resource_technologies
    - resource_certifications
    - resource_project_history

  ## Important Notes
  1. Only SELECT operations are allowed publicly
  2. Write operations still require authentication
  3. This enables the Resource Dashboard to display data without login
*/

-- Drop existing restrictive policies and create public read policies for resources_extended
DROP POLICY IF EXISTS "Anyone can view resources" ON resources_extended;

CREATE POLICY "Public read access for resources"
  ON resources_extended FOR SELECT
  USING (true);

-- Drop existing restrictive policies and create public read policies for technologies
DROP POLICY IF EXISTS "Anyone can view technologies" ON technologies;

CREATE POLICY "Public read access for technologies"
  ON technologies FOR SELECT
  USING (true);

-- Drop existing restrictive policies and create public read policies for certifications
DROP POLICY IF EXISTS "Anyone can view certifications" ON certifications;

CREATE POLICY "Public read access for certifications"
  ON certifications FOR SELECT
  USING (true);

-- Drop existing restrictive policies and create public read policies for resource_technologies
DROP POLICY IF EXISTS "Anyone can view resource technologies" ON resource_technologies;

CREATE POLICY "Public read access for resource technologies"
  ON resource_technologies FOR SELECT
  USING (true);

-- Drop existing restrictive policies and create public read policies for resource_certifications
DROP POLICY IF EXISTS "Anyone can view resource certifications" ON resource_certifications;

CREATE POLICY "Public read access for resource certifications"
  ON resource_certifications FOR SELECT
  USING (true);

-- Drop existing restrictive policies and create public read policies for resource_project_history
DROP POLICY IF EXISTS "Anyone can view resource project history" ON resource_project_history;

CREATE POLICY "Public read access for resource project history"
  ON resource_project_history FOR SELECT
  USING (true);
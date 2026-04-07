/*
  # Add Practice Area to Resources

  ## Overview
  This migration adds a practice_area field to track which practice area each resource belongs to.

  ## Changes
  1. Add `practice_area` column to `resources_extended` table
  2. Add `practice_start_date` column to track when the resource joined the practice
  3. Create new resources for each practice area

  ## Practice Areas
  - Azure Apps: 45 resources
  - AI: 32 resources
  - Data: 28 resources
  - Open Source: 51 resources
  - QA: 19 resources
*/

-- Add practice_area column to resources_extended
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resources_extended' AND column_name = 'practice_area'
  ) THEN
    ALTER TABLE resources_extended ADD COLUMN practice_area text DEFAULT 'General';
  END IF;
END $$;

-- Add practice_start_date column to resources_extended
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resources_extended' AND column_name = 'practice_start_date'
  ) THEN
    ALTER TABLE resources_extended ADD COLUMN practice_start_date date DEFAULT CURRENT_DATE;
  END IF;
END $$;

-- Azure Apps: 45 resources
INSERT INTO resources_extended (emp_id, name, email, years_of_experience, status, practice_area, practice_start_date)
SELECT 
  'EMP' || LPAD((1000 + ROW_NUMBER() OVER ())::text, 4, '0'),
  'Azure Engineer ' || ROW_NUMBER() OVER (),
  'azure.eng' || ROW_NUMBER() OVER () || '@company.com',
  2 + (random() * 8)::numeric,
  'active',
  'Azure Apps',
  CURRENT_DATE - INTERVAL '1 year' * (random() * 3)::int
FROM generate_series(1, 45)
ON CONFLICT (emp_id) DO NOTHING;

-- AI: 32 resources
INSERT INTO resources_extended (emp_id, name, email, years_of_experience, status, practice_area, practice_start_date)
SELECT 
  'EMP' || LPAD((2000 + ROW_NUMBER() OVER ())::text, 4, '0'),
  'AI Specialist ' || ROW_NUMBER() OVER (),
  'ai.specialist' || ROW_NUMBER() OVER () || '@company.com',
  3 + (random() * 7)::numeric,
  'active',
  'AI',
  CURRENT_DATE - INTERVAL '1 year' * (random() * 2)::int
FROM generate_series(1, 32)
ON CONFLICT (emp_id) DO NOTHING;

-- Data: 28 resources
INSERT INTO resources_extended (emp_id, name, email, years_of_experience, status, practice_area, practice_start_date)
SELECT 
  'EMP' || LPAD((3000 + ROW_NUMBER() OVER ())::text, 4, '0'),
  'Data Engineer ' || ROW_NUMBER() OVER (),
  'data.eng' || ROW_NUMBER() OVER () || '@company.com',
  3 + (random() * 6)::numeric,
  'active',
  'Data',
  CURRENT_DATE - INTERVAL '1 year' * (random() * 2.5)::int
FROM generate_series(1, 28)
ON CONFLICT (emp_id) DO NOTHING;

-- Open Source: 51 resources
INSERT INTO resources_extended (emp_id, name, email, years_of_experience, status, practice_area, practice_start_date)
SELECT 
  'EMP' || LPAD((4000 + ROW_NUMBER() OVER ())::text, 4, '0'),
  'OSS Developer ' || ROW_NUMBER() OVER (),
  'oss.dev' || ROW_NUMBER() OVER () || '@company.com',
  2 + (random() * 9)::numeric,
  'active',
  'Open Source',
  CURRENT_DATE - INTERVAL '1 year' * (random() * 4)::int
FROM generate_series(1, 51)
ON CONFLICT (emp_id) DO NOTHING;

-- QA: 19 resources
INSERT INTO resources_extended (emp_id, name, email, years_of_experience, status, practice_area, practice_start_date)
SELECT 
  'EMP' || LPAD((5000 + ROW_NUMBER() OVER ())::text, 4, '0'),
  'QA Engineer ' || ROW_NUMBER() OVER (),
  'qa.eng' || ROW_NUMBER() OVER () || '@company.com',
  2 + (random() * 6)::numeric,
  'active',
  'QA',
  CURRENT_DATE - INTERVAL '1 year' * (random() * 2)::int
FROM generate_series(1, 19)
ON CONFLICT (emp_id) DO NOTHING;

-- Assign technologies to practice area resources
INSERT INTO resource_technologies (resource_id, technology_id, proficiency_level)
SELECT 
  r.id,
  t.id,
  CASE (random() * 3)::int
    WHEN 0 THEN 'expert'
    WHEN 1 THEN 'advanced'
    WHEN 2 THEN 'intermediate'
    ELSE 'beginner'
  END
FROM resources_extended r
CROSS JOIN LATERAL (
  SELECT id FROM technologies 
  WHERE 
    (r.practice_area = 'Azure Apps' AND category IN ('cloud', 'backend', 'devops')) OR
    (r.practice_area = 'AI' AND category IN ('backend', 'language')) OR
    (r.practice_area = 'Data' AND category IN ('database', 'backend')) OR
    (r.practice_area = 'Open Source' AND category IN ('frontend', 'backend', 'language')) OR
    (r.practice_area = 'QA' AND category IN ('frontend', 'backend', 'devops'))
  ORDER BY random() 
  LIMIT (3 + (random() * 3)::int)
) t
WHERE r.practice_area IN ('Azure Apps', 'AI', 'Data', 'Open Source', 'QA')
ON CONFLICT (resource_id, technology_id) DO NOTHING;

-- Create index for practice_area for better query performance
CREATE INDEX IF NOT EXISTS idx_resources_extended_practice_area ON resources_extended(practice_area);

/*
  # Add Story Points to Defects

  1. Changes
    - Add story_points column to defects table
    - Set default value to 0
    - Update existing records with sample story points based on severity
  
  2. Notes
    - Story points help track the impact of defects
    - Higher severity defects typically have higher story points
*/

-- Add story_points column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'defects' AND column_name = 'story_points'
  ) THEN
    ALTER TABLE defects ADD COLUMN story_points INTEGER DEFAULT 0;
  END IF;
END $$;

-- Update existing defects with story points based on severity
UPDATE defects 
SET story_points = 
  CASE severity
    WHEN 'Critical' THEN FLOOR(RANDOM() * 5 + 8)::INTEGER  -- 8-12 points
    WHEN 'Major' THEN FLOOR(RANDOM() * 4 + 5)::INTEGER     -- 5-8 points
    WHEN 'Minor' THEN FLOOR(RANDOM() * 3 + 2)::INTEGER     -- 2-4 points
    WHEN 'Low' THEN FLOOR(RANDOM() * 2 + 1)::INTEGER       -- 1-2 points
    ELSE 3
  END
WHERE story_points = 0 OR story_points IS NULL;
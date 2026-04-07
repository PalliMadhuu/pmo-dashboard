/*
  # Add Billable Status to Resources Extended

  1. Changes
    - Add `billable_status` column to `resources_extended` table
    - Default value is 'Y' (billable)
    - Update existing resources with realistic billable allocation (approximately 60% billable)

  2. Notes
    - Billable status indicates whether a resource is currently billable to a client
    - 'Y' = Billable, 'N' = Non-billable
*/

-- Add billable_status column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resources_extended' AND column_name = 'billable_status'
  ) THEN
    ALTER TABLE resources_extended ADD COLUMN billable_status text DEFAULT 'Y';
  END IF;
END $$;

-- Update existing resources with realistic billable allocation (60% billable, 40% non-billable)
UPDATE resources_extended
SET billable_status = CASE
  WHEN random() < 0.6075 THEN 'Y'
  ELSE 'N'
END
WHERE billable_status = 'Y';

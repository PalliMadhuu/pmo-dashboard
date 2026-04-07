/*
  # Migrate Billable Status to Descriptive Values

  1. Changes
    - Convert billable_status from Y/N to Onboarded/Reserves/Resource Pool
    - Update all existing 'Y' values to 'Onboarded'
    - Update all existing 'N' values to 'Reserves'
    - Add constraint to enforce new valid values
  
  2. Notes
    - This migration transforms the data to use descriptive status names
    - Resource Pool is added as a new third status option
*/

-- First, remove the existing constraint if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'resources_extended_billable_status_check' 
    AND table_name = 'resources_extended'
  ) THEN
    ALTER TABLE resources_extended DROP CONSTRAINT resources_extended_billable_status_check;
  END IF;
END $$;

-- Update existing data from Y/N to descriptive values
UPDATE resources_extended SET billable_status = 'Onboarded' WHERE billable_status = 'Y';
UPDATE resources_extended SET billable_status = 'Reserves' WHERE billable_status = 'N';

-- Add the new constraint with all three options
ALTER TABLE resources_extended 
ADD CONSTRAINT resources_extended_billable_status_check 
CHECK (billable_status IN ('Onboarded', 'Reserves', 'Resource Pool'));
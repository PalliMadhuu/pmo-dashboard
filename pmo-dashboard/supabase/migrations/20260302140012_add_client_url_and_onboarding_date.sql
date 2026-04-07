/*
  # Add URL and Onboarding Date to Clients Table

  1. Changes
    - Add url column to clients table for client website/application URL
    - Add onboarded_at column to track when client was onboarded
    - Update existing clients with sample data
  
  2. Security
    - No changes to RLS policies (already configured)
*/

-- Add url column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'url'
  ) THEN
    ALTER TABLE clients ADD COLUMN url text;
  END IF;
END $$;

-- Add onboarded_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'onboarded_at'
  ) THEN
    ALTER TABLE clients ADD COLUMN onboarded_at date DEFAULT CURRENT_DATE;
  END IF;
END $$;

-- Update existing clients with sample URLs and onboarding dates
UPDATE clients
SET 
  url = CASE name
    WHEN 'Acme Corporation' THEN 'https://www.acmecorp.com'
    WHEN 'Tech Innovations Inc' THEN 'https://www.techinnovations.io'
    WHEN 'Global Solutions Ltd' THEN 'https://www.globalsolutions.com'
    WHEN 'Digital First Corp' THEN 'https://www.digitalfirst.com'
    WHEN 'Future Systems' THEN 'https://www.futuresystems.tech'
    WHEN 'Cloud Dynamics' THEN 'https://www.clouddynamics.io'
    WHEN 'Smart Ventures' THEN 'https://www.smartventures.com'
    WHEN 'Next Gen Technologies' THEN 'https://www.nextgentech.com'
    ELSE 'https://www.example.com'
  END,
  onboarded_at = CASE name
    WHEN 'Acme Corporation' THEN '2024-01-15'
    WHEN 'Tech Innovations Inc' THEN '2024-03-22'
    WHEN 'Global Solutions Ltd' THEN '2024-05-10'
    WHEN 'Digital First Corp' THEN '2024-07-08'
    WHEN 'Future Systems' THEN '2024-09-14'
    WHEN 'Cloud Dynamics' THEN '2024-11-03'
    WHEN 'Smart Ventures' THEN '2025-01-20'
    WHEN 'Next Gen Technologies' THEN '2025-03-15'
    ELSE CURRENT_DATE
  END
WHERE url IS NULL;

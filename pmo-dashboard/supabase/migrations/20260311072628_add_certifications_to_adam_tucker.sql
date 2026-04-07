/*
  # Add Certifications to Adam Tucker

  1. New Data
    - Add several professional certifications for Adam Tucker:
      - AWS Certified Solutions Architect - Associate
      - Microsoft Azure Fundamentals
      - Scrum Master Certification (CSM)
    
  2. Changes
    - Insert certification records into `certifications` table if they don't exist
    - Link certifications to Adam Tucker in `resource_certifications` table
    - Set appropriate obtained dates and expiry dates
*/

-- Insert certifications if they don't exist
INSERT INTO certifications (name, issuer)
VALUES 
  ('AWS Certified Solutions Architect - Associate', 'Amazon Web Services'),
  ('Microsoft Azure Fundamentals', 'Microsoft'),
  ('Certified ScrumMaster (CSM)', 'Scrum Alliance')
ON CONFLICT (name) DO NOTHING;

-- Add certifications to Adam Tucker
INSERT INTO resource_certifications (resource_id, certification_id, obtained_date, expiry_date)
SELECT 
  '31ae2f2e-55b2-4835-ace1-c94001b91ed5'::uuid,
  c.id,
  CASE 
    WHEN c.name = 'AWS Certified Solutions Architect - Associate' THEN '2023-06-15'::date
    WHEN c.name = 'Microsoft Azure Fundamentals' THEN '2024-01-20'::date
    WHEN c.name = 'Certified ScrumMaster (CSM)' THEN '2022-11-10'::date
  END,
  CASE 
    WHEN c.name = 'AWS Certified Solutions Architect - Associate' THEN '2026-06-15'::date
    WHEN c.name = 'Certified ScrumMaster (CSM)' THEN '2024-11-10'::date
    ELSE NULL
  END
FROM certifications c
WHERE c.name IN (
  'AWS Certified Solutions Architect - Associate',
  'Microsoft Azure Fundamentals',
  'Certified ScrumMaster (CSM)'
)
ON CONFLICT DO NOTHING;
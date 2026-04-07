/*
  # Add Designation Column and Update Resource Data

  ## Changes Made
  
  1. Schema Updates
    - Add `designation` column to `resources_extended` table to store job titles
  
  2. Data Updates
    - Update existing resources with realistic names and designations
    - Update years of experience with decimal precision (1 decimal place)
    - Add certifications data for resources
  
  3. Sample Designations
    - Senior Software Engineer
    - Lead Developer
    - Full Stack Developer
    - Backend Engineer
    - Frontend Developer
    - DevOps Engineer
    - Solutions Architect
    - Technical Lead
    
  ## Important Notes
  - Uses IF NOT EXISTS to prevent errors on re-run
  - Preserves existing data while adding new fields
  - Decimal precision limited to 1 place for years of experience
*/

-- Add designation column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resources_extended' AND column_name = 'designation'
  ) THEN
    ALTER TABLE resources_extended ADD COLUMN designation text DEFAULT 'Software Engineer';
  END IF;
END $$;

-- Update existing resources with realistic data
UPDATE resources_extended SET
  name = CASE emp_id
    WHEN 'EMP0001' THEN 'Sarah Mitchell'
    WHEN 'EMP0002' THEN 'Michael Chen'
    WHEN 'EMP0003' THEN 'Emily Rodriguez'
    WHEN 'EMP0004' THEN 'James Wilson'
    WHEN 'EMP0005' THEN 'Priya Patel'
    WHEN 'EMP0006' THEN 'David Kim'
    WHEN 'EMP0007' THEN 'Maria Garcia'
    WHEN 'EMP0008' THEN 'Robert Johnson'
    WHEN 'EMP0009' THEN 'Lisa Anderson'
    WHEN 'EMP0010' THEN 'Kevin O''Brien'
    WHEN 'EMP0011' THEN 'Aisha Mohammed'
    WHEN 'EMP0012' THEN 'Thomas Lee'
    WHEN 'EMP0013' THEN 'Jennifer Taylor'
    WHEN 'EMP0014' THEN 'Carlos Martinez'
    WHEN 'EMP0015' THEN 'Rachel Cohen'
    ELSE name
  END,
  designation = CASE emp_id
    WHEN 'EMP0001' THEN 'Senior Software Engineer'
    WHEN 'EMP0002' THEN 'Lead Full Stack Developer'
    WHEN 'EMP0003' THEN 'Solutions Architect'
    WHEN 'EMP0004' THEN 'Technical Lead'
    WHEN 'EMP0005' THEN 'Senior Backend Engineer'
    WHEN 'EMP0006' THEN 'DevOps Engineer'
    WHEN 'EMP0007' THEN 'Frontend Developer'
    WHEN 'EMP0008' THEN 'Senior Solutions Architect'
    WHEN 'EMP0009' THEN 'Full Stack Developer'
    WHEN 'EMP0010' THEN 'Backend Engineer'
    WHEN 'EMP0011' THEN 'Cloud Solutions Architect'
    WHEN 'EMP0012' THEN 'Senior DevOps Engineer'
    WHEN 'EMP0013' THEN 'Frontend Developer'
    WHEN 'EMP0014' THEN 'Software Engineer'
    WHEN 'EMP0015' THEN 'Lead Backend Engineer'
    ELSE 'Software Engineer'
  END,
  years_of_experience = CASE emp_id
    WHEN 'EMP0001' THEN 8.5
    WHEN 'EMP0002' THEN 10.2
    WHEN 'EMP0003' THEN 12.7
    WHEN 'EMP0004' THEN 9.3
    WHEN 'EMP0005' THEN 7.8
    WHEN 'EMP0006' THEN 6.4
    WHEN 'EMP0007' THEN 4.2
    WHEN 'EMP0008' THEN 15.6
    WHEN 'EMP0009' THEN 5.9
    WHEN 'EMP0010' THEN 4.7
    WHEN 'EMP0011' THEN 11.3
    WHEN 'EMP0012' THEN 8.1
    WHEN 'EMP0013' THEN 3.5
    WHEN 'EMP0014' THEN 2.8
    WHEN 'EMP0015' THEN 7.2
    ELSE years_of_experience
  END,
  email = CASE emp_id
    WHEN 'EMP0001' THEN 'sarah.mitchell@company.com'
    WHEN 'EMP0002' THEN 'michael.chen@company.com'
    WHEN 'EMP0003' THEN 'emily.rodriguez@company.com'
    WHEN 'EMP0004' THEN 'james.wilson@company.com'
    WHEN 'EMP0005' THEN 'priya.patel@company.com'
    WHEN 'EMP0006' THEN 'david.kim@company.com'
    WHEN 'EMP0007' THEN 'maria.garcia@company.com'
    WHEN 'EMP0008' THEN 'robert.johnson@company.com'
    WHEN 'EMP0009' THEN 'lisa.anderson@company.com'
    WHEN 'EMP0010' THEN 'kevin.obrien@company.com'
    WHEN 'EMP0011' THEN 'aisha.mohammed@company.com'
    WHEN 'EMP0012' THEN 'thomas.lee@company.com'
    WHEN 'EMP0013' THEN 'jennifer.taylor@company.com'
    WHEN 'EMP0014' THEN 'carlos.martinez@company.com'
    WHEN 'EMP0015' THEN 'rachel.cohen@company.com'
    ELSE email
  END
WHERE emp_id IN ('EMP0001', 'EMP0002', 'EMP0003', 'EMP0004', 'EMP0005', 'EMP0006', 'EMP0007', 'EMP0008', 'EMP0009', 'EMP0010', 'EMP0011', 'EMP0012', 'EMP0013', 'EMP0014', 'EMP0015');

-- Insert certifications for resources (2-4 per resource)
INSERT INTO resource_certifications (resource_id, certification_id, obtained_date, expiry_date)
SELECT 
  re.id,
  c.id,
  CURRENT_DATE - INTERVAL '6 months' - (random() * INTERVAL '2 years'),
  CASE 
    WHEN c.name IN ('AWS Certified Solutions Architect', 'Azure Administrator', 'Google Cloud Professional') 
    THEN CURRENT_DATE + INTERVAL '2 years' + (random() * INTERVAL '1 year')
    WHEN c.name IN ('Certified Scrum Master', 'PMP')
    THEN NULL
    ELSE CURRENT_DATE + INTERVAL '1 year' + (random() * INTERVAL '2 years')
  END
FROM resources_extended re
CROSS JOIN LATERAL (
  SELECT id, name FROM certifications 
  WHERE 
    CASE re.emp_id
      WHEN 'EMP0001' THEN name IN ('AWS Certified Solutions Architect', 'Certified Scrum Master', 'React Developer Certification')
      WHEN 'EMP0002' THEN name IN ('AWS Certified Solutions Architect', 'Kubernetes Administrator', 'MongoDB Certified Developer')
      WHEN 'EMP0003' THEN name IN ('Azure Administrator', 'PMP', 'Oracle Certified Professional')
      WHEN 'EMP0004' THEN name IN ('AWS Certified Solutions Architect', 'PMP', 'DevOps Engineer')
      WHEN 'EMP0005' THEN name IN ('Oracle Certified Professional', 'MongoDB Certified Developer')
      WHEN 'EMP0006' THEN name IN ('DevOps Engineer', 'Kubernetes Administrator', 'AWS Certified Solutions Architect')
      WHEN 'EMP0007' THEN name IN ('React Developer Certification')
      WHEN 'EMP0008' THEN name IN ('Azure Administrator', 'Google Cloud Professional', 'PMP', 'AWS Certified Solutions Architect')
      WHEN 'EMP0009' THEN name IN ('React Developer Certification', 'MongoDB Certified Developer')
      WHEN 'EMP0010' THEN name IN ('Oracle Certified Professional', 'DevOps Engineer')
      WHEN 'EMP0011' THEN name IN ('Google Cloud Professional', 'AWS Certified Solutions Architect', 'Kubernetes Administrator')
      WHEN 'EMP0012' THEN name IN ('DevOps Engineer', 'Kubernetes Administrator', 'AWS Certified Solutions Architect')
      WHEN 'EMP0013' THEN name IN ('React Developer Certification')
      WHEN 'EMP0014' THEN name IN ('Certified Scrum Master')
      WHEN 'EMP0015' THEN name IN ('Oracle Certified Professional', 'MongoDB Certified Developer', 'DevOps Engineer')
      ELSE FALSE
    END
) c
ON CONFLICT (resource_id, certification_id) DO NOTHING;
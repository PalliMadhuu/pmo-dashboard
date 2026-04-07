/*
  # Add Comprehensive Project History Data for Resources

  ## Purpose
  Add detailed project history records for resources to populate the Resource Profile view
  
  ## Changes
  - Add 3-5 project history entries per resource
  - Include various roles: Senior Developer, Tech Lead, Full Stack Developer, Backend Engineer, etc.
  - Set realistic start and end dates spanning 2-4 years
  - Mix of active (no end date) and completed projects (with end date)
  
  ## Sample Data
  - Sarah Mitchell (EMP0001): 4 projects - Senior Developer/Tech Lead roles
  - Michael Chen (EMP0002): 5 projects - Lead Developer roles
  - Emily Rodriguez (EMP0003): 4 projects - Solutions Architect roles
  - James Wilson (EMP0004): 4 projects - Technical Lead roles
  - Priya Patel (EMP0005): 4 projects - Backend Engineer roles
*/

-- Clear existing project history to avoid duplicates
DELETE FROM resource_project_history;

-- Sarah Mitchell (EMP0001) - Senior Software Engineer
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
VALUES
  ('9f8890de-5520-4e33-8ed4-93950ccb1963', '1853ffc0-3e76-4b19-b0ca-fff3708b4f9c', 'Senior Full Stack Developer', '2022-03-15', '2023-08-20'),
  ('9f8890de-5520-4e33-8ed4-93950ccb1963', '8c107fc0-4c00-4c93-8373-018387b50084', 'Tech Lead', '2023-09-01', '2024-06-30'),
  ('9f8890de-5520-4e33-8ed4-93950ccb1963', '225cfe99-6874-474f-b04c-870732f011b9', 'Senior Developer', '2024-07-15', '2025-01-10'),
  ('9f8890de-5520-4e33-8ed4-93950ccb1963', '946b99a7-1f9e-41f6-995c-a41db7d6aeb7', 'Tech Lead', '2025-02-01', NULL);

-- Michael Chen (EMP0002) - Lead Full Stack Developer
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
VALUES
  ('56b9467d-5dce-4c0b-9f12-6c2dda9f0b72', 'db11f435-af8c-40d3-9006-b9b4aff0f3f0', 'Lead Developer', '2021-06-01', '2022-11-15'),
  ('56b9467d-5dce-4c0b-9f12-6c2dda9f0b72', '1be56810-8189-4b56-bab5-5f9e2a49d247', 'Lead Full Stack Developer', '2022-12-01', '2023-10-20'),
  ('56b9467d-5dce-4c0b-9f12-6c2dda9f0b72', '4f244f82-26c9-4a98-b4dc-6704108cca38', 'Technical Lead', '2023-11-01', '2024-09-15'),
  ('56b9467d-5dce-4c0b-9f12-6c2dda9f0b72', 'eaf01e2e-504b-49a9-a506-14e5ad9e1870', 'Lead Developer', '2024-10-01', NULL),
  ('56b9467d-5dce-4c0b-9f12-6c2dda9f0b72', 'bed01df0-8458-4372-afc1-3a11cc865d24', 'Architecture Lead', '2025-01-15', NULL);

-- Emily Rodriguez (EMP0003) - Solutions Architect
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
VALUES
  ('cbeee79b-7de0-41f8-8675-fefbc6d1b17b', '1ad6f266-c5ab-43eb-8162-c7942d666f2d', 'Solutions Architect', '2021-01-10', '2022-09-30'),
  ('cbeee79b-7de0-41f8-8675-fefbc6d1b17b', '1853ffc0-3e76-4b19-b0ca-fff3708b4f9c', 'Senior Solutions Architect', '2022-10-15', '2023-12-20'),
  ('cbeee79b-7de0-41f8-8675-fefbc6d1b17b', '1be56810-8189-4b56-bab5-5f9e2a49d247', 'Principal Architect', '2024-01-05', '2024-11-30'),
  ('cbeee79b-7de0-41f8-8675-fefbc6d1b17b', '225cfe99-6874-474f-b04c-870732f011b9', 'Solutions Architect', '2024-12-15', NULL);

-- James Wilson (EMP0004) - Technical Lead
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
VALUES
  ('32b440be-4fd7-4fd9-bfaf-32ec732909ba', '8c107fc0-4c00-4c93-8373-018387b50084', 'Senior Developer', '2022-05-01', '2023-03-15'),
  ('32b440be-4fd7-4fd9-bfaf-32ec732909ba', '4f244f82-26c9-4a98-b4dc-6704108cca38', 'Technical Lead', '2023-04-01', '2024-02-28'),
  ('32b440be-4fd7-4fd9-bfaf-32ec732909ba', 'bed01df0-8458-4372-afc1-3a11cc865d24', 'Technical Lead', '2024-03-15', '2024-12-10'),
  ('32b440be-4fd7-4fd9-bfaf-32ec732909ba', '946b99a7-1f9e-41f6-995c-a41db7d6aeb7', 'Engineering Lead', '2025-01-05', NULL);

-- Priya Patel (EMP0005) - Senior Backend Engineer
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
VALUES
  ('4c01c039-18b3-4c7b-b991-b79012b51783', 'db11f435-af8c-40d3-9006-b9b4aff0f3f0', 'Backend Engineer', '2022-08-01', '2023-05-20'),
  ('4c01c039-18b3-4c7b-b991-b79012b51783', 'eaf01e2e-504b-49a9-a506-14e5ad9e1870', 'Senior Backend Engineer', '2023-06-01', '2024-04-15'),
  ('4c01c039-18b3-4c7b-b991-b79012b51783', '225cfe99-6874-474f-b04c-870732f011b9', 'Senior Backend Engineer', '2024-05-01', '2024-12-30'),
  ('4c01c039-18b3-4c7b-b991-b79012b51783', '1ad6f266-c5ab-43eb-8162-c7942d666f2d', 'Lead Backend Engineer', '2025-01-10', NULL);

-- Add more resources with varied history
INSERT INTO resource_project_history (resource_id, project_id, role, start_date, end_date)
SELECT 
  re.id,
  pe.id,
  CASE (random() * 5)::int
    WHEN 0 THEN 'Full Stack Developer'
    WHEN 1 THEN 'Senior Developer'
    WHEN 2 THEN 'Backend Developer'
    WHEN 3 THEN 'Frontend Developer'
    ELSE 'Software Engineer'
  END,
  CURRENT_DATE - (random() * 730 + 365)::int,
  CASE WHEN random() > 0.3 THEN CURRENT_DATE - (random() * 180)::int ELSE NULL END
FROM resources_extended re
CROSS JOIN LATERAL (
  SELECT id FROM projects_extended ORDER BY random() LIMIT (1 + (random() * 2)::int)
) pe
WHERE re.emp_id NOT IN ('EMP0001', 'EMP0002', 'EMP0003', 'EMP0004', 'EMP0005')
AND NOT EXISTS (
  SELECT 1 FROM resource_project_history rph 
  WHERE rph.resource_id = re.id AND rph.project_id = pe.id
)
LIMIT 100;
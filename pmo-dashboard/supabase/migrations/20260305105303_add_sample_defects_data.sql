/*
  # Add Sample Defects Data

  1. Sample Data
    - Adds realistic defect tracking data for various projects
    - Covers different severities: Low, Minor, Major, Critical
    - Covers different statuses: Fixed, Open, In Progress, Closed
    - Distributes defects across last 12 months for trending analysis
    - Uses realistic sprint names and assignees from resources table
*/

-- Get some project IDs to reference
DO $$
DECLARE
  project_ids uuid[];
  p_id uuid;
  start_date date;
  defect_counter int := 1;
  severity_val text;
  status_val text;
  action_val text;
  fixed_date date;
  rand_val int;
BEGIN
  -- Get array of project IDs
  SELECT ARRAY_AGG(id) INTO project_ids FROM projects LIMIT 10;
  
  -- Generate defects for multiple projects
  FOREACH p_id IN ARRAY project_ids
  LOOP
    -- Generate defects over the last 12 months
    FOR i IN 1..25 LOOP
      start_date := CURRENT_DATE - (random() * 365)::int;
      rand_val := (random() * 10)::int;
      
      -- Determine severity
      IF rand_val <= 2 THEN
        severity_val := 'Low';
      ELSIF rand_val <= 6 THEN
        severity_val := 'Minor';
      ELSIF rand_val <= 8 THEN
        severity_val := 'Major';
      ELSE
        severity_val := 'Critical';
      END IF;
      
      -- Determine status
      rand_val := (random() * 10)::int;
      IF rand_val <= 1 THEN
        status_val := 'Open';
      ELSIF rand_val = 2 THEN
        status_val := 'In Progress';
      ELSIF rand_val <= 8 THEN
        status_val := 'Fixed';
      ELSE
        status_val := 'Closed';
      END IF;
      
      -- Determine action required
      IF (random() * 10)::int <= 1 THEN
        action_val := 'Yes';
      ELSE
        action_val := 'No';
      END IF;
      
      -- Determine fixed date
      IF (random() * 10)::int >= 3 THEN
        fixed_date := start_date + (random() * 30)::int;
      ELSE
        fixed_date := NULL;
      END IF;
      
      INSERT INTO defects (
        defect_id,
        project_id,
        defect_title,
        sprint,
        found_by,
        assigned_to,
        severity,
        found_on,
        status,
        action_required,
        fixed_on
      ) VALUES (
        'INT-' || defect_counter,
        p_id,
        CASE (random() * 10)::int
          WHEN 0 THEN 'The Report Status is incorrect'
          WHEN 1 THEN 'Select All checkbox not working'
          WHEN 2 THEN 'Header alignment issue'
          WHEN 3 THEN 'Source Not Defined error'
          WHEN 4 THEN 'Incorrect URL behavior'
          WHEN 5 THEN 'Incorrect Option Selection'
          WHEN 6 THEN 'Only one option in dropdown'
          WHEN 7 THEN 'Error Thrown When Loading'
          WHEN 8 THEN 'Data validation failed'
          WHEN 9 THEN 'Performance degradation on large datasets'
          ELSE 'UI rendering issue'
        END,
        'Sprint ' || (10 + (random() * 20)::int),
        CASE (random() * 5)::int
          WHEN 0 THEN 'Praveen Anumula'
          WHEN 1 THEN 'Kiran Gunna'
          WHEN 2 THEN 'Sarah Mitchell'
          WHEN 3 THEN 'Michael Chen'
          WHEN 4 THEN 'Emily Rodriguez'
          ELSE 'David Thompson'
        END,
        CASE (random() * 6)::int
          WHEN 0 THEN 'Amisha Gupta'
          WHEN 1 THEN 'Supraja Konchada'
          WHEN 2 THEN 'Sana Syed'
          WHEN 3 THEN 'Vivek Mantur'
          WHEN 4 THEN 'Jessica Wang'
          WHEN 5 THEN 'James Anderson'
          ELSE 'Rachel Martinez'
        END,
        severity_val,
        start_date,
        status_val,
        action_val,
        fixed_date
      );
      
      defect_counter := defect_counter + 1;
    END LOOP;
  END LOOP;
END $$;
/*
  # Add Sample Project Metrics Data

  1. Data Insertion
    - Generate 60 days of daily metrics for all active projects
    - Health scores range from 70-100
    - Utilization percentages range from 60-95%
    - Velocity percentages range from 65-98%
    - Defect counts range from 0-8 per day
    
  2. Notes
    - Metrics show realistic variation over time
    - Each project has its own trend patterns
    - Data covers the last 60 days for comprehensive reporting
*/

-- Generate metrics for the last 60 days for all projects
DO $$
DECLARE
  project_record RECORD;
  days_back INTEGER;
  metric_date DATE;
  base_health INTEGER;
  base_utilization DECIMAL;
  base_velocity DECIMAL;
  base_defects INTEGER;
BEGIN
  FOR project_record IN SELECT id FROM projects LOOP
    base_health := 75 + (random() * 15)::INTEGER;
    base_utilization := 70 + (random() * 15);
    base_velocity := 75 + (random() * 15);
    base_defects := (random() * 3)::INTEGER;
    
    FOR days_back IN 0..59 LOOP
      metric_date := CURRENT_DATE - days_back;
      
      INSERT INTO project_metrics (
        project_id,
        metric_date,
        health_score,
        utilization_percentage,
        velocity_percentage,
        defect_count
      ) VALUES (
        project_record.id,
        metric_date,
        LEAST(100, GREATEST(0, base_health + (random() * 20 - 10)::INTEGER)),
        LEAST(100, GREATEST(0, base_utilization + (random() * 15 - 7.5))),
        LEAST(100, GREATEST(0, base_velocity + (random() * 15 - 7.5))),
        GREATEST(0, base_defects + (random() * 5 - 2)::INTEGER)
      )
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END $$;
